// src/lib/mcp/tools/family.ts
// Family members, week planner (meals, notes, work locations, custody) and recipes.
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { ISO_DATE, addDays, dateStr, dbDate, localClock, weekday } from "@/lib/localDate"
import { type McpTool, type ToolResult, text } from "../types"
import { getFamilyFeatures } from "@/lib/familyFeatures"
import { custodyPlaceText } from "@/lib/familyFeatureTypes"
import { recipeUrl } from "@/lib/appUrl"

const MAX_RANGE_DAYS = 31

function invalid(err: z.ZodError): ToolResult {
  return text(`Invalid arguments: ${err.issues.map((i) => `${i.path.join(".") || "input"}: ${i.message}`).join("; ")}`, true)
}

const DateRange = z.object({
  from: z.string().regex(ISO_DATE).optional(),
  to: z.string().regex(ISO_DATE).optional(),
})

/** Validated [from, to] (inclusive), defaulting to today + `defaultDays` - 1 */
function range(args: unknown, defaultDays: number, maxDays = MAX_RANGE_DAYS): { from: string; to: string } | ToolResult {
  const parsed = DateRange.safeParse(args ?? {})
  if (!parsed.success) return invalid(parsed.error)
  const from = parsed.data.from ?? localClock().date
  const to = parsed.data.to ?? addDays(from, defaultDays - 1)
  if (to < from) return text("`to` must not be before `from`.", true)
  if (dbDate(to).getTime() - dbDate(from).getTime() > (maxDays - 1) * 86_400_000) {
    return text(`At most ${maxDays} days at once.`, true)
  }
  return { from, to }
}

// ---------------------------------------------------------------------------
// Family members
// ---------------------------------------------------------------------------

async function listMembers(familyId: string): Promise<ToolResult> {
  const { custody, custodyChildren, custodyOtherHome } = await getFamilyFeatures(familyId)
  const members = await prisma.user.findMany({
    where: { familyId, active: true },
    select: { id: true, name: true, role: true },
    orderBy: { name: "asc" },
  })
  const lines = members.map((m) => `- ${m.name ?? "?"} (id: ${m.id}, role: ${m.role.toLowerCase()})`)
  if (custody && custodyChildren.length) {
    const other = custodyOtherHome ? `${custodyOtherHome}, their other household` : "their other parent"
    lines.push("", `Children with a custody schedule (each day with us or with ${other}): ${custodyChildren.join(", ")}`)
  }
  return text(lines.join("\n"))
}

// ---------------------------------------------------------------------------
// Week planner
// ---------------------------------------------------------------------------

async function getWeekPlan(familyId: string, args: unknown): Promise<ToolResult> {
  const r = range(args, 7)
  if ("content" in r) return r
  const where = { gte: dbDate(r.from), lte: dbDate(r.to) }
  const features = await getFamilyFeatures(familyId)
  const [days, members, work, custody] = await Promise.all([
    prisma.dayPlan.findMany({
      where: { familyId, date: where },
      include: { lunchMeal: { select: { id: true, name: true } }, dinnerMeal: { select: { id: true, name: true } } },
    }),
    prisma.user.findMany({ where: { familyId, active: true }, select: { id: true, name: true } }),
    prisma.workLocation.findMany({ where: { user: { familyId }, date: where } }),
    features.custody ? prisma.custodySchedule.findMany({ where: { familyId, date: where } }) : [],
  ])
  const name = (userId: string) => members.find((m) => m.id === userId)?.name ?? "?"

  const lines: string[] = []
  for (let date = r.from; date <= r.to; date = addDays(date, 1)) {
    const day = days.find((d) => dateStr(d.date) === date)
    const parts: string[] = []
    if (!day) {
      parts.push("(week not planned yet)")
    } else {
      const meal = (label: string, value: string | null, note: string | null, recipe: { id: string; name: string } | null) => {
        if (!value && !note) return
        parts.push(`${label}: ${value ?? "–"}${recipe ? ` [recipe ${recipe.id}]` : ""}${note ? ` (${note})` : ""}`)
      }
      meal("Lunch", day.lunch, day.lunchNote, day.lunchMeal)
      meal("Dinner", day.dinner, day.dinnerNote, day.dinnerMeal)
      if (day.note) parts.push(`Note: ${day.note}`)
    }
    const dayWork = work.filter((w) => dateStr(w.date) === date)
    if (dayWork.length) {
      const where = (l: string) => (l === "HOME" ? "from home" : l === "AWAY" ? "away (not there, e.g. business trip)" : "at the office")
      parts.push(`Work: ${dayWork.map((w) => `${name(w.userId)} ${where(w.location)}`).join(", ")}`)
    }
    for (const c of custody.filter((c) => dateStr(c.date) === date)) {
      parts.push(`${c.personName}: ${custodyPlaceText(c.location, features.custodyOtherHome)}`)
    }
    lines.push(`${date} (${weekday(date)}): ${parts.length ? parts.join(" | ") : "nothing entered"}`)
  }
  return text(lines.join("\n"))
}

const DayUpdate = z
  .object({
    date: z.string().regex(ISO_DATE),
    lunch: z.string().max(500).nullable().optional(),
    lunchNote: z.string().max(1000).nullable().optional(),
    lunchRecipeId: z.string().min(1).optional(),
    dinner: z.string().max(500).nullable().optional(),
    dinnerNote: z.string().max(1000).nullable().optional(),
    dinnerRecipeId: z.string().min(1).optional(),
    note: z.string().max(2000).nullable().optional(),
  })
  .refine((v) => Object.keys(v).length > 1, { message: "Nothing to change" })

/** Make sure the Sun–Sat week containing `date` exists (like "+ next week" does). */
async function ensureWeek(familyId: string, date: string) {
  const sunday = addDays(date, -dbDate(date).getUTCDay())
  await prisma.dayPlan.createMany({
    data: Array.from({ length: 7 }, (_, i) => ({ date: dbDate(addDays(sunday, i)), familyId })),
    skipDuplicates: true,
  })
}

async function updateDay(familyId: string, args: unknown): Promise<ToolResult> {
  const parsed = DayUpdate.safeParse(args)
  if (!parsed.success) return invalid(parsed.error)
  const { date, lunchRecipeId, dinnerRecipeId, ...fields } = parsed.data

  const data: Record<string, string | null> = {}
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined) data[key] = value?.trim() ? value.trim() : null
  }
  // Free text replaces a linked recipe (like typing over it in the week planner)
  if (data.lunch !== undefined) data.lunchMealId = null
  if (data.dinner !== undefined) data.dinnerMealId = null
  for (const [field, recipeId] of [["lunch", lunchRecipeId], ["dinner", dinnerRecipeId]] as const) {
    if (!recipeId) continue
    const meal = await prisma.meal.findFirst({ where: { id: recipeId, familyId }, select: { id: true, name: true } })
    if (!meal) return text(`Unknown recipe id: ${recipeId}`, true)
    data[field] = meal.name
    data[`${field}MealId`] = meal.id
  }

  await ensureWeek(familyId, date)
  await prisma.dayPlan.update({ where: { date_familyId: { date: dbDate(date), familyId } }, data })
  const changed = Object.entries(data)
    .filter(([k]) => !k.endsWith("MealId"))
    .map(([k, v]) => `${k}: ${v ?? "(cleared)"}`)
  return text(`Updated ${date} (${weekday(date)}): ${changed.join(", ")}`)
}

const WorkLocationArgs = z.object({
  date: z.string().regex(ISO_DATE),
  userId: z.string().min(1),
  // NONE (or null from older clients) clears it
  location: z.enum(["HOME", "OFFICE", "AWAY", "NONE"]).nullable().transform((v) => (v === "NONE" ? null : v)),
})

async function setWorkLocation(familyId: string, args: unknown): Promise<ToolResult> {
  const parsed = WorkLocationArgs.safeParse(args)
  if (!parsed.success) return invalid(parsed.error)
  const { date, userId, location } = parsed.data
  const user = await prisma.user.findFirst({ where: { id: userId, familyId }, select: { name: true } })
  if (!user) return text(`Unknown family member id: ${userId}`, true)
  const day = dbDate(date)
  if (location === null) {
    await prisma.workLocation.deleteMany({ where: { date: day, userId } })
  } else {
    await prisma.workLocation.upsert({
      where: { date_userId: { date: day, userId } },
      create: { date: day, userId, location },
      update: { location },
    })
  }
  const label = location === null ? "not set" : location === "HOME" ? "working from home" : location === "AWAY" ? "away (e.g. business trip)" : "at the office"
  return text(`${user.name ?? "?"} on ${date} (${weekday(date)}): ${label}`)
}

// ---------------------------------------------------------------------------
// Recipes
// ---------------------------------------------------------------------------

const RecipeSearch = z.object({
  query: z.string().trim().max(100).optional(),
  diet: z.enum(["Vegetarian", "Meat", "Fish"]).optional(),
  favoritesOnly: z.boolean().optional(),
  quickOnly: z.boolean().optional(),
  minServings: z.number().int().min(1).max(100).optional(),
  maxServings: z.number().int().min(1).max(100).optional(),
  limit: z.number().int().min(1).max(200).optional(),
})

async function searchRecipes(familyId: string, args: unknown): Promise<ToolResult> {
  const parsed = RecipeSearch.safeParse(args ?? {})
  if (!parsed.success) return invalid(parsed.error)
  const { query, diet, favoritesOnly, quickOnly, minServings, maxServings, limit = 60 } = parsed.data
  const meals = await prisma.meal.findMany({
    where: {
      familyId,
      ...(diet ? { diet } : {}),
      ...(favoritesOnly ? { favorite: true } : {}),
      ...(quickOnly ? { thirtyMinute: true } : {}),
      ...(minServings || maxServings ? { servings: { ...(minServings ? { gte: minServings } : {}), ...(maxServings ? { lte: maxServings } : {}) } } : {}),
      ...(query
        ? { OR: [{ name: { contains: query, mode: "insensitive" } }, { ingredients: { has: query } }, { notes: { contains: query, mode: "insensitive" } }] }
        : {}),
    },
    select: { id: true, name: true, mealType: true, diet: true, servings: true, favorite: true, thirtyMinute: true, officeFriendly: true },
    orderBy: [{ favorite: "desc" }, { name: "asc" }],
    take: limit + 1,
  })
  if (!meals.length) return text("No matching recipes.")
  const more = meals.length > limit
  if (more) meals.pop()
  return text(
    meals
      .map((m) => {
        const tags = [m.mealType !== "Meal" ? m.mealType : null, m.diet, `serves ${m.servings}`, m.favorite && "favorite", m.thirtyMinute && "≤30 min", m.officeFriendly && "office-friendly"]
        return `- ${m.name} (id: ${m.id}; ${tags.filter(Boolean).join(", ")}) ${recipeUrl(m.id)}`
      })
      .join("\n") + (more ? `\n… more than ${limit} found — narrow the search or raise limit (max 200).` : ""),
  )
}

async function getRecipe(familyId: string, args: unknown): Promise<ToolResult> {
  const parsed = z.object({ id: z.string().min(1) }).safeParse(args)
  if (!parsed.success) return invalid(parsed.error)
  const m = await prisma.meal.findFirst({ where: { id: parsed.data.id, familyId } })
  if (!m) return text("Recipe not found.", true)
  return text(
    [
      `${m.name} (id: ${m.id})`,
      `Link: ${recipeUrl(m.id)}`,
      `${m.mealType}, ${m.diet}, ${m.servings} servings${m.thirtyMinute ? ", ≤30 min" : ""}${m.officeFriendly ? ", office-friendly" : ""}${m.favorite ? ", favorite" : ""}`,
      m.source ? `Source: ${m.source}` : "",
      m.imageUrl ? `Image: ${m.imageUrl}` : "",
      m.notes ? `Notes: ${m.notes}` : "",
      "Ingredients:",
      ...m.ingredients.map((i) => `- ${i}`),
      "Steps:",
      ...m.steps.map((s, i) => `${i + 1}. ${s}`),
    ]
      .filter(Boolean)
      .join("\n"),
  )
}

// Upload / change recipes. Same fields and defaults as the recipe form in the app.
const MEAL_TYPES = ["Meal", "Snack", "Drink", "Baked", "Aufstrich"] as const
const DIETS = ["Vegetarian", "Meat", "Fish"] as const
const lines = z.array(z.string().trim().min(1).max(500)).max(100)
const RecipeFields = z.object({
  name: z.string().trim().min(1).max(200),
  mealType: z.enum(MEAL_TYPES),
  diet: z.enum(DIETS),
  servings: z.number().int().min(1).max(100),
  ingredients: lines,
  steps: lines,
  notes: z.string().trim().max(5000),
  source: z.string().trim().max(1000),
  imageUrl: z.string().trim().max(2000).refine((v) => v === "" || /^https?:\/\//i.test(v), "must be an http(s) URL or empty"),
  thirtyMinute: z.boolean(),
  officeFriendly: z.boolean(),
  favorite: z.boolean(),
})
const CreateRecipe = RecipeFields.partial().required({ name: true }).extend({ allowDuplicate: z.boolean().optional() })
const UpdateRecipe = RecipeFields.partial().extend({ id: z.string().min(1) })

/** "" clears an optional text field */
function optionalText(v: string | undefined) {
  return v === undefined ? undefined : v || null
}

async function createRecipe(familyId: string, args: unknown): Promise<ToolResult> {
  const parsed = CreateRecipe.safeParse(args)
  if (!parsed.success) return invalid(parsed.error)
  const { allowDuplicate, ...r } = parsed.data
  if (!allowDuplicate) {
    const existing = await prisma.meal.findFirst({ where: { familyId, name: { equals: r.name, mode: "insensitive" } }, select: { id: true } })
    if (existing) return text(`A recipe called "${r.name}" already exists (id: ${existing.id}). Use update_recipe to change it, or pass allowDuplicate: true to add another one.`, true)
  }
  const meal = await prisma.meal.create({
    data: {
      familyId,
      name: r.name,
      mealType: r.mealType ?? "Meal",
      diet: r.diet ?? "Meat",
      servings: r.servings ?? 2,
      ingredients: r.ingredients ?? [],
      steps: r.steps ?? [],
      notes: optionalText(r.notes) ?? null,
      source: optionalText(r.source) ?? null,
      imageUrl: optionalText(r.imageUrl) ?? null,
      thirtyMinute: r.thirtyMinute ?? false,
      officeFriendly: r.officeFriendly ?? false,
      favorite: r.favorite ?? false,
    },
  })
  return text(`Saved recipe "${meal.name}" (id: ${meal.id}; ${meal.mealType}, ${meal.diet}, ${meal.servings} servings, ${meal.ingredients.length} ingredients, ${meal.steps.length} steps). Link: ${recipeUrl(meal.id)}`)
}

async function updateRecipe(familyId: string, args: unknown): Promise<ToolResult> {
  const parsed = UpdateRecipe.safeParse(args)
  if (!parsed.success) return invalid(parsed.error)
  const { id, notes, source, imageUrl, ...rest } = parsed.data
  const existing = await prisma.meal.findFirst({ where: { id, familyId }, select: { id: true } })
  if (!existing) return text("Recipe not found.", true)
  const data = { ...rest, notes: optionalText(notes), source: optionalText(source), imageUrl: optionalText(imageUrl) }
  const changed = Object.entries(data).filter(([, v]) => v !== undefined).map(([k]) => k)
  if (!changed.length) return text("Nothing to change.", true)
  const meal = await prisma.meal.update({ where: { id }, data })
  return text(`Updated recipe "${meal.name}" (id: ${meal.id}): ${changed.join(", ")}. Link: ${recipeUrl(meal.id)}`)
}

// ---------------------------------------------------------------------------

const recipeProperties = {
  name: { type: "string" },
  mealType: { type: "string", enum: [...MEAL_TYPES], description: "Category: Meal (main dish, default), Snack, Drink, Baked (cakes, bread, …), Aufstrich (spreads)" },
  diet: { type: "string", enum: [...DIETS], description: "Vegetarian (also vegan), Meat (default) or Fish" },
  servings: { type: "number", description: "How many servings the quantities are for (default 2)" },
  ingredients: { type: "array", items: { type: "string" }, description: "One ingredient per entry with its quantity, e.g. \"200 g Spaghetti\"" },
  steps: { type: "array", items: { type: "string" }, description: "One step per entry, in order" },
  notes: { type: "string", description: "Free notes (\"\" clears)" },
  source: { type: "string", description: "Where it's from, usually a URL (\"\" clears)" },
  imageUrl: { type: "string", description: "Link to a photo, http(s) (\"\" clears)" },
  thirtyMinute: { type: "boolean", description: "Flag: ready in 30 minutes or less" },
  officeFriendly: { type: "boolean", description: "Flag: good to take to the office" },
  favorite: { type: "boolean", description: "Flag: family favorite" },
}

const dateRangeSchema = {
  type: "object",
  properties: {
    from: { type: "string", description: "First day, YYYY-MM-DD (default: today)" },
    to: { type: "string", description: "Last day, YYYY-MM-DD, inclusive" },
  },
}

export const familyTools: McpTool[] = [
  {
    name: "list_family_members",
    description: "List the family members (with ids, needed for tasks and work locations) and the children who have a custody schedule.",
    inputSchema: { type: "object", properties: {} },
    handler: (auth) => listMembers(auth.familyId),
  },
  {
    name: "get_week_plan",
    description:
      "Read the family week planner for a date range (default: the next 7 days, max 31): lunch and dinner (with linked recipe ids), day notes, who works from home or at the office, and whether a child is with us.",
    inputSchema: { ...dateRangeSchema, properties: { ...dateRangeSchema.properties, to: { type: "string", description: "Last day, YYYY-MM-DD, inclusive (default: from + 6 days)" } } },
    handler: (auth, args) => getWeekPlan(auth.familyId, args),
  },
  {
    name: "update_day_plan",
    description:
      "Change one day in the week planner: lunch, dinner, their notes and the day note. Only the fields you pass are changed; pass \"\" to clear one. Pass lunchRecipeId / dinnerRecipeId (from search_recipes) to link a recipe instead of free text. Creates the week if it isn't planned yet.",
    inputSchema: {
      type: "object",
      properties: {
        date: { type: "string", description: "YYYY-MM-DD" },
        lunch: { type: "string" },
        lunchNote: { type: "string" },
        lunchRecipeId: { type: "string" },
        dinner: { type: "string" },
        dinnerNote: { type: "string" },
        dinnerRecipeId: { type: "string" },
        note: { type: "string", description: "Note for the whole day" },
      },
      required: ["date"],
    },
    handler: (auth, args) => updateDay(auth.familyId, args),
  },
  {
    name: "set_work_location",
    description: "Set where a family member works on a day: HOME (working from home), OFFICE, AWAY (not there at all, e.g. a business trip), or NONE to clear. Get member ids from list_family_members.",
    inputSchema: {
      type: "object",
      properties: {
        date: { type: "string", description: "YYYY-MM-DD" },
        userId: { type: "string" },
        location: { type: "string", enum: ["HOME", "OFFICE", "AWAY", "NONE"] },
      },
      required: ["date", "userId", "location"],
    },
    handler: (auth, args) => setWorkLocation(auth.familyId, args),
  },
  {
    name: "search_recipes",
    description:
      "Search the family recipe library by name, ingredient or notes, and filter by diet, servings, favorites or quick (≤30 min). Without a query it lists recipes (favorites first). Each line shows type, diet, servings and a link to the recipe in Kieke (use it when the user wants to share or link a recipe), so you rarely need get_recipe just to compare recipes.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string" },
        diet: { type: "string", enum: ["Vegetarian", "Meat", "Fish"] },
        favoritesOnly: { type: "boolean" },
        quickOnly: { type: "boolean", description: "Only recipes that take at most 30 minutes" },
        minServings: { type: "number", description: "At least this many servings" },
        maxServings: { type: "number", description: "At most this many servings" },
        limit: { type: "number", description: "Default 60, max 200" },
      },
    },
    handler: (auth, args) => searchRecipes(auth.familyId, args),
  },
  {
    name: "get_recipe",
    description: "Get a recipe with ingredients, steps and its link in Kieke by id.",
    inputSchema: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
    handler: (auth, args) => getRecipe(auth.familyId, args),
  },
  {
    name: "create_recipe",
    description:
      "Upload a new recipe to the family recipe library, with its category (mealType), diet, servings, flags (thirtyMinute, officeFriendly, favorite), ingredients, steps, notes, source and an optional image link. Refuses a name that already exists (use update_recipe, or allowDuplicate: true).",
    inputSchema: {
      type: "object",
      properties: { ...recipeProperties, allowDuplicate: { type: "boolean", description: "Add even if a recipe with this name exists" } },
      required: ["name"],
    },
    handler: (auth, args) => createRecipe(auth.familyId, args),
  },
  {
    name: "update_recipe",
    description:
      "Change a recipe by id (from search_recipes): any of name, category, diet, servings, flags, notes, source, image link. Passing ingredients or steps replaces the whole list.",
    inputSchema: { type: "object", properties: { id: { type: "string" }, ...recipeProperties }, required: ["id"] },
    handler: (auth, args) => updateRecipe(auth.familyId, args),
  },
]

export { range as dateRangeArgs, invalid as invalidArgs }

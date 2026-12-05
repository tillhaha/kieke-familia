import { MealType, Diet } from "@prisma/client"
import { z } from "zod"
import { optionalText } from "@/lib/api"

export function isMealType(v: unknown): v is MealType {
  return typeof v === "string" && (Object.values(MealType) as string[]).includes(v)
}

export function isDiet(v: unknown): v is Diet {
  return typeof v === "string" && (Object.values(Diet) as string[]).includes(v)
}

// ── Request schemas (meals API) ──────────────────────────

const stringList = z.array(z.string()).max(200)

/** Fields of a recipe; for create, missing/invalid optional values fall back to the form defaults */
export const MealCreate = z.object({
  name: z.string().trim().min(1, "name is required").max(200),
  mealType: z.enum(MealType).catch(MealType.Meal),
  diet: z.enum(Diet).catch(Diet.Meat),
  notes: optionalText(5000),
  servings: z.number().positive().max(100).catch(2),
  officeFriendly: z.boolean().catch(false),
  thirtyMinute: z.boolean().catch(false),
  ingredients: stringList.catch([]),
  steps: stringList.catch([]),
  imageUrl: optionalText(2000),
  source: optionalText(2000),
})

/** Partial update: only the given fields change; "" / null clears a text field */
export const MealUpdate = z.object({
  name: z.string().trim().min(1, "name must be a non-empty string").max(200).optional(),
  mealType: z.enum(MealType).optional(),
  diet: z.enum(Diet).optional(),
  notes: optionalText(5000).optional(),
  servings: z.number().positive("servings must be a positive number").max(100).optional(),
  officeFriendly: z.boolean().optional(),
  thirtyMinute: z.boolean().optional(),
  favorite: z.boolean().optional(),
  ingredients: stringList.optional(),
  steps: stringList.optional(),
  imageUrl: optionalText(2000).optional(),
  source: optionalText(2000).optional(),
})

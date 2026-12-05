// src/app/api/shopping/generate/route.ts
// POST { weekStartDate } — "Add to shopping list" in the week planner. The meals of the week
// (see src/lib/shoppingFromWeek.ts) go through the shared generator in src/lib/shoppingGenerate.ts.
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { dateFromIso, isoDate, parseBody, withFamily } from "@/lib/api"
import { mealSources } from "@/lib/shoppingFromWeek"
import { addMealsToShoppingList, failureBody } from "@/lib/shoppingGenerate"

const Input = z.object({ weekStartDate: isoDate })

export const POST = withFamily(async (request, { familyId }) => {
  const { weekStartDate } = await parseBody(request, Input)
  const start = dateFromIso(weekStartDate)
  const end = new Date(start)
  end.setUTCDate(end.getUTCDate() + 7)

  try {
    // All planned meals of the week: linked recipes (scaled to our servings) and, for meals
    // without a recipe, the ingredients written in the meal's note
    const recipe = { select: { name: true, servings: true, ingredients: true } }
    const dayPlans = await prisma.dayPlan.findMany({
      where: { familyId, date: { gte: start, lt: end } },
      include: { lunchMeal: recipe, dinnerMeal: recipe },
      orderBy: { date: "asc" },
    })
    return NextResponse.json(await addMealsToShoppingList(familyId, mealSources(dayPlans)))
  } catch (err) {
    // { stage, detail } — the week planner shows where it failed
    return NextResponse.json(failureBody(err, "load-week"), { status: 500 })
  }
})

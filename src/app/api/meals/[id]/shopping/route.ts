// src/app/api/meals/[id]/shopping/route.ts
// POST — "Add to shopping list" on a recipe page: the recipe's ingredients 1:1 (its own
// servings, no scaling), merged into the family's list like the week planner does.
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { notFound, withFamily } from "@/lib/api"
import { recipeSource } from "@/lib/shoppingFromWeek"
import { addMealsToShoppingList, failureBody } from "@/lib/shoppingGenerate"

export const POST = withFamily<{ id: string }>(async (_req, { familyId, params: { id } }) => {
  const meal = await prisma.meal.findFirst({
    where: { id, familyId },
    select: { name: true, servings: true, ingredients: true },
  })
  if (!meal) throw notFound()
  if (!meal.ingredients.length) return NextResponse.json({ added: 0 })
  try {
    return NextResponse.json(await addMealsToShoppingList(familyId, [recipeSource(meal)]))
  } catch (err) {
    // { error, stage, detail } — shown on the recipe page
    return NextResponse.json(failureBody(err, "load-recipe"), { status: 500 })
  }
})

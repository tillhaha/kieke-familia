// src/app/api/meals/[id]/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { badRequest, notFound, parseBody, withFamily } from "@/lib/api"
import { deleteStoredMealImage } from "@/lib/mealImages"
import { MealUpdate } from "@/lib/mealFields"

type Params = { id: string }

async function findMeal(id: string, familyId: string) {
  const meal = await prisma.meal.findFirst({ where: { id, familyId } })
  if (!meal) throw notFound()
  return meal
}

export const GET = withFamily<Params>(async (_req, { familyId, params: { id } }) => {
  return NextResponse.json({ meal: await findMeal(id, familyId) })
})

export const PATCH = withFamily<Params>(async (req, { familyId, params: { id } }) => {
  await findMeal(id, familyId)
  const updates = await parseBody(req, MealUpdate)
  if (Object.values(updates).every((v) => v === undefined)) throw badRequest("No fields to update")
  const meal = await prisma.meal.update({ where: { id }, data: updates })
  return NextResponse.json({ meal })
})

export const DELETE = withFamily<Params>(async (_req, { familyId, params: { id } }) => {
  await findMeal(id, familyId)
  await prisma.meal.delete({ where: { id } })
  await deleteStoredMealImage(id)
  return NextResponse.json({ ok: true })
})

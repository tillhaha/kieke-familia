// src/app/api/weeks/days/[date]/route.ts
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { badRequest, dateFromIso, invalid, isoDate, notFound, parseBody, withFamily } from "@/lib/api"

/** "" / null clears a field; fields left out stay as they are */
const clearable = (s: string | null | undefined) => (s === undefined ? undefined : s || null)
const cell = z.string().max(5000).nullish().transform(clearable)
const mealId = z.string().nullish().transform(clearable)

const UpdateDay = z.object({
  note: cell,
  lunch: cell,
  lunchNote: cell,
  dinner: cell,
  dinnerNote: cell,
  lunchMealId: mealId,
  dinnerMealId: mealId,
})

export const PATCH = withFamily<{ date: string }>(async (request, { familyId, params }) => {
  const dateCheck = isoDate.safeParse(params.date)
  if (!dateCheck.success) throw invalid(dateCheck.error, "date")
  const date = dateFromIso(dateCheck.data)

  const parsed = await parseBody(request, UpdateDay)
  const updates = Object.fromEntries(Object.entries(parsed).filter(([, v]) => v !== undefined)) as typeof parsed
  if (Object.keys(updates).length === 0) throw badRequest("No fields to update")

  // A linked recipe must belong to this family
  const ids = [updates.lunchMealId, updates.dinnerMealId].filter((id): id is string => !!id)
  if (ids.length) {
    const found = await prisma.meal.count({ where: { id: { in: ids }, familyId } })
    if (found !== new Set(ids).size) throw badRequest("Invalid recipe")
  }

  const dayPlan = await prisma.dayPlan.findUnique({ where: { date_familyId: { date, familyId } }, select: { id: true } })
  if (!dayPlan) throw notFound()

  const updated = await prisma.dayPlan.update({
    where: { date_familyId: { date, familyId } },
    data: updates,
  })
  return NextResponse.json(updated)
})

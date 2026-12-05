// src/app/api/meals/route.ts
// Recipe library: list (with filters) and create.
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { parseBody, parseQuery, withFamily } from "@/lib/api"
import { MealCreate, isDiet, isMealType } from "@/lib/mealFields"

const Query = z.object({
  q: z.string().optional(),
  mealType: z.string().optional(),
  diet: z.string().optional(),
  officeFriendly: z.string().optional(),
  thirtyMinute: z.string().optional(),
  favorite: z.string().optional(),
})

export const GET = withFamily(async (req, { familyId }) => {
  const f = parseQuery(req, Query)
  const q = f.q?.trim() ?? ""
  const meals = await prisma.meal.findMany({
    where: {
      familyId,
      ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { notes: { contains: q, mode: "insensitive" } }] } : {}),
      ...(isMealType(f.mealType) ? { mealType: f.mealType } : {}),
      ...(isDiet(f.diet) ? { diet: f.diet } : {}),
      ...(f.officeFriendly === "true" ? { officeFriendly: true } : {}),
      ...(f.thirtyMinute === "true" ? { thirtyMinute: true } : {}),
      ...(f.favorite === "true" ? { favorite: true } : {}),
    },
    orderBy: { name: "asc" },
    select: { id: true, name: true, mealType: true, diet: true, officeFriendly: true, thirtyMinute: true, favorite: true, servings: true },
  })
  return NextResponse.json({ meals })
})

export const POST = withFamily(async (req, { familyId }) => {
  const data = await parseBody(req, MealCreate)
  const meal = await prisma.meal.create({ data: { ...data, familyId } })
  return NextResponse.json({ meal }, { status: 201 })
})

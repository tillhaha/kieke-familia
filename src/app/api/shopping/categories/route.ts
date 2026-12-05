// src/app/api/shopping/categories/route.ts
import { prisma } from "@/lib/prisma"
import { Prisma } from "@prisma/client"
import { NextResponse } from "next/server"
import { z } from "zod"
import { ApiError, parseBody, text, withFamily } from "@/lib/api"

const DEFAULT_CATEGORIES = [
  "Fruit/Vegetables",
  "Meat",
  "Fish",
  "Milk Products",
  "Bread",
  "Condiments",
  "Sauces",
  "Drinks",
  "Frozen",
  "Nuts/Snacks",
]

const DEFAULT_BLACKLIST = [
  "oil", "vinegar", "salt", "pepper", "onion", "onions",
  "mustard", "sugar", "flour", "water", "garlic",
  // German — the generated shopping list is always in German
  "öl", "essig", "salz", "pfeffer", "zwiebel", "zwiebeln",
  "senf", "zucker", "mehl", "wasser", "knoblauch",
]

export const GET = withFamily(async (_req, { familyId }) => {
  // Seed defaults if family has no categories yet
  const existing = await prisma.shoppingCategory.count({ where: { familyId } })
  if (existing === 0) {
    await prisma.$transaction([
      ...DEFAULT_CATEGORIES.map((name, i) =>
        prisma.shoppingCategory.create({ data: { familyId, name, order: i } })
      ),
      ...DEFAULT_BLACKLIST.map((term) =>
        prisma.shoppingBlacklist.upsert({
          where: { familyId_term: { familyId, term } },
          update: {},
          create: { familyId, term },
        })
      ),
    ])
  }

  const categories = await prisma.shoppingCategory.findMany({
    where: { familyId },
    orderBy: { order: "asc" },
  })
  return NextResponse.json({ categories })
})

const CategoryName = z.object({ name: text(100) })

export const POST = withFamily(async (request, { familyId }) => {
  const { name } = await parseBody(request, CategoryName)
  const maxOrder = await prisma.shoppingCategory.aggregate({
    where: { familyId },
    _max: { order: true },
  })
  const order = (maxOrder._max.order ?? -1) + 1

  try {
    const category = await prisma.shoppingCategory.create({ data: { familyId, name, order } })
    return NextResponse.json(category, { status: 201 })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new ApiError(409, "CONFLICT", "Category name already exists")
    }
    throw error
  }
})

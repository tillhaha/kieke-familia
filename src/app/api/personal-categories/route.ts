// src/app/api/personal-categories/route.ts
// The signed-in user's own todo categories/projects. Scoped by userId only.
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { ApiError, parseBody, withUser } from "@/lib/api"
import { MAX_DESCRIPTION_LENGTH, cleanCategoryName, listCategoriesWithCounts } from "@/lib/personalCategories"

export const GET = withUser(async (_req, { userId }) => {
  return NextResponse.json({ categories: await listCategoriesWithCounts(userId) })
})

const CreateCategory = z.object({
  name: z.string().refine((s) => !!cleanCategoryName(s), "name required"),
  description: z.string().nullish(),
})

// Body: { name, description? }
export const POST = withUser(async (request, { userId }) => {
  const { name, description } = await parseBody(request, CreateCategory)
  const clean = cleanCategoryName(name)
  const desc = description?.trim() ? description.trim().slice(0, MAX_DESCRIPTION_LENGTH) : null

  const exists = await prisma.personalCategory.findFirst({
    where: { userId, name: { equals: clean, mode: "insensitive" } },
    select: { id: true },
  })
  if (exists) throw new ApiError(409, "CONFLICT", "Category already exists")
  const category = await prisma.personalCategory.create({
    data: { userId, name: clean, description: desc },
    select: { id: true, name: true, description: true },
  })
  return NextResponse.json({ category: { ...category, count: 0 } }, { status: 201 })
})

// src/app/api/shopping/categories/[id]/route.ts
import { prisma } from "@/lib/prisma"
import { Prisma } from "@prisma/client"
import { NextResponse } from "next/server"
import { z } from "zod"
import { ApiError, notFound, parseBody, text, withFamily } from "@/lib/api"

type Params = { id: string }

async function findCategory(id: string, familyId: string) {
  const category = await prisma.shoppingCategory.findFirst({ where: { id, familyId }, select: { id: true } })
  if (!category) throw notFound()
}

const Rename = z.object({ name: text(100) })

export const PATCH = withFamily<Params>(async (request, { familyId, params: { id } }) => {
  const { name } = await parseBody(request, Rename)
  await findCategory(id, familyId)
  try {
    const updated = await prisma.shoppingCategory.update({ where: { id }, data: { name } })
    return NextResponse.json(updated)
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new ApiError(409, "CONFLICT", "Category name already exists")
    }
    throw error
  }
})

export const DELETE = withFamily<Params>(async (_req, { familyId, params: { id } }) => {
  await findCategory(id, familyId)
  await prisma.shoppingCategory.delete({ where: { id } })
  return NextResponse.json({ ok: true })
})

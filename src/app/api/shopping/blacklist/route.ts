// src/app/api/shopping/blacklist/route.ts
import { prisma } from "@/lib/prisma"
import { Prisma } from "@prisma/client"
import { NextResponse } from "next/server"
import { z } from "zod"
import { ApiError, parseBody, text, withFamily } from "@/lib/api"

export const GET = withFamily(async (_req, { familyId }) => {
  const terms = await prisma.shoppingBlacklist.findMany({
    where: { familyId },
    orderBy: { term: "asc" },
  })
  return NextResponse.json({ terms })
})

const AddTerm = z.object({ term: text(100) })

export const POST = withFamily(async (request, { familyId }) => {
  const { term } = await parseBody(request, AddTerm)
  try {
    const entry = await prisma.shoppingBlacklist.create({ data: { familyId, term: term.toLowerCase() } })
    return NextResponse.json(entry, { status: 201 })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new ApiError(409, "CONFLICT", "Term already exists")
    }
    throw error
  }
})

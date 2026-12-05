// src/app/api/shopping/blacklist/[id]/route.ts
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { notFound, withFamily } from "@/lib/api"

export const DELETE = withFamily<{ id: string }>(async (_req, { familyId, params: { id } }) => {
  const { count } = await prisma.shoppingBlacklist.deleteMany({ where: { id, familyId } })
  if (count === 0) throw notFound()
  return NextResponse.json({ ok: true })
})

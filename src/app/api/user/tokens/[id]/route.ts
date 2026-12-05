import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { notFound, withUser } from "@/lib/api"

export const DELETE = withUser<{ id: string }>(async (_req, { userId, params: { id } }) => {
  const { count } = await prisma.apiToken.deleteMany({ where: { id, userId } })
  if (count === 0) throw notFound()
  return NextResponse.json({ ok: true })
})

// src/app/api/guides/[id]/route.ts
// Guide editor: read, update and delete one guide. Editors only (GUIDE_EDITORS).
import { NextResponse } from "next/server"
import { Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { ApiError, notFound, parseBody, withUser } from "@/lib/api"
import { UpdateGuide, assertGuideEditor, guideListSelect } from "@/lib/guides"

const select = { ...guideListSelect, markdown: true } as const

export const GET = withUser<{ id: string }>(async (_req, { userId, params: { id } }) => {
  await assertGuideEditor(userId)
  const guide = await prisma.guide.findUnique({ where: { id }, select })
  if (!guide) throw notFound()
  return NextResponse.json({ guide })
})

export const PATCH = withUser<{ id: string }>(async (req, { userId, params: { id } }) => {
  await assertGuideEditor(userId)
  const body = await parseBody(req, UpdateGuide)
  try {
    const guide = await prisma.guide.update({ where: { id }, data: body, select })
    return NextResponse.json({ guide })
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2025") throw notFound()
      if (err.code === "P2002") {
        throw new ApiError(409, "CONFLICT", "A guide with this URL name already exists.", { field: "slug" })
      }
    }
    throw err
  }
})

export const DELETE = withUser<{ id: string }>(async (_req, { userId, params: { id } }) => {
  await assertGuideEditor(userId)
  const { count } = await prisma.guide.deleteMany({ where: { id } })
  if (count === 0) throw notFound()
  return NextResponse.json({ ok: true })
})

// src/app/api/calendar/imported/[id]/route.ts
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { notFound, parseBody, withFamily } from "@/lib/api"

type Params = { id: string }

async function findCalendar(id: string, familyId: string) {
  const calendar = await prisma.importedCalendar.findFirst({ where: { id, familyId }, select: { id: true } })
  if (!calendar) throw notFound()
}

const Input = z.object({
  name: z.string().trim().max(100).optional(),
  color: z.string().max(30).optional(),
})

export const PATCH = withFamily<Params>(async (req, { familyId, params: { id } }) => {
  await findCalendar(id, familyId)
  const { name, color } = await parseBody(req, Input)
  const updated = await prisma.importedCalendar.update({
    where: { id },
    data: { ...(name ? { name } : {}), ...(color ? { color } : {}) },
    select: { id: true, url: true, name: true, color: true, createdAt: true },
  })
  return NextResponse.json(updated)
})

export const DELETE = withFamily<Params>(async (_req, { familyId, params: { id } }) => {
  await findCalendar(id, familyId)
  await prisma.importedCalendar.delete({ where: { id } })
  return NextResponse.json({ ok: true })
})

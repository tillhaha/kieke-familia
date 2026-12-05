// src/app/api/calendar/custody/[id]/route.ts
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { notFound, parseBody, withFamily } from "@/lib/api"

type Params = { id: string }

async function findEntry(id: string, familyId: string) {
  const entry = await prisma.custodySchedule.findFirst({ where: { id, familyId }, select: { id: true } })
  if (!entry) throw notFound()
}

const Input = z.object({ location: z.enum(["WITH_US", "WITH_OTHER"]) })

export const PATCH = withFamily<Params>(async (req, { familyId, params: { id } }) => {
  await findEntry(id, familyId)
  const { location } = await parseBody(req, Input)
  const updated = await prisma.custodySchedule.update({ where: { id }, data: { location } })
  return NextResponse.json({ ...updated, date: updated.date.toISOString().split("T")[0] })
})

export const DELETE = withFamily<Params>(async (_req, { familyId, params: { id } }) => {
  await findEntry(id, familyId)
  await prisma.custodySchedule.delete({ where: { id } })
  return NextResponse.json({ ok: true })
})

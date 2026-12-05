// src/app/api/calendar/birthdays/[id]/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { notFound, parseBody, withFamily } from "@/lib/api"
import { BirthdayInput } from "@/lib/calendarInputs"

type Params = { id: string }

async function findBirthday(id: string, familyId: string) {
  const birthday = await prisma.birthday.findFirst({ where: { id, familyId }, select: { id: true } })
  if (!birthday) throw notFound()
}

export const PATCH = withFamily<Params>(async (req, { familyId, params: { id } }) => {
  await findBirthday(id, familyId)
  const { name, month, day, year } = await parseBody(req, BirthdayInput)
  const updated = await prisma.birthday.update({ where: { id }, data: { name, month, day, year } })
  return NextResponse.json(updated)
})

export const DELETE = withFamily<Params>(async (_req, { familyId, params: { id } }) => {
  await findBirthday(id, familyId)
  await prisma.birthday.delete({ where: { id } })
  return NextResponse.json({ deleted: true })
})

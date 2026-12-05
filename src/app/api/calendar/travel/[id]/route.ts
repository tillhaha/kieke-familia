// src/app/api/calendar/travel/[id]/route.ts
// Travel entries belong to the user who created them.
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { notFound, parseBody, withUser } from "@/lib/api"
import { TravelInput } from "@/lib/calendarInputs"

type Params = { id: string }

async function findTravel(id: string, userId: string) {
  const travel = await prisma.travel.findFirst({ where: { id, userId }, select: { id: true } })
  if (!travel) throw notFound()
}

export const PATCH = withUser<Params>(async (req, { userId, params: { id } }) => {
  await findTravel(id, userId)
  const { destination, startDate, endDate } = await parseBody(req, TravelInput)
  const updated = await prisma.travel.update({ where: { id }, data: { destination, startDate, endDate } })
  return NextResponse.json(updated)
})

export const DELETE = withUser<Params>(async (_req, { userId, params: { id } }) => {
  await findTravel(id, userId)
  await prisma.travel.delete({ where: { id } })
  return NextResponse.json({ deleted: true })
})

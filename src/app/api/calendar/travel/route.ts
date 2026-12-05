// src/app/api/calendar/travel/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { parseBody, withUser } from "@/lib/api"
import { TravelInput } from "@/lib/calendarInputs"

export const POST = withUser(async (req, { userId }) => {
  const { destination, startDate, endDate } = await parseBody(req, TravelInput)
  const travel = await prisma.travel.create({ data: { destination, startDate, endDate, userId } })
  return NextResponse.json(travel)
})

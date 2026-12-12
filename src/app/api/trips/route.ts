// src/app/api/trips/route.ts
// The signed-in user's business trips (private — scoped by userId). Trips also show up in the
// family calendar, but only with destination + dates (calendar/events selects just those).
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { dateFromIso, parseBody, withUser } from "@/lib/api"
import { CreateTrip, loadTrip, toSummary } from "@/lib/travel"

export const GET = withUser(async (_req, { userId }) => {
  const trips = await prisma.travel.findMany({
    where: { userId },
    orderBy: { startDate: "desc" },
    include: {
      expenses: { select: { amountCents: true, currency: true, paidWith: true } },
      _count: { select: { receipts: true } },
    },
  })
  return NextResponse.json({ trips: trips.map((t) => toSummary(t, t.expenses, t._count.receipts)) })
})

export const POST = withUser(async (req, { userId }) => {
  const body = await parseBody(req, CreateTrip)
  const trip = await prisma.travel.create({
    data: {
      userId,
      destination: body.destination,
      startDate: dateFromIso(body.startDate),
      endDate: dateFromIso(body.endDate),
      purpose: body.purpose,
      client: body.client,
      notes: body.notes,
      billing: body.billing,
    },
    select: { id: true },
  })
  return NextResponse.json({ trip: await loadTrip(trip.id, userId) }, { status: 201 })
})

// src/app/api/trips/[id]/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { badRequest, dateFromIso, parseBody, withUser } from "@/lib/api"
import { UpdateTrip, loadTrip, ownTrip } from "@/lib/travel"
import { deleteReceiptFiles } from "@/lib/receipts"

type Params = { id: string }

export const GET = withUser<Params>(async (_req, { userId, params: { id } }) => {
  return NextResponse.json({ trip: await loadTrip(id, userId) })
})

export const PATCH = withUser<Params>(async (req, { userId, params: { id } }) => {
  await ownTrip(id, userId)
  const { startDate, endDate, ...rest } = await parseBody(req, UpdateTrip)
  const data = {
    ...rest,
    ...(startDate ? { startDate: dateFromIso(startDate) } : {}),
    ...(endDate ? { endDate: dateFromIso(endDate) } : {}),
  }
  if (Object.values(data).every((v) => v === undefined)) throw badRequest("No fields to update")

  // Only one date sent: it must still fit the other one
  if (!startDate !== !endDate) {
    const current = await prisma.travel.findUniqueOrThrow({ where: { id }, select: { startDate: true, endDate: true } })
    const start = data.startDate ?? current.startDate
    const end = data.endDate ?? current.endDate
    if (end < start) throw badRequest("End date must be on or after start date")
  }

  await prisma.travel.update({ where: { id }, data })
  return NextResponse.json({ trip: await loadTrip(id, userId) })
})

/** Deletes the trip with its expenses and receipts (files included) */
export const DELETE = withUser<Params>(async (_req, { userId, params: { id } }) => {
  await ownTrip(id, userId)
  const receipts = await prisma.travelReceipt.findMany({ where: { tripId: id }, select: { storageKey: true } })
  await prisma.travel.delete({ where: { id } })
  await deleteReceiptFiles(receipts.map((r) => r.storageKey))
  return NextResponse.json({ ok: true })
})

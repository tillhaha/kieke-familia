// src/app/api/receipts/[id]/route.ts
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { parseBody, withUser } from "@/lib/api"
import { ownExpense, ownReceipt, ownTrip, receiptSelect, toReceipt } from "@/lib/travel"
import { deleteReceiptFiles } from "@/lib/receipts"

type Params = { id: string }

/** Assign to an expense (its trip comes along) or to a trip; null detaches */
const Assign = z.object({
  expenseId: z.string().min(1).nullable().optional(),
  tripId: z.string().min(1).nullable().optional(),
})

export const PATCH = withUser<Params>(async (req, { userId, params: { id } }) => {
  const receipt = await ownReceipt(id, userId)
  const body = await parseBody(req, Assign)
  let tripId = body.tripId === undefined ? receipt.tripId : body.tripId
  let expenseId = body.expenseId === undefined ? receipt.expenseId : body.expenseId
  if (expenseId) tripId = (await ownExpense(expenseId, userId)).tripId
  else if (tripId) await ownTrip(tripId, userId)
  if (!tripId) expenseId = null

  const updated = await prisma.travelReceipt.update({ where: { id }, data: { tripId, expenseId }, select: receiptSelect })
  return NextResponse.json({ receipt: toReceipt(updated) })
})

export const DELETE = withUser<Params>(async (_req, { userId, params: { id } }) => {
  const receipt = await ownReceipt(id, userId)
  await prisma.travelReceipt.delete({ where: { id } })
  await deleteReceiptFiles([receipt.storageKey])
  return NextResponse.json({ ok: true })
})

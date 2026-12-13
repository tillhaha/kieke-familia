// src/app/api/receipts/route.ts
// GET — receipts not filed under any trip yet (the inbox). POST multipart { file, tripId?, expenseId? } — uploads a receipt (PDF or photo).
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { badRequest, withUser } from "@/lib/api"
import { ownExpense, ownTrip, receiptSelect, toReceipt } from "@/lib/travel"
import { MAX_RECEIPT_BYTES, isAllowedReceiptType, storeReceipt } from "@/lib/receipts"

export const POST = withUser(async (req, { userId }) => {
  let form: FormData
  try {
    form = await req.formData()
  } catch {
    throw badRequest("Invalid form data")
  }
  const file = form.get("file")
  if (!(file instanceof File)) throw badRequest("No file provided")
  if (!isAllowedReceiptType(file.type)) throw badRequest("Only PDF, JPG, PNG, WebP or HEIC files")
  if (file.size > MAX_RECEIPT_BYTES) throw badRequest("File too large (max 15 MB)")

  const expenseId = typeof form.get("expenseId") === "string" && form.get("expenseId") ? String(form.get("expenseId")) : null
  let tripId = typeof form.get("tripId") === "string" && form.get("tripId") ? String(form.get("tripId")) : null
  if (expenseId) tripId = (await ownExpense(expenseId, userId)).tripId
  else if (tripId) await ownTrip(tripId, userId)

  const storageKey = await storeReceipt(userId, Buffer.from(await file.arrayBuffer()), file.type)
  const receipt = await prisma.travelReceipt.create({
    data: {
      userId, tripId, expenseId, storageKey,
      fileName: (file.name || "receipt").slice(0, 200),
      mimeType: file.type,
      size: file.size,
    },
    select: receiptSelect,
  })
  return NextResponse.json({ receipt: toReceipt(receipt) }, { status: 201 })
})

/** The inbox: receipts without a trip (e.g. shared from the iPhone before the trip existed) */
export const GET = withUser(async (_req, { userId }) => {
  const rows = await prisma.travelReceipt.findMany({
    where: { userId, tripId: null },
    select: receiptSelect,
    orderBy: { createdAt: "desc" },
  })
  return NextResponse.json({ receipts: rows.map(toReceipt) })
})

// src/lib/receiptInbox.ts
// Receipts that arrive without the app open (iPhone share sheet, later e-mail): store the
// file, read it, and file it under the trip that covers its date — or keep it in the inbox.
import { prisma } from "@/lib/prisma"
import { dateFromIso } from "@/lib/api"
import { isAllowedReceiptType, storeReceipt } from "@/lib/receipts"
import { canReadReceipt, readReceiptFile } from "@/lib/receiptReader"
import { todayInBerlin, type ReceiptExtraction } from "@/lib/receiptFields"
import { receiptSelect, toReceipt } from "@/lib/travel"
import type { TripReceipt } from "@/lib/travelTypes"

/** The user's trip that covers this day (the latest-starting one if several) */
export async function findTripForDate(userId: string, isoDay: string) {
  const day = dateFromIso(isoDay)
  return prisma.travel.findFirst({
    where: { userId, startDate: { lte: day }, endDate: { gte: day } },
    orderBy: { startDate: "desc" },
    select: { id: true, destination: true },
  })
}

export type IngestResult = {
  receipt: TripReceipt
  trip: { id: string; destination: string } | null
  extracted: ReceiptExtraction | null
}

export async function ingestReceipt(
  userId: string,
  file: { data: Buffer; mimeType: string; fileName: string },
  source: "SHARE" | "EMAIL",
): Promise<IngestResult> {
  if (!isAllowedReceiptType(file.mimeType)) throw new Error("UNSUPPORTED_TYPE")

  // Reading is best effort: without it the receipt is still stored (by today's date)
  let extracted: ReceiptExtraction | null = null
  if (process.env.ANTHROPIC_API_KEY && canReadReceipt(file.mimeType)) {
    try {
      extracted = await readReceiptFile(file.data, file.mimeType)
    } catch (err) {
      console.error("[receipts/inbox] scan failed:", err)
    }
  }

  // The receipt's own date wins; a receipt from outside every trip falls back to a trip running today
  const trip = (extracted?.date ? await findTripForDate(userId, extracted.date) : null)
    ?? await findTripForDate(userId, todayInBerlin())

  const storageKey = await storeReceipt(userId, file.data, file.mimeType)
  const row = await prisma.travelReceipt.create({
    data: {
      userId,
      tripId: trip?.id ?? null,
      storageKey,
      source,
      fileName: file.fileName.slice(0, 200) || "receipt",
      mimeType: file.mimeType,
      size: file.data.length,
      extracted: extracted ?? undefined,
    },
    select: receiptSelect,
  })
  return { receipt: toReceipt(row), trip, extracted }
}

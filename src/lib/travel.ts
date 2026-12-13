// src/lib/travel.ts
// Business travel (server side): request schemas, ownership checks and serialisation.
// Everything here is private to the user — always scope by userId, never by family.
import { z } from "zod"
import type { Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { isoDate, notFound, optionalText, text } from "@/lib/api"
import {
  EXPENSE_CATEGORIES, PAYMENT_METHODS, TRIP_BILLING, currencyTotals,
  type TripDetail, type TripExpense, type TripReceipt, type TripSummary,
} from "@/lib/travelTypes"
import type { ReceiptExtraction } from "@/lib/receiptFields"

const toIso = (d: Date) => d.toISOString().slice(0, 10)

// ── Schemas ──────────────────────────────────────────────

const tripFields = {
  destination: text(200),
  startDate: isoDate,
  endDate: isoDate,
  purpose: optionalText(500),
  billing: z.enum(TRIP_BILLING).optional(),
}
const datesInOrder = (t: { startDate?: string; endDate?: string }) =>
  !t.startDate || !t.endDate || t.endDate >= t.startDate
const datesMessage = { message: "End date must be on or after start date", path: ["endDate"] }

export const CreateTrip = z.object(tripFields).refine(datesInOrder, datesMessage)
export const UpdateTrip = z
  .object({
    ...tripFields,
    destination: tripFields.destination.optional(),
    startDate: isoDate.optional(),
    endDate: isoDate.optional(),
  })
  .refine(datesInOrder, datesMessage)

const expenseFields = {
  date: isoDate,
  amountCents: z.number().int("Amount must be in cents").positive("Amount must be more than 0").max(100_000_000),
  currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Currency must be a 3-letter code"),
  category: z.enum(EXPENSE_CATEGORIES),
  merchant: optionalText(200),
  note: optionalText(2000),
  paidWith: z.enum(PAYMENT_METHODS),
}
export const CreateExpense = z.object({
  ...expenseFields,
  currency: expenseFields.currency.default("EUR"),
  category: expenseFields.category.default("OTHER"),
  paidWith: expenseFields.paidWith.default("PRIVATE"),
})
export const UpdateExpense = z.object({
  date: expenseFields.date.optional(),
  amountCents: expenseFields.amountCents.optional(),
  currency: expenseFields.currency.optional(),
  category: expenseFields.category.optional(),
  merchant: expenseFields.merchant.optional(),
  note: expenseFields.note.optional(),
  paidWith: expenseFields.paidWith.optional(),
})


// ── Ownership ────────────────────────────────────────────

/** The user's own trip, or 404 (someone else's trip answers like a missing one) */
export async function ownTrip(id: string, userId: string) {
  const trip = await prisma.travel.findFirst({ where: { id, userId }, select: { id: true } })
  if (!trip) throw notFound("Trip not found")
  return trip
}

export async function ownExpense(id: string, userId: string) {
  const expense = await prisma.travelExpense.findFirst({ where: { id, userId }, select: { id: true, tripId: true } })
  if (!expense) throw notFound("Expense not found")
  return expense
}

export async function ownReceipt(id: string, userId: string) {
  const receipt = await prisma.travelReceipt.findFirst({ where: { id, userId } })
  if (!receipt) throw notFound("Receipt not found")
  return receipt
}

// ── Serialisation ────────────────────────────────────────

export const receiptSelect = {
  id: true, fileName: true, mimeType: true, size: true, source: true, expenseId: true, extracted: true, createdAt: true,
} satisfies Prisma.TravelReceiptSelect

type ReceiptRow = Prisma.TravelReceiptGetPayload<{ select: typeof receiptSelect }>
export const toReceipt = (r: ReceiptRow): TripReceipt => ({
  ...r,
  extracted: (r.extracted as ReceiptExtraction | null) ?? null,
  createdAt: r.createdAt.toISOString(),
})

export const expenseInclude = {
  receipts: { select: receiptSelect, orderBy: { createdAt: "asc" } },
} satisfies Prisma.TravelExpenseInclude

type ExpenseRow = Prisma.TravelExpenseGetPayload<{ include: typeof expenseInclude }>
export const toExpense = (e: ExpenseRow): TripExpense => ({
  id: e.id,
  date: toIso(e.date),
  amountCents: e.amountCents,
  currency: e.currency,
  category: e.category,
  merchant: e.merchant,
  note: e.note,
  paidWith: e.paidWith,
  receipts: e.receipts.map(toReceipt),
})

type TripRow = Prisma.TravelGetPayload<{
  select: {
    id: true; destination: true; startDate: true; endDate: true; purpose: true; billing: true
  }
}>

export function toSummary(
  t: TripRow,
  expenses: { amountCents: number; currency: string; paidWith: "PRIVATE" | "COMPANY" }[],
  receiptCount: number,
): TripSummary {
  return {
    id: t.id,
    destination: t.destination,
    startDate: toIso(t.startDate),
    endDate: toIso(t.endDate),
    purpose: t.purpose,
    billing: t.billing,
    expenseCount: expenses.length,
    receiptCount,
    totals: currencyTotals(expenses),
  }
}

/** Full trip with expenses (newest day last) and all its receipts */
export async function loadTrip(id: string, userId: string): Promise<TripDetail> {
  const trip = await prisma.travel.findFirst({
    where: { id, userId },
    include: {
      expenses: { include: expenseInclude, orderBy: [{ date: "asc" }, { createdAt: "asc" }] },
      receipts: { select: receiptSelect, orderBy: { createdAt: "asc" } },
    },
  })
  if (!trip) throw notFound("Trip not found")
  const expenses = trip.expenses.map(toExpense)
  return { ...toSummary(trip, expenses, trip.receipts.length), expenses, receipts: trip.receipts.map(toReceipt) }
}

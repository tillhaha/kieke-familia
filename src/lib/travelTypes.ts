// src/lib/travelTypes.ts
// Business travel: shared types and pure helpers (client + server, no Prisma import).

import type { ReceiptExtraction } from "@/lib/receiptFields"

export const EXPENSE_CATEGORIES = ["FLIGHT", "TRAIN", "CAR", "LOCAL", "HOTEL", "MEALS", "OTHER"] as const
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]

export const PAYMENT_METHODS = ["PRIVATE", "COMPANY"] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

export const TRIP_BILLING = ["OPEN", "SUBMITTED", "REIMBURSED"] as const
export type TripBilling = (typeof TRIP_BILLING)[number]

/** Offered in the expense form; any 3-letter code is accepted by the API */
export const COMMON_CURRENCIES = ["EUR", "USD", "GBP", "CHF", "PLN", "CZK", "SEK", "DKK", "NOK"] as const

export type TripReceipt = {
  id: string
  fileName: string
  mimeType: string
  size: number
  source: "UPLOAD" | "EMAIL" | "SHARE"
  /** What the scan read when the receipt arrived (shared receipts), as a suggestion */
  extracted: ReceiptExtraction | null
  expenseId: string | null
  createdAt: string
}

export type TripExpense = {
  id: string
  date: string // YYYY-MM-DD
  amountCents: number
  currency: string
  category: ExpenseCategory
  merchant: string | null
  note: string | null
  paidWith: PaymentMethod
  receipts: TripReceipt[]
}

export type TripSummary = {
  id: string
  destination: string
  startDate: string // YYYY-MM-DD
  endDate: string
  purpose: string | null
  billing: TripBilling
  expenseCount: number
  receiptCount: number
  totals: CurrencyTotal[]
}

export type TripDetail = TripSummary & { expenses: TripExpense[]; receipts: TripReceipt[] }

export type CurrencyTotal = {
  currency: string
  totalCents: number
  /** Paid out of pocket — what the employer has to reimburse */
  privateCents: number
}

/** Sum per currency (EUR first, then alphabetical) */
export function currencyTotals(expenses: Pick<TripExpense, "amountCents" | "currency" | "paidWith">[]): CurrencyTotal[] {
  const map = new Map<string, CurrencyTotal>()
  for (const e of expenses) {
    const t = map.get(e.currency) ?? { currency: e.currency, totalCents: 0, privateCents: 0 }
    t.totalCents += e.amountCents
    if (e.paidWith === "PRIVATE") t.privateCents += e.amountCents
    map.set(e.currency, t)
  }
  return [...map.values()].sort((a, b) =>
    a.currency === "EUR" ? -1 : b.currency === "EUR" ? 1 : a.currency.localeCompare(b.currency),
  )
}

/** "12,50" / "12.50" / "1.234,56" / "1,234.56" → cents; null if it isn't a positive amount */
export function parseAmount(input: string): number | null {
  let s = input.trim().replace(/\s|€|\$|£/g, "")
  if (!s) return null
  const lastComma = s.lastIndexOf(",")
  const lastDot = s.lastIndexOf(".")
  // The separator that comes last (with 1–2 digits after it) is the decimal one
  const decimalAt = Math.max(lastComma, lastDot)
  if (decimalAt >= 0 && s.length - decimalAt - 1 <= 2) {
    s = s.slice(0, decimalAt).replace(/[.,]/g, "") + "." + s.slice(decimalAt + 1)
  } else {
    s = s.replace(/[.,]/g, "")
  }
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null
  const cents = Math.round(parseFloat(s) * 100)
  return cents > 0 ? cents : null
}

/** Cents → "12,50" style text for an input field */
export function amountInputText(cents: number, locale: string): string {
  return (cents / 100).toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false })
}

export function formatMoney(cents: number, currency: string, locale: string): string {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).format(cents / 100)
  } catch {
    return `${(cents / 100).toFixed(2)} ${currency}`
  }
}

/** upcoming / current / past relative to today (YYYY-MM-DD) */
export function tripTiming(trip: { startDate: string; endDate: string }, today: string): "upcoming" | "current" | "past" {
  if (trip.endDate < today) return "past"
  if (trip.startDate > today) return "upcoming"
  return "current"
}

/** Whole days from today until a date (both YYYY-MM-DD) */
export function daysUntil(date: string, today: string): number {
  return Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000)
}

/** For the personal start page: the trip that is on or comes next, and finished ones that still need billing */
export function tripsAtAGlance<T extends Pick<TripSummary, "startDate" | "endDate" | "billing" | "expenseCount" | "receiptCount">>(trips: T[], today: string): { next: T | null; unbilled: T[] } {
  const byStart = [...trips].sort((a, b) => a.startDate.localeCompare(b.startDate))
  return {
    next: byStart.find((t) => t.endDate >= today) ?? null,
    unbilled: byStart.filter((t) => t.endDate < today && t.billing === "OPEN" && t.expenseCount + t.receiptCount > 0),
  }
}

/** Date a new expense starts with: today while travelling, else the trip's first day */
export function defaultExpenseDate(trip: Pick<TripSummary, "startDate" | "endDate">, today: string): string {
  return tripTiming(trip, today) === "current" ? today : trip.startDate
}

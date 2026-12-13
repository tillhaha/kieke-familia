// src/lib/receiptFields.ts
// Pure clean-up of what the receipt reader returned (no AI/DB imports, so it's unit-testable).
import { EXPENSE_CATEGORIES, type ExpenseCategory } from "@/lib/travelTypes"

export type ReceiptRaw = {
  merchant: string | null
  total: number | null
  currency: string | null
  date: string | null
  category: string | null
}

/** What the expense form gets — every field may be missing */
export type ReceiptExtraction = {
  merchant: string | null
  amountCents: number | null
  currency: string | null
  date: string | null
  category: ExpenseCategory | null
}

export function normalizeReceipt(raw: ReceiptRaw): ReceiptExtraction {
  const cents = raw.total != null && Number.isFinite(raw.total) ? Math.round(raw.total * 100) : null
  const currency = raw.currency?.trim().toUpperCase() ?? ""
  const date = raw.date?.trim() ?? ""
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && !isNaN(new Date(`${date}T00:00:00Z`).getTime())
  const category = (raw.category?.trim().toUpperCase() ?? "") as ExpenseCategory
  const merchant = raw.merchant?.trim().replace(/\s+/g, " ").slice(0, 200) ?? ""
  return {
    merchant: merchant || null,
    amountCents: cents && cents > 0 && cents <= 1e8 ? cents : null,
    currency: /^[A-Z]{3}$/.test(currency) ? currency : null,
    date: validDate ? date : null,
    category: EXPENSE_CATEGORIES.includes(category) ? category : null,
  }
}

/** Today as YYYY-MM-DD in the app's home time zone */
export function todayInBerlin(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(now)
}

/** Short confirmation for the iPhone Shortcut's notification */
export function inboxMessage(
  result: { destination: string | null; extracted: ReceiptExtraction | null },
  lang: "de" | "en",
): string {
  const x = result.extracted
  const money = x?.amountCents
    ? new Intl.NumberFormat(lang === "de" ? "de-DE" : "en-GB", { style: "currency", currency: x.currency ?? "EUR" }).format(x.amountCents / 100)
    : null
  const what = [money, x?.merchant].filter(Boolean).join(" · ")
  const where = result.destination
    ? lang === "de" ? `zur Reise ${result.destination}` : `to trip ${result.destination}`
    : lang === "de" ? "im Eingang (keine passende Reise)" : "in the inbox (no matching trip)"
  const head = lang === "de" ? `Beleg gespeichert ${where}` : `Receipt saved ${where}`
  return what ? `${head}: ${what}` : `${head}.`
}

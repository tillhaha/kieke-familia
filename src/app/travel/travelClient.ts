// src/app/travel/travelClient.ts
// Browser helpers for the travel pages: JSON calls with readable errors, receipt upload, date labels.
import { formatMoney, type ExpenseCategory, type TripExpense } from "@/lib/travelTypes"
import type { ExpenseFormData } from "./ExpenseModal"
import type { ReceiptExtraction } from "@/lib/receiptFields"
import { BedDouble, Car, Plane, Receipt, TrainFront, Bus, Utensils, type LucideIcon } from "lucide-react"

export async function api<T>(url: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const r = await fetch(url, {
    method: init?.method ?? "GET",
    headers: init?.body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
  })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(typeof data?.error === "string" ? data.error : `HTTP ${r.status}`)
  return data as T
}

export async function uploadReceipt(file: File, target: { tripId?: string; expenseId?: string }) {
  const form = new FormData()
  form.append("file", file)
  if (target.tripId) form.append("tripId", target.tripId)
  if (target.expenseId) form.append("expenseId", target.expenseId)
  const r = await fetch("/api/receipts", { method: "POST", body: form })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(typeof data?.error === "string" ? data.error : `HTTP ${r.status}`)
  return data
}

/** Attaches the files to an expense and returns a message for each one that failed */
export async function attachReceipts(expenseId: string, files: File[], fallback: string): Promise<string[]> {
  const failed: string[] = []
  for (const file of files) {
    try {
      await uploadReceipt(file, { expenseId })
    } catch (e) {
      failed.push(`${file.name}: ${e instanceof Error ? e.message : fallback}`)
    }
  }
  return failed
}

export async function createExpense(tripId: string, form: ExpenseFormData): Promise<string> {
  const data = await api<{ expense: TripExpense }>(`/api/trips/${tripId}/expenses`, { method: "POST", body: form })
  return data.expense.id
}

/** File types the receipt scan and upload accept */
export const RECEIPT_ACCEPT = "application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif"

export function todayIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

function toDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y, m - 1, d)
}

export function formatDay(iso: string, lang: string, withYear = false): string {
  return toDate(iso).toLocaleDateString(lang, { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) })
}

/** "3–5 Mar 2026", "28 Feb – 2 Mar 2026" or a single day */
export function formatRange(start: string, end: string, lang: string): string {
  if (start === end) return formatDay(start, lang, true)
  const sameYear = start.slice(0, 4) === end.slice(0, 4)
  return `${formatDay(start, lang, !sameYear)} – ${formatDay(end, lang, true)}`
}

export const CATEGORY_ICONS: Record<ExpenseCategory, LucideIcon> = {
  FLIGHT: Plane,
  TRAIN: TrainFront,
  CAR: Car,
  LOCAL: Bus,
  HOTEL: BedDouble,
  MEALS: Utensils,
  OTHER: Receipt,
}

/** "23,50 € · Taxi Zentrale · 13 Dec" — what the scan read from a receipt on arrival */
export function suggestionText(x: ReceiptExtraction | null, lang: string): string {
  if (!x) return ""
  return [
    x.amountCents ? formatMoney(x.amountCents, x.currency ?? "EUR", lang) : null,
    x.merchant,
    x.date ? formatDay(x.date, lang) : null,
  ].filter(Boolean).join(" · ")
}

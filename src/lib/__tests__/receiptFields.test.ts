import { describe, expect, it } from "vitest"
import { normalizeReceipt } from "../receiptFields"

const raw = { merchant: null, total: null, currency: null, date: null, category: null }

describe("normalizeReceipt", () => {
  it("cleans a typical answer", () => {
    expect(normalizeReceipt({ merchant: "  Deutsche   Bahn ", total: 89.9, currency: "eur", date: "2026-12-12", category: "train" })).toEqual({
      merchant: "Deutsche Bahn", amountCents: 8990, currency: "EUR", date: "2026-12-12", category: "TRAIN",
    })
  })

  it("rounds floating point totals to cents", () => {
    expect(normalizeReceipt({ ...raw, total: 19.99 }).amountCents).toBe(1999)
    expect(normalizeReceipt({ ...raw, total: 0.1 + 0.2 }).amountCents).toBe(30)
  })

  it("drops invalid values", () => {
    expect(normalizeReceipt({ merchant: " ", total: -5, currency: "Euro", date: "12.12.2026", category: "FOOD" })).toEqual({
      merchant: null, amountCents: null, currency: null, date: null, category: null,
    })
    expect(normalizeReceipt({ ...raw, total: 0 }).amountCents).toBeNull()
    expect(normalizeReceipt({ ...raw, date: "2026-13-40" }).date).toBeNull()
  })

  it("keeps everything null when nothing was found", () => {
    expect(normalizeReceipt(raw)).toEqual({ merchant: null, amountCents: null, currency: null, date: null, category: null })
  })
})

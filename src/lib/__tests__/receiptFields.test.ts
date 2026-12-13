import { describe, expect, it } from "vitest"
import { inboxMessage, normalizeReceipt, todayInBerlin } from "../receiptFields"
import { sniffReceiptType } from "../receipts"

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

describe("todayInBerlin", () => {
  it("uses Berlin's calendar day", () => {
    expect(todayInBerlin(new Date("2026-12-12T23:30:00Z"))).toBe("2026-12-13")
    expect(todayInBerlin(new Date("2026-06-30T21:59:00Z"))).toBe("2026-06-30")
  })
})

describe("inboxMessage", () => {
  const x = { merchant: "Taxi Zentrale", amountCents: 2350, currency: "EUR", date: "2026-12-13", category: "LOCAL" as const }
  it("names the trip, amount and payee", () => {
    expect(inboxMessage({ destination: "München", extracted: x }, "de")).toBe("Beleg gespeichert zur Reise München: 23,50 € · Taxi Zentrale")
    expect(inboxMessage({ destination: "Munich", extracted: x }, "en")).toBe("Receipt saved to trip Munich: €23.50 · Taxi Zentrale")
  })
  it("says when it went to the inbox or nothing was read", () => {
    expect(inboxMessage({ destination: null, extracted: null }, "de")).toBe("Beleg gespeichert im Eingang (keine passende Reise).")
  })
})

describe("sniffReceiptType", () => {
  const bytes = (...parts: (string | number[])[]) =>
    new Uint8Array(parts.flatMap((p) => (typeof p === "string" ? [...p].map((c) => c.charCodeAt(0)) : p)))
  it("recognises receipts by their first bytes", () => {
    expect(sniffReceiptType(bytes("%PDF-1.7"))).toBe("application/pdf")
    expect(sniffReceiptType(bytes([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg")
    expect(sniffReceiptType(bytes([0x89], "PNG\r\n"))).toBe("image/png")
    expect(sniffReceiptType(bytes("RIFF", [0, 0, 0, 0], "WEBPVP8 "))).toBe("image/webp")
    expect(sniffReceiptType(bytes([0, 0, 0, 24], "ftypheic"))).toBe("image/heic")
    expect(sniffReceiptType(bytes([0, 0, 0, 24], "ftypmif1"))).toBe("image/heif")
  })
  it("rejects anything else", () => {
    expect(sniffReceiptType(bytes("hello world"))).toBeNull()
    expect(sniffReceiptType(bytes("<html>"))).toBeNull()
    expect(sniffReceiptType(new Uint8Array())).toBeNull()
  })
})

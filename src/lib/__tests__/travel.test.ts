import { describe, expect, it } from "vitest"
import { currencyTotals, parseAmount, tripTiming, amountInputText } from "../travelTypes"

describe("parseAmount", () => {
  it.each([
    ["12,50", 1250],
    ["12.50", 1250],
    ["12", 1200],
    ["1.234,56", 123456],
    ["1,234.56", 123456],
    ["1.234", 123400],
    ["0,5", 50],
    [" 7,99 € ", 799],
  ])("%s → %s", (input, cents) => {
    expect(parseAmount(input)).toBe(cents)
  })

  it.each(["", "abc", "0", "-5", "0,00"])("rejects %j", (input) => {
    expect(parseAmount(input)).toBeNull()
  })
})

describe("amountInputText", () => {
  it("formats for the locale without grouping", () => {
    expect(amountInputText(123456, "de")).toBe("1234,56")
    expect(amountInputText(1250, "en")).toBe("12.50")
  })
})

describe("currencyTotals", () => {
  it("sums per currency, EUR first, and the privately paid part", () => {
    const totals = currencyTotals([
      { amountCents: 1000, currency: "USD", paidWith: "PRIVATE" },
      { amountCents: 2000, currency: "EUR", paidWith: "COMPANY" },
      { amountCents: 500, currency: "EUR", paidWith: "PRIVATE" },
      { amountCents: 300, currency: "CHF", paidWith: "PRIVATE" },
    ])
    expect(totals).toEqual([
      { currency: "EUR", totalCents: 2500, privateCents: 500 },
      { currency: "CHF", totalCents: 300, privateCents: 300 },
      { currency: "USD", totalCents: 1000, privateCents: 1000 },
    ])
  })

  it("is empty without expenses", () => {
    expect(currencyTotals([])).toEqual([])
  })
})

describe("tripTiming", () => {
  const trip = { startDate: "2026-03-03", endDate: "2026-03-05" }
  it("classifies by date", () => {
    expect(tripTiming(trip, "2026-03-02")).toBe("upcoming")
    expect(tripTiming(trip, "2026-03-03")).toBe("current")
    expect(tripTiming(trip, "2026-03-05")).toBe("current")
    expect(tripTiming(trip, "2026-03-06")).toBe("past")
  })
})

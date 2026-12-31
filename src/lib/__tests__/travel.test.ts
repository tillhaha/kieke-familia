import { describe, expect, it } from "vitest"
import { currencyTotals, daysUntil, defaultExpenseDate, parseAmount, tripTiming, tripsAtAGlance, amountInputText } from "../travelTypes"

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

describe("personal start page", () => {
  const trip = (id: string, startDate: string, endDate: string, more = {}) => ({ id, startDate, endDate, billing: "OPEN" as const, expenseCount: 1, receiptCount: 0, ...more })

  it("counts days, also across the change to summer time", () => {
    expect(daysUntil("2027-01-12", "2026-12-31")).toBe(12)
    expect(daysUntil("2027-03-29", "2027-03-27")).toBe(2)
  })

  it("shows the running trip before the next one, and none when all are over", () => {
    const later = trip("later", "2027-02-01", "2027-02-03")
    const soon = trip("soon", "2027-01-12", "2027-01-14")
    const now = trip("now", "2026-12-30", "2026-12-31")
    expect(tripsAtAGlance([later, soon], "2026-12-31").next?.id).toBe("soon")
    expect(tripsAtAGlance([later, soon, now], "2026-12-31").next?.id).toBe("now")
    expect(tripsAtAGlance([now], "2027-01-01").next).toBeNull()
  })

  it("asks to bill finished trips with expenses or receipts only", () => {
    const list = [
      trip("b", "2026-12-10", "2026-12-14"),
      trip("a", "2026-11-01", "2026-11-02", { expenseCount: 0, receiptCount: 2 }),
      trip("empty", "2026-10-01", "2026-10-02", { expenseCount: 0 }),
      trip("sent", "2026-09-01", "2026-09-02", { billing: "SUBMITTED" as const }),
      trip("now", "2026-12-30", "2027-01-02"),
    ]
    expect(tripsAtAGlance(list, "2026-12-31").unbilled.map((t) => t.id)).toEqual(["a", "b"])
  })

  it("starts a new expense today while travelling, else on the first day", () => {
    const t = { startDate: "2027-01-12", endDate: "2027-01-14" }
    expect(defaultExpenseDate(t, "2027-01-13")).toBe("2027-01-13")
    expect(defaultExpenseDate(t, "2027-01-20")).toBe("2027-01-12")
  })
})

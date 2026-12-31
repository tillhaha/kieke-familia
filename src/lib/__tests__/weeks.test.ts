import { describe, expect, it } from "vitest"
import { buildWeeks, mergeWeeks, sundayOf, type PlannerDay } from "../weeks"

describe("sundayOf", () => {
  it("finds the Sunday, also across years and clock changes", () => {
    expect(sundayOf("2026-12-27")).toBe("2026-12-27")
    expect(sundayOf("2027-01-02")).toBe("2026-12-27")
    expect(sundayOf("2027-03-31")).toBe("2027-03-28")
  })
})

describe("buildWeeks", () => {
  const saved = { date: "2027-01-05", note: null, lunch: "Curry", lunchNote: null, dinner: null, dinnerNote: null, lunchMealId: "m1", dinnerMealId: null } satisfies PlannerDay

  it("fills whole weeks, blank where nothing is saved", () => {
    const weeks = buildWeeks("2026-12-27", 2, [saved])
    expect(weeks.map((w) => [w.startDate, w.endDate, w.days.length])).toEqual([["2026-12-27", "2027-01-02", 7], ["2027-01-03", "2027-01-09", 7]])
    expect(weeks[1].days[2]).toEqual(saved)
    expect(weeks[0].days[6]).toMatchObject({ date: "2027-01-02", lunch: null, lunchMealId: null })
  })

  it("covers a year without gaps or doubles", () => {
    const dates = buildWeeks("2026-12-27", 53, []).flatMap((w) => w.days.map((d) => d.date))
    expect(new Set(dates).size).toBe(53 * 7)
    expect(dates).toEqual([...dates].sort())
  })
})

describe("mergeWeeks", () => {
  it("keeps the order and no week twice", () => {
    const later = buildWeeks("2027-01-03", 2, [])
    const earlier = buildWeeks("2026-12-20", 3, [])
    expect(mergeWeeks(later, earlier).map((w) => w.startDate)).toEqual(["2026-12-20", "2026-12-27", "2027-01-03", "2027-01-10"])
  })
})

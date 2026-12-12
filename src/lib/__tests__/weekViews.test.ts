import { describe, expect, it } from "vitest"
import { visibleDays, type DayData } from "@/app/week/weekTypes"

const week = (start: string): DayData[] =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date(`${start}T00:00:00Z`)
    d.setUTCDate(d.getUTCDate() + i)
    return { date: d.toISOString().slice(0, 10) } as DayData
  })
const dates = (days: DayData[]) => days.map((d) => d.date)

describe("visibleDays (mobile week planner)", () => {
  const thisWeek = week("2026-12-06") // Sun 6 – Sat 12 Dec
  const nextWeek = week("2026-12-13")

  it("3 days start today, next 3 days follow", () => {
    expect(dates(visibleDays(thisWeek, nextWeek, "3day", "2026-12-07"))).toEqual(["2026-12-07", "2026-12-08", "2026-12-09"])
    expect(dates(visibleDays(thisWeek, nextWeek, "next3", "2026-12-07"))).toEqual(["2026-12-10", "2026-12-11", "2026-12-12"])
  })

  it("runs on into the following week at the end of the current one", () => {
    expect(dates(visibleDays(thisWeek, nextWeek, "3day", "2026-12-12"))).toEqual(["2026-12-12", "2026-12-13", "2026-12-14"])
    expect(dates(visibleDays(thisWeek, nextWeek, "next3", "2026-12-12"))).toEqual(["2026-12-15", "2026-12-16", "2026-12-17"])
  })

  it("other weeks start at their first day and stay inside the week", () => {
    expect(dates(visibleDays(nextWeek, [], "3day", "2026-12-07"))).toEqual(["2026-12-13", "2026-12-14", "2026-12-15"])
    expect(dates(visibleDays(nextWeek, [], "next3", "2026-12-07"))).toEqual(["2026-12-16", "2026-12-17", "2026-12-18"])
  })

  it("without a planned following week it stops at Saturday", () => {
    expect(dates(visibleDays(thisWeek, [], "3day", "2026-12-11"))).toEqual(["2026-12-11", "2026-12-12"])
    expect(visibleDays(thisWeek, [], "next3", "2026-12-11")).toEqual([])
  })

  it("week view is always the whole week", () => {
    expect(visibleDays(thisWeek, nextWeek, "week", "2026-12-12")).toHaveLength(7)
  })
})

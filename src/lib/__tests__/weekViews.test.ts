import { describe, expect, it } from "vitest"
import { columnsInView, swipeDays, type DayData } from "@/app/week/weekTypes"

const week = (start: string): DayData[] =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date(`${start}T00:00:00Z`)
    d.setUTCDate(d.getUTCDate() + i)
    return { date: d.toISOString().slice(0, 10) } as DayData
  })
const dates = (days: DayData[]) => days.map((d) => d.date)

describe("swipeDays (mobile Days view)", () => {
  const thisWeek = week("2026-12-06") // Sun 6 – Sat 12 Dec
  const nextWeek = week("2026-12-13")

  it("the current week runs on into the following one", () => {
    const all = dates(swipeDays(thisWeek, nextWeek, "2026-12-09"))
    expect(all).toHaveLength(14)
    expect([all[0], all[13]]).toEqual(["2026-12-06", "2026-12-19"])
  })

  it("other weeks show just their seven days", () => {
    expect(swipeDays(nextWeek, week("2026-12-20"), "2026-12-09")).toEqual(nextWeek)
    expect(swipeDays(thisWeek, [], "2026-12-09")).toEqual(thisWeek)
  })
})

describe("columnsInView", () => {
  // 340px wide, 2.4 columns of 135px + 8px gap
  const at = (scrollLeft: number) => columnsInView(scrollLeft, 340, 143, 7)

  it("counts only (almost) fully visible columns", () => {
    expect(at(0)).toEqual({ first: 0, last: 1 })
    expect(at(3 * 143)).toEqual({ first: 3, last: 4 })
  })

  it("at the right end the last day is in view", () => {
    expect(at(7 * 143 - 8 - 340)).toEqual({ first: 5, last: 6 })
  })

  it("is safe while hidden", () => {
    expect(columnsInView(0, 0, 0, 7)).toEqual({ first: 0, last: 0 })
  })
})

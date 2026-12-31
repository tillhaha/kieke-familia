// src/lib/weeks.ts
// Planner weeks (Sun–Sat). Every week exists without being created: only days with an entry
// have a DayPlan row, the others are filled in blank here. Client + server, no Prisma import.
import { addDays, dbDate } from "@/lib/localDate"

export type PlannerDay = {
  date: string // YYYY-MM-DD
  note: string | null
  lunch: string | null
  lunchNote: string | null
  dinner: string | null
  dinnerNote: string | null
  lunchMealId: string | null
  dinnerMealId: string | null
}

export type PlannerWeek = { startDate: string; endDate: string; days: PlannerDay[] }

/** The Sunday that starts the week of a date (all YYYY-MM-DD) */
export function sundayOf(date: string): string {
  return addDays(date, -dbDate(date).getUTCDay())
}

/** `count` whole weeks from the Sunday `start`, oldest first */
export function buildWeeks(start: string, count: number, saved: PlannerDay[]): PlannerWeek[] {
  const byDate = new Map(saved.map((d) => [d.date, d]))
  const blank = { note: null, lunch: null, lunchNote: null, dinner: null, dinnerNote: null, lunchMealId: null, dinnerMealId: null }
  return Array.from({ length: count }, (_, w) => {
    const startDate = addDays(start, w * 7)
    const days = Array.from({ length: 7 }, (_, i) => {
      const date = addDays(startDate, i)
      return byDate.get(date) ?? { date, ...blank }
    })
    return { startDate, endDate: addDays(startDate, 6), days }
  })
}

/** Adds loaded weeks to the list: oldest first, no week twice (the newer answer wins) */
export function mergeWeeks(list: PlannerWeek[], loaded: PlannerWeek[]): PlannerWeek[] {
  const map = new Map([...list, ...loaded].map((w) => [w.startDate, w]))
  return [...map.values()].sort((a, b) => a.startDate.localeCompare(b.startDate))
}

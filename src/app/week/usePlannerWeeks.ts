// src/app/week/usePlannerWeeks.ts
// Loaded planner weeks with their calendar events, custody and work locations; /week and the
// home page load more of them step by step. The weeks show first, the (slower) calendar follows.
import { useCallback, useRef, useState } from "react"
import { addDays } from "@/lib/localDate"
import { mergeWeeks, sundayOf } from "@/lib/weeks"
import { toWeekEvents } from "./calendarEvents"
import type { CalendarEvent, CustodyEntry, WeekData, WorkLocationEntry, WorkLocationValue } from "./weekTypes"

/** Adds new entries; one that is already there (e.g. an event across two loads) is replaced */
function merge<T>(list: T[], more: T[], key: (x: T) => string): T[] {
  return [...new Map([...list, ...more].map((x) => [key(x), x])).values()]
}

export function usePlannerWeeks() {
  const [weeks, setWeeks] = useState<WeekData[]>([])
  const [firstDate, setFirstDate] = useState<string | null>(null)
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([])
  const [custodyEntries, setCustodyEntries] = useState<CustodyEntry[]>([])
  const [workLocations, setWorkLocations] = useState<WorkLocationEntry[]>([])
  /** Weeks loaded or on their way */
  const requested = useRef(new Set<string>())

  /** Loads the weeks not there yet, starting with the week of `from`; rejects if that fails */
  const load = useCallback(async (from: string, count: number): Promise<void> => {
    const missing = Array.from({ length: count }, (_, i) => addDays(sundayOf(from), i * 7)).filter((s) => !requested.current.has(s))
    if (missing.length === 0) return
    const start = missing[0]
    const end = addDays(missing[missing.length - 1], 6)
    const span = Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000 / 7)
    missing.forEach((s) => requested.current.add(s))
    try {
      const res = await fetch(`/api/weeks?from=${start}&count=${span}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data: { weeks: WeekData[]; firstDate: string | null } = await res.json()
      setWeeks((prev) => mergeWeeks(prev, data.weeks))
      setFirstDate(data.firstDate)
    } catch (err) {
      missing.forEach((s) => requested.current.delete(s))
      throw err
    }
    fetch(`/api/calendar/events?timeMin=${start}T00:00:00Z&timeMax=${end}T23:59:59Z`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!d) return
        setCustodyEntries((prev) => merge(prev, d.custodyEntries ?? [], (c: CustodyEntry) => c.id))
        // A location changed here in the meantime wins over the loaded one
        setWorkLocations((prev) => merge(d.workLocations ?? [], prev, (w: WorkLocationEntry) => `${w.date}|${w.userId}`))
        setCalendarEvents((prev) => merge(prev, toWeekEvents(d), (e) => `${e.id}|${e.date}`))
      })
      .catch(() => {})
  }, [])

  // By date, not by week: a day can also be edited from the previous week's mobile Days view
  const updateDay = useCallback((date: string, field: string, value: string | null) => {
    setWeeks((prev) =>
      prev.map((w) =>
        w.startDate <= date && date <= w.endDate
          ? { ...w, days: w.days.map((d) => (d.date === date ? { ...d, [field]: value } : d)) }
          : w,
      ),
    )
  }, [])

  const updateWorkLocation = useCallback((date: string, userId: string, location: WorkLocationValue | null) => {
    setWorkLocations((prev) => {
      const others = prev.filter((w) => !(w.date === date && w.userId === userId))
      return location ? [...others, { date, userId, location }] : others
    })
  }, [])

  return { weeks, firstDate, calendarEvents, custodyEntries, workLocations, load, updateDay, updateWorkLocation }
}

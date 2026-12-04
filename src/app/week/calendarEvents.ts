// src/app/week/calendarEvents.ts
// Turns the /api/calendar/events answer (Google + imported iCal events) into the per-day
// CalendarEvent list the WeekBlock shows. All-day events are split into one entry per day.
import type { CalendarEvent } from "./WeekBlock"

type GoogleEvent = {
  id?: string | null
  summary?: string | null
  location?: string | null
  calendarName?: string | null
  start?: { date?: string | null; dateTime?: string | null } | null
  end?: { date?: string | null; dateTime?: string | null } | null
}
type ImportedEvent = {
  id: string
  summary: string
  start: string
  end: string
  allDay: boolean
  location?: string | null
  calendarName?: string | null
  calendarColor?: string | null
}
export type CalendarEventsResponse = { googleEvents?: GoogleEvent[]; importedEvents?: ImportedEvent[] }

const nextDay = (d: string) => {
  const x = new Date(d + "T00:00:00Z")
  x.setUTCDate(x.getUTCDate() + 1)
  return x.toISOString().slice(0, 10)
}
/** "09:30" in the viewer's time zone */
const hm = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })

export function toWeekEvents(d: CalendarEventsResponse): CalendarEvent[] {
  const events: CalendarEvent[] = []
  for (const e of d.googleEvents ?? []) {
    if (!e.summary) continue
    const base = { summary: e.summary, calendarName: e.calendarName ?? null, location: e.location ?? null, color: null }
    if (e.start?.date) {
      let cur = e.start.date
      const end = e.end?.date ?? nextDay(cur)
      while (cur < end) {
        const nd = nextDay(cur)
        events.push({ ...base, id: `${e.id ?? Math.random()}_${cur}`, date: cur, endDate: nd, allDay: true, startTime: null, endTime: null })
        cur = nd
      }
    } else if (e.start?.dateTime) {
      const date = e.start.dateTime.slice(0, 10)
      events.push({
        ...base,
        id: e.id ?? `g-${Math.random()}`,
        date,
        endDate: nextDay(date),
        allDay: false,
        startTime: hm(e.start.dateTime),
        endTime: e.end?.dateTime ? hm(e.end.dateTime) : null,
      })
    }
  }
  for (const e of d.importedEvents ?? []) {
    const base = { summary: e.summary, calendarName: e.calendarName ?? null, location: e.location ?? null, color: e.calendarColor ?? null }
    if (e.allDay) {
      let cur = e.start.slice(0, 10)
      const end = e.end.slice(0, 10)
      while (cur < end) {
        const nd = nextDay(cur)
        events.push({ ...base, id: `${e.id}_${cur}`, date: cur, endDate: nd, allDay: true, startTime: null, endTime: null })
        cur = nd
      }
    } else {
      const date = e.start.slice(0, 10)
      events.push({ ...base, id: e.id, date, endDate: nextDay(date), allDay: false, startTime: hm(e.start), endTime: e.end ? hm(e.end) : null })
    }
  }
  return events
}

/** "09:30–10:15", "09:30" or the all-day label */
export function eventTimeText(e: CalendarEvent, allDayLabel: string): string {
  if (e.allDay) return allDayLabel
  if (e.startTime && e.endTime && e.endTime !== e.startTime) return `${e.startTime}–${e.endTime}`
  return e.startTime ?? ""
}

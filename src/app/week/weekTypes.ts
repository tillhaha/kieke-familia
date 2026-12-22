// src/app/week/weekTypes.ts
// Data types, row definitions and small pure helpers shared by the week planner parts
// (WeekBlock, WeekTable, MobileWeekViews, useCellEditor).
import type { Translations } from "@/lib/i18n"

export type DayWeather = {
  low: number
  high: number
  morningRain: number
  afternoonRain: number
  eveningRain: number
}

export type DayData = {
  id: string
  date: string // YYYY-MM-DD
  note: string | null
  lunch: string | null
  lunchNote: string | null
  dinner: string | null
  dinnerNote: string | null
  lunchMealId: string | null
  dinnerMealId: string | null
}

export type WeekData = {
  startDate: string
  endDate: string
  days: DayData[]
}

export type CustodyEntry = { id: string; date: string; location: "WITH_US" | "WITH_OTHER"; personName: string }

export type WorkLocationValue = "OFFICE" | "HOME" | "AWAY"
export type WorkLocationEntry = { date: string; userId: string; location: WorkLocationValue }
export type FamilyMember = { id: string; name: string | null }

export type CalendarEvent = {
  id: string
  summary: string
  date: string    // YYYY-MM-DD start date
  endDate: string // YYYY-MM-DD exclusive end (Google/iCal convention: day-after for all-day)
  allDay: boolean
  startTime?: string | null // "HH:MM" for timed events, null for all-day
  endTime?: string | null   // "HH:MM" for timed events
  calendarName?: string | null
  location?: string | null
  color?: string | null
}

/** Editable text fields of a planner day */
export type Field = "lunch" | "lunchNote" | "dinner" | "dinnerNote"

export type MealResult = { id: string; name: string; servings: number }

/** The "Notes" section has no text rows; location, events and custody rows render after it */
export const SECTION_ROWS: { section: string; rows: { field: Field }[] }[] = [
  { section: "Notes", rows: [] },
  { section: "Meals", rows: [{ field: "lunch" }, { field: "lunchNote" }, { field: "dinner" }, { field: "dinnerNote" }] },
]

export const ALL_ROWS = SECTION_ROWS.flatMap((s) => s.rows)

/** Fields that support the "/" recipe search and link to a recipe */
export const MEAL_FIELDS = new Set<Field>(["lunch", "dinner"])

export const cellKey = (date: string, field: Field) => `${date}:${field}`
export const locationKey = (date: string, userId: string) => `${date}:workloc:${userId}`

export function rowLabel(t: Translations, field: Field): string {
  if (field === "lunch") return t.weekBlock.lunch
  if (field === "dinner") return t.weekBlock.dinner
  return t.weekBlock.notiz
}

export function rowPlaceholder(t: Translations, field: Field): string {
  if (field === "lunch") return t.weekBlock.lunchPlaceholder
  if (field === "dinner") return t.weekBlock.dinnerPlaceholder
  return t.weekBlock.notizPlaceholder
}

export function formatWeekHeader(startDate: string, endDate: string): string {
  const fmt = (s: string) =>
    new Date(s + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })
  const year = new Date(endDate + "T00:00:00").getFullYear()
  return `${fmt(startDate)} – ${fmt(endDate)}, ${year}`
}

export function formatDayHeader(dateStr: string): { weekday: string; day: number } {
  const d = new Date(dateStr + "T00:00:00")
  return {
    weekday: d.toLocaleDateString("en-GB", { weekday: "short" }),
    day: d.getDate(),
  }
}

export function isPastWeek(endDate: string): boolean {
  const end = new Date(endDate + "T00:00:00")
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return end < today
}

/** Today as YYYY-MM-DD in the browser's time zone */
export function todayDateStr(): string {
  const t = new Date()
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`
}

/**
 * Days the mobile Days view swipes through: the week; the current week runs on into the
 * following one (if planned).
 */
export function swipeDays(days: DayData[], followingDays: DayData[], today = todayDateStr()): DayData[] {
  return days.some((d) => d.date === today) ? [...days, ...followingDays] : days
}

/** Which columns of a horizontal scroller are (almost) fully visible; `step` = column + gap */
export function columnsInView(scrollLeft: number, width: number, step: number, count: number): { first: number; last: number } {
  if (step <= 0) return { first: 0, last: 0 }
  const clamp = (n: number) => Math.min(count - 1, Math.max(0, n))
  const first = clamp(Math.ceil(scrollLeft / step - 0.3))
  const last = clamp(Math.floor((scrollLeft + width) / step + 0.3) - 1)
  return { first, last: Math.max(first, last) }
}

/** Events covering this day (end date is exclusive) */
export function eventsOnDay(events: CalendarEvent[], date: string): CalendarEvent[] {
  return events.filter((e) => e.date <= date && e.endDate > date)
}

/** Not set → office → home → away (e.g. business trip) → not set */
export function nextLocationValue(current: WorkLocationValue | null): WorkLocationValue | null {
  return current === null ? "OFFICE" : current === "OFFICE" ? "HOME" : current === "HOME" ? "AWAY" : null
}

/** Bare URLs → markdown links labelled with the host name */
export function linkifyText(text: string): string {
  return text.replace(/(?<!\]\()https?:\/\/[^\s)\]>]+/g, (url) => {
    try { return `[${new URL(url).hostname.replace(/^www\./, "")}](${url})` } catch { return url }
  })
}

export function autoResize(el: HTMLTextAreaElement) {
  el.style.height = "auto"
  el.style.height = el.scrollHeight + "px"
}

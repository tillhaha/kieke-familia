// src/lib/ical.ts
import ical, { expandRecurringEvent } from "node-ical"

export type ImportedEvent = {
  id: string
  summary: string
  start: string   // "YYYY-MM-DD" for all-day, ISO dateTime string for timed
  end: string
  allDay: boolean
  location?: string | null
  calendarId: string
  calendarName: string
  calendarColor: string
}

// node-ical marks all-day dates (VALUE=DATE) with `dateOnly` (older versions: datetype "date").
// Without this, an all-day event only counted as all-day when the server ran in UTC.
type IcalDate = Date & { datetype?: string; dateOnly?: boolean }
const isDateOnly = (d: IcalDate) => d.dateOnly === true || d.datetype === "date"

/** node-ical gives text fields as a string or { val } (when they carry parameters) */
function textValue(v: unknown): string | null {
  if (typeof v === "string") return v.trim() || null
  if (v && typeof v === "object" && "val" in v && typeof (v as { val: unknown }).val === "string") return ((v as { val: string }).val).trim() || null
  return null
}

function toDateString(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

function normalizeIcalUrl(url: string): string {
  return url.replace(/^webcal:\/\//i, "https://")
}

export async function fetchAndParseIcal(
  url: string,
  calendarId: string,
  calendarName: string,
  calendarColor: string,
  timeMin: Date,
  timeMax: Date
): Promise<ImportedEvent[]> {
  try {
    const normalized = normalizeIcalUrl(url)
    const data = await ical.async.fromURL(normalized)
    const events: ImportedEvent[] = []

    const isMidnightUtc = (d: Date) =>
      d.getUTCHours() === 0 && d.getUTCMinutes() === 0 && d.getUTCSeconds() === 0

    for (const e of Object.values(data)) {
      if (!e || e.type !== "VEVENT") continue

      if (e.rrule) {
        // Expand recurring event into individual instances within the window
        const instances = expandRecurringEvent(e, { from: timeMin, to: timeMax })
        for (const inst of instances) {
          const start = inst.start as IcalDate
          const end = (inst.end ?? inst.start) as IcalDate
          const allDay = inst.isFullDay || isDateOnly(start) || (isMidnightUtc(start) && isMidnightUtc(end))
          const summary = typeof inst.summary === "string" ? inst.summary : ((inst.summary as { val?: string })?.val ?? "(No title)")
          events.push({
            id: `${calendarId}::${e.uid ?? Math.random()}::${start.toISOString()}`,
            summary,
            location: textValue(e.location),
            start: allDay ? toDateString(start) : start.toISOString(),
            end: allDay ? toDateString(end) : end.toISOString(),
            allDay,
            calendarId,
            calendarName,
            calendarColor,
          })
          if (events.length >= 500) break
        }
      } else {
        const start = e.start as IcalDate
        const end = (e.end ?? e.start) as Date & { datetype?: string }

        if (!start) continue

        const allDay =
          isDateOnly(start) ||
          (isMidnightUtc(start) && isMidnightUtc(end))

        // Filter to the requested window
        const startMs = start.getTime()
        const endMs = end.getTime()
        if (endMs < timeMin.getTime() || startMs > timeMax.getTime()) continue

        events.push({
          id: `${calendarId}::${e.uid ?? Math.random()}`,
          summary: (e.summary as string) || "(No title)",
          location: textValue(e.location),
          start: allDay ? toDateString(start) : start.toISOString(),
          end: allDay ? toDateString(end) : end.toISOString(),
          allDay,
          calendarId,
          calendarName,
          calendarColor,
        })
      }

      if (events.length >= 500) break
    }

    return events
  } catch (err) {
    console.error(`[ical] Failed to fetch/parse ${url}:`, err)
    return []
  }
}

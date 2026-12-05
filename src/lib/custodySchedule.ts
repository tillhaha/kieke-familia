// src/lib/custodySchedule.ts
// Expands a custody pattern into one entry per day (calendar → "Add custody schedule").
export type CustodyLocation = "WITH_US" | "WITH_OTHER"
export type CustodyPattern = "SINGLE" | "ALTERNATING_WEEKS" | "SPLIT_4_3"

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * Days from `start` to `end` (UTC midnights, inclusive):
 * - SINGLE: just `start`, at `startsWith`
 * - ALTERNATING_WEEKS: starts at `startsWith`, flips every Sunday (except on the first day)
 * - SPLIT_4_3: by weekday — Sun/Mon/Tue with us, Wed–Sat at the other home (`startsWith` unused)
 */
export function expandCustody(
  start: Date,
  end: Date,
  pattern: CustodyPattern,
  startsWith: CustodyLocation,
): { date: Date; location: CustodyLocation }[] {
  if (pattern === "SINGLE") return [{ date: start, location: startsWith }]
  const out: { date: Date; location: CustodyLocation }[] = []
  let current = startsWith
  for (let t = start.getTime(); t <= end.getTime(); t += DAY_MS) {
    const date = new Date(t)
    const weekday = date.getUTCDay() // 0 = Sunday
    if (pattern === "SPLIT_4_3") {
      out.push({ date, location: weekday <= 2 ? "WITH_US" : "WITH_OTHER" })
    } else {
      if (t !== start.getTime() && weekday === 0) current = current === "WITH_US" ? "WITH_OTHER" : "WITH_US"
      out.push({ date, location: current })
    }
  }
  return out
}

import { describe, expect, it } from "vitest"
import { isAttending } from "@/lib/google/calendar"
import { eventTimeText, toWeekEvents } from "@/app/week/calendarEvents"

describe("isAttending (Google invitations)", () => {
  const me = (responseStatus: string) => ({ attendees: [{ email: "x@y", responseStatus: "accepted" }, { self: true, responseStatus }] })
  it("shows own events, accepted invitations and events I organise", () => {
    expect(isAttending({ summary: "eigener Termin" })).toBe(true)
    expect(isAttending(me("accepted"))).toBe(true)
    expect(isAttending({ organizer: { self: true }, attendees: [{ self: true, responseStatus: "needsAction" }] })).toBe(true)
    expect(isAttending({ attendees: [{ email: "laura", responseStatus: "accepted" }] })).toBe(true)
  })
  it.each(["declined", "tentative", "needsAction"])("hides %s invitations", (r) => expect(isAttending(me(r))).toBe(false))
  it("hides cancelled events", () => expect(isAttending({ status: "cancelled" })).toBe(false))
})

describe("toWeekEvents", () => {
  const events = toWeekEvents({
    googleEvents: [
      { id: "g1", summary: "Zahnarzt", location: "Praxis", start: { dateTime: "2026-12-04T09:30:00+01:00" }, end: { dateTime: "2026-12-04T10:15:00+01:00" } },
      { id: "g2", summary: "Urlaub", start: { date: "2026-12-05" }, end: { date: "2026-12-07" } },
      { id: "g3", summary: null, start: { date: "2026-12-05" } },
    ],
    importedEvents: [{ id: "i1", summary: "Markt", start: "2026-12-06", end: "2026-12-07", allDay: true, location: "Altstadt", calendarName: "Familie", calendarColor: "#f00" }],
  })
  it("keeps start and end time of timed events (local time)", () => {
    const e = events.find((x) => x.summary === "Zahnarzt")!
    expect(e).toMatchObject({ date: "2026-12-04", allDay: false, startTime: "09:30", endTime: "10:15", location: "Praxis" })
    expect(eventTimeText(e, "All day")).toBe("09:30–10:15")
  })
  it("splits multi-day all-day events into days and drops untitled ones", () => {
    expect(events.filter((x) => x.summary === "Urlaub").map((x) => x.date)).toEqual(["2026-12-05", "2026-12-06"])
    expect(events.some((x) => !x.summary)).toBe(false)
    expect(eventTimeText(events.find((x) => x.summary === "Urlaub")!, "All day")).toBe("All day")
  })
  it("passes location and colour of imported events", () => {
    expect(events.find((x) => x.summary === "Markt")).toMatchObject({ allDay: true, location: "Altstadt", color: "#f00", calendarName: "Familie" })
  })
})

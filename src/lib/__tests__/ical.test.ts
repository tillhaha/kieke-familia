import { afterAll, beforeAll, describe, expect, it } from "vitest"
import http from "node:http"
import type { AddressInfo } from "node:net"
import { fetchAndParseIcal } from "@/lib/ical"

const ICS = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//test//EN
BEGIN:VEVENT
UID:zahnarzt
DTSTAMP:20261201T000000Z
DTSTART:20261204T083000Z
DTEND:20261204T091500Z
SUMMARY:Zahnarzt
LOCATION:Praxis Dr. Weber
END:VEVENT
BEGIN:VEVENT
UID:markt
DTSTAMP:20261201T000000Z
DTSTART;VALUE=DATE:20261205
DTEND;VALUE=DATE:20261206
SUMMARY:Weihnachtsmarkt
END:VEVENT
END:VCALENDAR
`.replace(/\n/g, "\r\n")

let server: http.Server
let url = ""
beforeAll(async () => {
  server = http.createServer((_req, res) => res.end(ICS))
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r))
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/cal.ics`
})
afterAll(() => server.close())

describe("fetchAndParseIcal", () => {
  it("detects all-day events even when the server isn't in UTC, and keeps the location", async () => {
    const events = await fetchAndParseIcal(url, "c", "Familie", "#f00", new Date("2026-11-29T00:00:00Z"), new Date("2026-12-06T23:59:59Z"))
    expect(events.find((e) => e.summary === "Zahnarzt")).toMatchObject({ allDay: false, start: "2026-12-04T08:30:00.000Z", location: "Praxis Dr. Weber" })
    expect(events.find((e) => e.summary === "Weihnachtsmarkt")).toMatchObject({ allDay: true, start: "2026-12-05", end: "2026-12-06" })
  })
})

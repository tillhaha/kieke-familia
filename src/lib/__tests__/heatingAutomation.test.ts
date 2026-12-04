import { describe, expect, it } from "vitest"
import { AutomationSettings, decide, parseRules } from "@/lib/homematic/automation"
import { addDays, localClock } from "@/lib/localDate"

const room = (o: object = {}) => ({
  id: "r", name: "Wohnzimmer", actualTemperature: 21, setPointTemperature: 21, minTemperature: 5, maxTemperature: 30,
  humidity: null, valvePosition: null, windowOpen: false, controlMode: "AUTOMATIC" as const, boost: false,
  lowBattery: false, thermostatCount: 1, activeProfile: null, ...o,
})

describe("decide (smart heating schedule)", () => {
  it("lowers a room whose person is away", () => expect(decide("AWAY", room(), 18)).toEqual({ action: "LOWER" }))
  it.each([
    ["UNSET", room(), "UNSET"],
    ["PRESENT", room(), "PRESENT"],
    ["AWAY", undefined, "ROOM_MISSING"],
    ["AWAY", room({ thermostatCount: 0 }), "NO_THERMOSTAT"],
    ["AWAY", room({ controlMode: "MANUAL" }), "NOT_AUTO"],
    ["AWAY", room({ controlMode: "ECO" }), "NOT_AUTO"],
    ["AWAY", room({ boost: true }), "BOOST"],
    ["AWAY", room({ setPointTemperature: 18 }), "ALREADY_LOW"],
  ] as const)("skips %s / %#", (state, r, reason) => expect(decide(state, r, 18)).toEqual({ action: "SKIP", reason }))
  it("doesn't trust the target while a window is open", () =>
    expect(decide("AWAY", room({ setPointTemperature: 12, windowOpen: true }), 18)).toEqual({ action: "LOWER" }))
})

describe("settings", () => {
  it("validates time and one rule per room", () => {
    expect(AutomationSettings.safeParse({ enabled: true, baseTemperature: 18, time: "8:00", rules: [] }).success).toBe(false)
    expect(AutomationSettings.safeParse({ enabled: true, baseTemperature: 18, time: "08:00", rules: [
      { roomId: "a", type: "WORK_AWAY", userId: "u" }, { roomId: "a", type: "CHILD_AWAY", personName: "E" },
    ] }).success).toBe(false)
  })
  it("drops malformed stored rules", () =>
    expect(parseRules([{ roomId: "a", type: "BOGUS" }, { roomId: "b", type: "CHILD_AWAY", personName: "Emilia" }])).toHaveLength(1))
})

describe("local dates", () => {
  it("uses the family's time zone (winter, summer, day boundary)", () => {
    expect(localClock("Europe/Berlin", new Date("2026-11-12T07:00:00Z"))).toEqual({ date: "2026-11-12", minutes: 480 })
    expect(localClock("Europe/Berlin", new Date("2026-07-01T06:00:00Z"))).toEqual({ date: "2026-07-01", minutes: 480 })
    expect(localClock("Europe/Berlin", new Date("2026-11-12T23:30:00Z"))).toEqual({ date: "2026-11-13", minutes: 30 })
  })
  it("adds days across month and year ends", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01")
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28")
  })
})

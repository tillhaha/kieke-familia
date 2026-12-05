import { describe, expect, it } from "vitest"
import { cleanChildNames, cleanOtherHome, custodyPlaceText } from "@/lib/familyFeatureTypes"
import { custodyPlaceLabel, withOtherLabel } from "@/lib/custodyLabels"
import { translations } from "@/lib/i18n"

describe("cleanChildNames", () => {
  it("trims, drops empties and case-insensitive duplicates, keeps order", () =>
    expect(cleanChildNames([" Emilia ", "", "emilia", "Jonas"])).toEqual(["Emilia", "Jonas"]))
  it("caps the list at 10 names and 40 characters each", () => {
    expect(cleanChildNames(Array.from({ length: 12 }, (_, i) => `Kind ${i}`))).toHaveLength(10)
    expect(cleanChildNames(["x".repeat(60)])![0]).toHaveLength(40)
  })
  it("rejects anything but a list of strings", () => {
    expect(cleanChildNames("Emilia")).toBeNull()
    expect(cleanChildNames(["Emilia", 3])).toBeNull()
  })
})

describe("custody wording", () => {
  it("empty other household → null", () => expect(cleanOtherHome("  ")).toBeNull())
  it("assistant text names the other household when set", () => {
    expect(custodyPlaceText("WITH_US", "Mona")).toBe("with us")
    expect(custodyPlaceText("WITH_OTHER", "Mona")).toMatch(/Mona/)
    expect(custodyPlaceText("WITH_OTHER", null)).toBe("at the other parent's")
  })
  it("UI labels per language", () => {
    expect(withOtherLabel(translations.de, "Mona")).toBe("Bei Mona")
    expect(withOtherLabel(translations.en, null)).toBe("With the other parent")
    expect(custodyPlaceLabel(translations.es, "WITH_US", "Mona")).toBe(translations.es.weekBlock.withUs)
  })
})

import { expandCustody } from "@/lib/custodySchedule"

describe("expandCustody", () => {
  const d = (s: string) => new Date(`${s}T00:00:00Z`)
  const locs = (start: string, end: string, p: Parameters<typeof expandCustody>[2], first: "WITH_US" | "WITH_OTHER" = "WITH_US") =>
    expandCustody(d(start), d(end), p, first).map((e) => `${e.date.toISOString().slice(5, 10)}:${e.location === "WITH_US" ? "U" : "O"}`)

  it("single day", () => expect(locs("2026-12-04", "2026-12-20", "SINGLE", "WITH_OTHER")).toEqual(["12-04:O"]))
  it("alternating weeks flip on Sunday, not on a Sunday start", () => {
    // 2026-12-05 is a Saturday, 12-06 Sunday
    expect(locs("2026-12-05", "2026-12-07", "ALTERNATING_WEEKS")).toEqual(["12-05:U", "12-06:O", "12-07:O"])
    expect(locs("2026-12-06", "2026-12-07", "ALTERNATING_WEEKS", "WITH_OTHER")).toEqual(["12-06:O", "12-07:O"])
  })
  it("4/3 split by weekday", () =>
    expect(locs("2026-12-06", "2026-12-12", "SPLIT_4_3")).toEqual(["12-06:U", "12-07:U", "12-08:U", "12-09:O", "12-10:O", "12-11:O", "12-12:O"]))
})

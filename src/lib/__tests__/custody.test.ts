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

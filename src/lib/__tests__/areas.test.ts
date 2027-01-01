import { describe, expect, it } from "vitest"
import { readdirSync } from "node:fs"
import { AREAS, AREA_HOME, areaOf, isCurrentPage } from "../areas"

describe("areas", () => {
  it("puts every page into its area", () => {
    for (const p of ["/", "/week", "/calendar", "/meals", "/meals/abc", "/shopping", "/tasks", "/heating"]) expect(areaOf(p)).toBe("family")
    for (const p of ["/personal", "/thoughts", "/travel", "/travel/abc"]) expect(areaOf(p)).toBe("personal")
    for (const p of ["/kids-overview", "/kids-pictures", "/kids-wishes"]) expect(areaOf(p)).toBe("kids")
    for (const p of ["/settings", "/guides/x", "/imprint", "/onboarding", "/constructor"]) expect(areaOf(p)).toBeNull()
  })

  it("leaves no page of the app unassigned by accident", () => {
    const outside = ["api", "guides", "imprint", "kids", "onboarding", "privacy", "settings"]
    const pages = readdirSync("src/app", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)
    expect(pages.filter((p) => !areaOf(`/${p}`)).sort()).toEqual(outside)
  })

  it("leads into the area it names", () => {
    for (const a of AREAS) expect(areaOf(AREA_HOME[a])).toBe(a)
  })

  it("marks the menu entry", () => {
    expect(isCurrentPage("/", "/")).toBe(true)
    expect(isCurrentPage("/", "/week")).toBe(false)
    expect(isCurrentPage("/meals", "/meals/new")).toBe(true)
    expect(isCurrentPage("/week", "/calendar")).toBe(true)
  })
})

import { describe, expect, it } from "vitest"
import { isGuideEditor, isPublicPage, parseGuideEditors, slugify } from "@/lib/guideRules"

describe("slugify", () => {
  it("turns a German title into a URL name", () => {
    expect(slugify("AI Agent OS – Zusammenfassung & Step-by-Step Guide")).toBe("ai-agent-os-zusammenfassung-step-by-step-guide")
    expect(slugify("Grüße aus München, Straße")).toBe("gruesse-aus-muenchen-strasse")
    expect(slugify("Café déjà vu")).toBe("cafe-deja-vu")
  })

  it("returns an empty string when nothing usable is left", () => {
    expect(slugify("–– !! ––")).toBe("")
  })

  it("stays within 80 characters without a trailing hyphen", () => {
    const s = slugify("word ".repeat(40))
    expect(s.length).toBeLessThanOrEqual(80)
    expect(s.endsWith("-")).toBe(false)
  })
})

describe("guide editors", () => {
  const editors = parseGuideEditors(" Till@Example.com, till ,, ")

  it("parses a comma-separated list case-insensitively", () => {
    expect([...editors]).toEqual(["till@example.com", "till"])
  })

  it("matches by e-mail or username", () => {
    expect(isGuideEditor({ email: "TILL@example.com" }, editors)).toBe(true)
    expect(isGuideEditor({ email: null, username: "Till" }, editors)).toBe(true)
    expect(isGuideEditor({ email: "mona@example.com", username: "mona" }, editors)).toBe(false)
    expect(isGuideEditor(null, editors)).toBe(false)
  })

  it("lets nobody edit when GUIDE_EDITORS is unset", () => {
    expect(isGuideEditor({ email: "till@example.com" }, parseGuideEditors(undefined))).toBe(false)
  })
})

describe("isPublicPage", () => {
  it("lets legal pages, the overview and guides through", () => {
    for (const p of ["/imprint", "/privacy", "/guides", "/guides/ai-agent-os", "/guides/ai-agent-os/"]) {
      expect(isPublicPage(p)).toBe(true)
    }
  })

  it("keeps the editor and the app behind the login", () => {
    for (const p of ["/guides/edit", "/guides/edit/new", "/guides/edit/abc", "/guides/new", "/week", "/", "/guides/a/b"]) {
      expect(isPublicPage(p)).toBe(false)
    }
  })
})

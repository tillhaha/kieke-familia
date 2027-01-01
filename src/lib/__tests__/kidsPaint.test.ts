import { describe, expect, it } from "vitest"
import { both, commands } from "../../app/kids/paintShapes"
import { SHEETS } from "../../app/kids/paintSheets"
import { BRUSHES, COLOURS, PATTERNS, STAMPS, across } from "../../app/kids/paintTools"
import { existsSync } from "node:fs"
import { KIDS_LEVELS } from "../kidsTypes"
import { translations } from "../i18n"

describe("colouring sheets", () => {
  it("are one per level, with a name in every language", () => {
    expect(SHEETS).toHaveLength(KIDS_LEVELS.paint)
    for (const t of Object.values(translations)) expect(t.kids.levelNames.paint).toHaveLength(SHEETS.length)
  })

  it.each(SHEETS.map((s) => [s.name, s.sheet] as const))("%s: every area has its own key and a valid path", (_, sheet) => {
    expect(new Set(sheet.areas.map((a) => a.key)).size).toBe(sheet.areas.length)
    for (const { key, d, details = "" } of sheet.areas) {
      expect(d + details, key).not.toMatch(/NaN|undefined|Infinity/)
      expect(d, key).toMatch(/^M.*z$/i)
    }
  })
})

describe("both", () => {
  it("mirrors every kind of command, absolute and relative", () => {
    expect(both("M100 50H200V80l-20 10z")).toBe("M100 50H200V80l-20 10zM700 50L600 50L600 80L620 90Z")
    // An arc turns the other way round
    expect(both("M100 50a30 20 0 0 1 60 0")).toBe("M100 50a30 20 0 0 1 60 0M700 50A30 20 0 0 0 640 50")
  })

  it("continues after a closed part where that part began", () => {
    expect(commands("M10 10h5zl1 1").at(-1)).toEqual({ c: "L", p: [11, 11] })
  })
})

describe("tools", () => {
  it("have a spoken clip for every variant", () => {
    const clips = [...COLOURS.map((c) => c.clip), ...BRUSHES.map((b) => `brush-${b.key}`), ...PATTERNS.map((p) => `pattern-${p.key}`), ...STAMPS.map((s) => `stamp-${s.key}`)]
    expect(clips.filter((c) => !existsSync(`public/kids-audio/${c}.mp3`))).toEqual([])
  })

  it("keep the rainbow's stripes across the movement, turning slowly", () => {
    expect(across([0, 0], [10, 0])).toEqual([[-0, 1], [-0, 1]])
    const [before, after] = across([0, 0], [0, 4], [0, 1])
    expect(before).toEqual([0, 1])
    expect(after[0]).toBeLessThan(0)
    expect(after[1]).toBeGreaterThan(0.9)
    expect(Math.hypot(...after)).toBeCloseTo(1)
  })
})

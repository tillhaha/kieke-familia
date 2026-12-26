import { describe, expect, it } from "vitest"
import { GLYPH_H, LETTERS, STEP, follow, nameLetters, strokesOf, widthOf, type Point } from "@/lib/kidsTrace"

const ALL = [...LETTERS, ..."0123456789"]
const gap = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])

describe("strokes", () => {
  it("every letter and digit has evenly spaced strokes inside its box", () => {
    for (const c of ALL) {
      const strokes = strokesOf(c)
      expect(strokes.length, c).toBeGreaterThan(0)
      for (const s of strokes) {
        for (let i = 1; i < s.length; i++) expect(gap(s[i - 1], s[i]), c).toBeLessThanOrEqual(STEP + 0.01)
        for (const [x, y] of s) {
          expect(x >= 0 && x <= 100, `${c} x ${x}`).toBe(true)
          expect(y >= -1 && y <= GLYPH_H + 1, `${c} y ${y}`).toBe(true)
        }
      }
    }
  })

  it("puts characters side by side", () => {
    const [one, two] = strokesOf("12")
    expect(two[0][0] - one[0][0]).toBeGreaterThan(80)
    expect(two.every(([x]) => x <= widthOf("12"))).toBe(true)
  })
})

describe("follow", () => {
  /** A finger along the stroke, `off` units beside it, reported every `every` points */
  const trace = (c: string, every: number, off = 0) =>
    strokesOf(c).every((s) => {
      const path = s.filter((_, i) => i % every === 0 || i === s.length - 1).map(([x, y]): Point => [x + off, y - off / 2])
      let done = follow(s, 0, path[0], path[0])
      path.forEach((p, i) => { done = follow(s, done, path[Math.max(0, i - 1)], p) })
      return done === s.length - 1
    })

  it("a finger on the line finishes every character, slowly, fast and a bit beside it", () => {
    for (const c of ALL) {
      expect(trace(c, 1), c).toBe(true)
      expect(trace(c, 6), `${c} fast`).toBe(true)
      expect(trace(c, 2, 6), `${c} beside`).toBe(true)
    }
  })

  it("waits where the finger left the line and takes no shortcuts", () => {
    const [line] = strokesOf("I")
    const half = follow(line, 0, [50, 5], [50, 70])
    expect(Math.abs(line[half][1] - 70)).toBeLessThanOrEqual(STEP)
    expect(follow(line, half, [95, 70], [95, 135])).toBe(half) // beside the line
    expect(follow(line, 0, [50, 120], [50, 135])).toBe(0) // starting at the end
    expect(follow(line, half, [50, 60], [50, 20])).toBe(half) // never back
    // An O starts where it ends: touching the start isn't finishing it
    const [round] = strokesOf("O")
    expect(follow(round, 0, round[0], round[0])).toBeLessThan(5)
  })
})

describe("nameLetters", () => {
  it("keeps what can be traced", () => {
    expect(nameLetters("Emilia")).toBe("EMILIA")
    expect(nameLetters(" Zoë Marie")).toBe("ZOE")
    expect(nameLetters("Jörg-Weiß")).toBe("JORGWEISS")
    expect(nameLetters("李")).toBe("")
  })
})

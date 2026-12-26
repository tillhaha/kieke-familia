// src/lib/kidsTrace.ts
// Tracing digits and capital letters: the strokes in the order and direction they are written,
// and how far along a stroke a finger has got. Pure, so it can be tested without a browser.

export type Point = [x: number, y: number]
/** A stroke as points STEP units apart */
export type Stroke = Point[]

/** Every character is drawn in a box of this size */
export const GLYPH_W = 100
export const GLYPH_H = 140
/** Distance from one character to the next in "12" */
const ADVANCE = 112

/** One path per stroke; only absolute M, L and C */
const GLYPHS: Record<string, string[]> = {
  "0": ["M50 4C-5 4-5 136 50 136C105 136 105 4 50 4"],
  "1": ["M18 48L60 5L60 135"],
  "2": ["M15 40C15-10 90-10 88 38C86 75 40 100 12 135L90 135"],
  "3": ["M15 24C28-8 85-6 84 32C83 60 55 66 44 66C72 66 92 76 90 102C87 142 28 146 10 112"],
  "4": ["M55 5L12 92L94 92", "M66 52L66 135"],
  "5": ["M26 6L21 64C42 46 90 48 90 92C90 142 32 146 12 118", "M26 6L84 6"],
  "6": ["M76 5C40 25 12 60 12 95C12 150 90 150 90 95C90 50 24 52 13 90"],
  "7": ["M12 6L88 6L36 135", "M34 70L82 70"],
  "8": ["M82 30C70-8 18-6 18 34C18 72 88 66 88 104C86 146 14 146 14 104C14 68 80 70 82 30"],
  "9": ["M86 40C82-8 14-8 14 42C14 86 84 86 86 40C86 82 70 116 40 135"],
  A: ["M50 5L10 135", "M50 5L90 135", "M26 88L74 88"],
  B: ["M18 5L18 135", "M18 5C94 2 94 66 18 66C106 66 106 138 18 135"],
  C: ["M88 28C65-12 12 0 12 70C12 140 65 152 88 112"],
  D: ["M18 5L18 135", "M18 5C116 5 116 135 18 135"],
  E: ["M18 5L18 135", "M18 5L84 5", "M18 68L74 68", "M18 135L84 135"],
  F: ["M20 5L20 135", "M20 5L86 5", "M20 68L72 68"],
  G: ["M88 28C65-12 12 0 12 70C12 146 88 150 88 78L56 78"],
  H: ["M15 5L15 135", "M85 5L85 135", "M15 68L85 68"],
  I: ["M50 5L50 135"],
  J: ["M68 5L68 95C68 146 18 146 18 106"],
  K: ["M18 5L18 135", "M84 5L18 80", "M44 52L88 135"],
  L: ["M20 5L20 135L86 135"],
  M: ["M12 135L12 5L50 80L88 5L88 135"],
  N: ["M15 135L15 5L85 135L85 5"],
  O: ["M50 4C-5 4-5 136 50 136C105 136 105 4 50 4"],
  P: ["M18 5L18 135", "M18 5C100 0 100 76 18 74"],
  Q: ["M50 4C-5 4-5 136 50 136C105 136 105 4 50 4", "M60 98L92 138"],
  R: ["M18 5L18 135", "M18 5C100 0 100 76 18 74", "M46 74L88 135"],
  S: ["M84 28C70-8 16-4 16 34C16 72 88 62 88 102C88 146 22 146 12 110"],
  T: ["M50 5L50 135", "M10 5L90 5"],
  U: ["M14 5L14 85C14 152 86 152 86 85L86 5"],
  V: ["M10 5L50 135L90 5"],
  W: ["M4 5L27 135L50 45L73 135L96 5"],
  X: ["M12 5L88 135", "M88 5L12 135"],
  Y: ["M12 5L50 68", "M88 5L50 68L50 135"],
  Z: ["M14 5L86 5L14 135L86 135"],
}
export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

/** Distance between two points of a stroke */
export const STEP = 2
/** The finger may be this far off the line … */
const REACH = 17
/** … and only gets on to what lies this far ahead (no shortcuts from start to end of an O) */
const AHEAD = 24 / STEP
/** This close to the end counts as arrived */
const ARRIVED = 9

const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
const between = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

function strokeOf(d: string, dx: number): Stroke {
  const fine: Point[] = []
  for (const [, command, args] of d.matchAll(/([MLC])([^MLC]*)/g)) {
    const n = (args.match(/-?[\d.]+/g) ?? []).map(Number)
    const to = (i: number): Point => [n[i] + dx, n[i + 1]]
    if (command !== "C") {
      fine.push(to(0))
      continue
    }
    const p0 = fine[fine.length - 1]
    for (let k = 1; k <= 100; k++) {
      const t = k / 100
      const a = between(p0, to(0), t)
      const b = between(to(0), to(2), t)
      const c = between(to(2), to(4), t)
      fine.push(between(between(a, b, t), between(b, c, t), t))
    }
  }
  // Same distance everywhere, so progress runs evenly along lines and curves
  const points: Stroke = [fine[0]]
  let missing = STEP
  for (let i = 1; i < fine.length; i++) {
    let from = fine[i - 1]
    let left = distance(from, fine[i])
    while (left >= missing) {
      from = between(from, fine[i], missing / left)
      points.push(from)
      left = distance(from, fine[i])
      missing = STEP
    }
    missing -= left
  }
  points.push(fine[fine.length - 1])
  return points
}

/** All strokes of "3", "A" or "12", in writing order */
export function strokesOf(text: string): Stroke[] {
  return [...text].flatMap((c, i) => (GLYPHS[c] ?? []).map((d) => strokeOf(d, i * ADVANCE)))
}

export const widthOf = (text: string) => GLYPH_W + (text.length - 1) * ADVANCE

/** The finger moved: how far along the stroke (index of its points) it has got now, never back */
export function follow(stroke: Stroke, done: number, from: Point, to: Point): number {
  const last = stroke.length - 1
  const steps = Math.max(1, Math.ceil(distance(from, to) / 3))
  for (let s = 1; s <= steps; s++) {
    const finger = between(from, to, s / steps)
    let best = done
    let off = distance(stroke[done], finger)
    for (let i = done + 1; i <= Math.min(done + AHEAD, last); i++) {
      const d = distance(stroke[i], finger)
      if (d <= off) [best, off] = [i, d]
    }
    if (off <= REACH) done = best
    if (last - done <= AHEAD && distance(stroke[last], finger) <= ARRIVED) return last
  }
  return done
}

/** A child's name in the letters that can be traced: "Zoë" → "ZOE" */
export function nameLetters(name: string): string {
  return [...name.trim().split(/\s+/)[0].replace(/ß/g, "ss").normalize("NFD").toUpperCase()].filter((c) => LETTERS.includes(c)).join("")
}

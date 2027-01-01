// src/app/kids/paintShapes.ts
// Building blocks of the colouring sheets (paintSheets.ts, paintSheetsBig.ts), 800×640 units.

export type Point = [x: number, y: number]
/** `details` are lines without an area of their own; `small` = small digit */
export type Area = { key: string; d: string; details?: string; number?: [colour: number, x: number, y: number, small?: boolean] }
export type Eyes = [x1: number, x2: number, y: number, size?: number]
/** `fine` = thinner lines, for sheets with many small areas */
export type Sheet = { label: string; areas: Area[]; eyes: Eyes[]; nose?: string; fine?: boolean }

export const SKY = "M0 0h800v640H0z"
export const ell = (x: number, y: number, rx: number, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`
export const pair = (x: number, y: number, rx: number, ry = rx) => ell(x, y, rx, ry) + ell(800 - x, y, rx, ry)
export const round = (n: number) => Math.round(n * 10) / 10
export const spot = (x: number, y: number, r: number, turn: number) => `${round(x + r * Math.sin(turn))} ${round(y - r * Math.cos(turn))}`
export const star = (x: number, y: number, r: number) =>
  `M${Array.from({ length: 10 }, (_, i) => spot(x, y, i % 2 ? r * 0.48 : r, (i * Math.PI) / 5)).join("L")}z`
export const flower = (x: number, y: number, r: number) => {
  const p = Array.from({ length: 6 }, (_, i) => spot(x, y, r * 0.62, (i * Math.PI) / 3))
  return `M${p[5]}${p.map((q) => `A${round(r * 0.34)} ${round(r * 0.34)} 0 0 1 ${q}`).join("")}z`
}
export const heart = (x: number, y: number, s: number) =>
  `M${x} ${y + 9 * s}C${x - 8 * s} ${y + 3 * s} ${x - 9 * s} ${y - s} ${x - 8 * s} ${y - 4 * s}C${x - 7 * s} ${y - 8 * s} ${x - 2 * s} ${y - 8 * s} ${x} ${y - 4 * s}C${x + 2 * s} ${y - 8 * s} ${x + 7 * s} ${y - 8 * s} ${x + 8 * s} ${y - 4 * s}C${x + 9 * s} ${y - s} ${x + 8 * s} ${y + 3 * s} ${x} ${y + 9 * s}z`
/** A petal, feather or leaf that grows from x/y in direction `turn` (0 = up), from r0 to r1, `w` = half its width */
export const petal = (cx: number, cy: number, turn: number, r0: number, r1: number, w: number) => {
  const [s, c] = [Math.sin(turn), -Math.cos(turn)]
  const p = (r: number, o: number) => `${round(cx + s * r - c * o)} ${round(cy + c * r + s * o)}`
  const m = r0 + (r1 - r0) * 0.72
  return `M${p(r0, 0)}C${p(r0 + (r1 - r0) * 0.3, w * 0.5)} ${p(m - (r1 - r0) * 0.12, w)} ${p(m, w)}C${p(m + (r1 - r0) * 0.2, w)} ${p(r1, w * 0.55)} ${p(r1, 0)}C${p(r1, -w * 0.55)} ${p(m + (r1 - r0) * 0.2, -w)} ${p(m, -w)}C${p(m - (r1 - r0) * 0.12, -w)} ${p(r0 + (r1 - r0) * 0.3, -w * 0.5)} ${p(r0, 0)}Z`
}
/** The point at distance r from x/y in direction `turn` */
export const on = (cx: number, cy: number, turn: number, r: number): [number, number] => [round(cx + Math.sin(turn) * r), round(cy - Math.cos(turn) * r)]
/** n directions from -reach to reach */
export const fan = (n: number, reach: number) => Array.from({ length: n }, (_, i) => -reach + (2 * reach * i) / (n - 1))
export const leaf = (x: number, y: number, turn: number, length: number, w: number) => petal(x, y, turn, 0, length, w)
/** A row of scales from x1 to x2, hanging down by h */
export const scales = (x1: number, x2: number, y: number, h: number, n: number, top: number) => {
  const w = (x2 - x1) / n
  return `M${x1} ${y}L${x1 + 6} ${top}H${x2 - 6}L${x2} ${y}${Array.from({ length: n }, (_, i) => `A${w / 2} ${h} 0 0 1 ${round(x2 - w * (i + 1))} ${y}`).join("")}Z`
}

type Command = { c: string; p: number[] }
const SIZE: Record<string, number> = { M: 2, L: 2, T: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, A: 7, Z: 0 }

/** The commands of a path, all absolute; H and V become L */
export function commands(d: string): Command[] {
  const out: Command[] = []
  let at: Point = [0, 0]
  let start: Point = at
  for (const [, letter, rest] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const c = letter.toUpperCase()
    const numbers = (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number)
    for (let i = 0; i < Math.max(numbers.length, 1); i += SIZE[c] || 1) {
      const p = numbers.slice(i, i + SIZE[c])
      const [x, y] = letter === c ? [0, 0] : at
      if (c === "Z") at = start
      else if (c === "H") at = [p[0] + x, at[1]]
      else if (c === "V") at = [at[0], p[0] + y]
      else {
        for (let k = c === "A" ? 5 : 0; k < p.length; k += 2) {
          p[k] += x
          p[k + 1] += y
        }
        at = [p[p.length - 2], p[p.length - 1]]
      }
      if (c === "M") start = at
      out.push(c === "H" || c === "V" ? { c: "L", p: [...at] } : { c, p })
    }
  }
  return out
}

/** The path and its mirror image, as one area */
export const both = (d: string) => d + commands(d).map(({ c, p }) => {
  const q = c === "A" ? [p[0], p[1], -p[2], p[3], 1 - p[4], 800 - p[5], p[6]] : p.map((v, i) => (i % 2 ? v : 800 - v))
  return c + q.map(round).join(" ")
}).join("")

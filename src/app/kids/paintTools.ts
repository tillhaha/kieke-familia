// src/app/kids/paintTools.ts
// What the painting game paints with: colours in several shades, brushes, patterns to fill with
// and stamps. Each variant has a spoken clip: brush-<key>, pattern-<key>, stamp-<key>.

import type { Point } from "./paintShapes"

/** `shades[base]` is the colour itself, the one painting by numbers asks for */
export type Colour = { name: string; clip: string; shades: string[]; base: number }
export const COLOURS: Colour[] = [
  { name: "Rot", clip: "colour-red", shades: ["#f9a8a8", "#e23b4e", "#b3202f", "#7c1526"], base: 1 },
  { name: "Orange", clip: "colour-orange", shades: ["#ffcf9e", "#f58e3c", "#e0651a", "#a8450f"], base: 1 },
  { name: "Gelb", clip: "colour-yellow", shades: ["#fff3b0", "#ffd23f", "#f2b100", "#c48a00"], base: 1 },
  { name: "Grün", clip: "colour-green", shades: ["#b6e3a1", "#7cc957", "#3aa978", "#1f6b4a"], base: 2 },
  { name: "Blau", clip: "colour-blue", shades: ["#bfe6f7", "#6cc4ea", "#3b8fd6", "#1f4f9c"], base: 2 },
  { name: "Lila", clip: "colour-violet", shades: ["#dccbf7", "#b48be0", "#8a4fc0", "#54267a"], base: 2 },
  { name: "Rosa", clip: "colour-pink", shades: ["#fbd3e0", "#f58fb4", "#e6479a", "#b02a6b"], base: 1 },
  // Skin and hair
  { name: "Braun", clip: "colour-brown", shades: ["#ffdfc4", "#dfa878", "#94603a", "#5a3620"], base: 2 },
  { name: "Schwarz", clip: "colour-black", shades: ["#ffffff", "#c9ccd6", "#7d8292", "#2b2433"], base: 3 },
]
export const baseShades = () => COLOURS.map((c) => c.base)

/** The colour mixed with another one, t = how much of that */
function mix(hex: string, other: string, t: number) {
  const part = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16)
  return `#${[1, 3, 5].map((i) => Math.round(part(hex, i) * (1 - t) + part(other, i) * t).toString(16).padStart(2, "0")).join("")}`
}
/** What a pattern lies on: lighter, or darker for colours that are almost white */
function ground(hex: string) {
  const light = [1, 3, 5].every((i) => parseInt(hex.slice(i, i + 2), 16) > 190)
  return light ? mix(hex, "#54267a", 0.22) : mix(hex, "#ffffff", 0.58)
}

// ── Stamps, drawn in 24×24 ──
export const STAMPS = [
  { key: "heart", label: "Herz", d: "M12 21C4 15 3 11 4 8c1-4 6-4 8 0 2-4 7-4 8 0 1 3 0 7-8 13z" },
  { key: "star", label: "Stern", d: "M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z" },
  { key: "flower", label: "Blume", d: "M12 8.500a3.800 3.800 0 1 1 3.300 2 3.800 3.800 0 1 1-1.300 5 3.800 3.800 0 1 1-4 0 3.800 3.800 0 1 1-1.300-5A3.800 3.800 0 1 1 12 8.500z" },
  { key: "butterfly", label: "Schmetterling", d: "M12 11C10 5 4 3 3 6s2 7 8 7c-5 0-6 4-4 6s5-1 5-5c0 4 3 7 5 5s1-6-4-6c6 0 9-4 8-7s-7-1-9 5z" },
  { key: "paw", label: "Pfote", d: "M12 12c4 0 6 3 6 6s-3 3-6 2.500S6 21 6 18s2-6 6-6zM5 9a2.200 3 0 1 0 .1 0zM19 9a2.200 3 0 1 0 .1 0zM9.300 4a2.200 3 0 1 0 .1 0zM14.700 4a2.200 3 0 1 0 .1 0z" },
  { key: "crown", label: "Krone", d: "M4 19L2.500 7l5 4L12 4l4.500 7 5-4L20 19z" },
] as const
export type Stamp = (typeof STAMPS)[number]
const stampPath = (key: Stamp["key"]) => STAMPS.find((s) => s.key === key)!.d

/** A stamp with its middle at x/y */
export function drawStamp(g: CanvasRenderingContext2D, d: string, x: number, y: number, scale: number, colour: string) {
  g.save()
  g.translate(x - 12 * scale, y - 12 * scale)
  g.scale(scale, scale)
  g.fillStyle = colour
  g.fill(new Path2D(d))
  g.restore()
}

// ── Tiles: small squares that repeat, sharp on the retina display ──
const SHARP = 2
const tiles = new Map<string, HTMLCanvasElement>()
function tiled(g: CanvasRenderingContext2D, key: string, side: number, draw: (t: CanvasRenderingContext2D) => void) {
  let tile = tiles.get(key)
  if (!tile) {
    tile = document.createElement("canvas")
    tile.width = tile.height = side * SHARP
    const t = tile.getContext("2d")!
    t.scale(SHARP, SHARP)
    draw(t)
    tiles.set(key, tile)
  }
  const pattern = g.createPattern(tile, "repeat")!
  pattern.setTransform(new DOMMatrix().scale(1 / SHARP))
  return pattern
}
const dot = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  g.beginPath()
  g.arc(x, y, r, 0, Math.PI * 2)
  g.fill()
}

// ── Patterns to fill with ──
export const PATTERNS = [
  { key: "plain", label: "Einfarbig" }, { key: "dots", label: "Punkte" }, { key: "stripes", label: "Streifen" },
  { key: "hearts", label: "Herzchen" }, { key: "stars", label: "Sternchen" }, { key: "fade", label: "Verlauf" },
] as const
export type Pattern = (typeof PATTERNS)[number]["key"]
export type Fill = { colour: string; pattern: Pattern }

const SIDE = 40
/** What to fill an area with; `height` = from where to where it reaches (for the fade) */
export function fillStyle(g: CanvasRenderingContext2D, { colour, pattern }: Fill, height: () => [top: number, bottom: number]) {
  if (pattern === "plain") return colour
  if (pattern === "fade") {
    const [top, bottom] = height()
    const fade = g.createLinearGradient(0, top, 0, bottom)
    fade.addColorStop(0, colour)
    fade.addColorStop(1, mix(ground(colour), "#ffffff", 0.35))
    return fade
  }
  return tiled(g, `${pattern}${colour}`, SIDE, (t) => {
    t.fillStyle = ground(colour)
    t.fillRect(0, 0, SIDE, SIDE)
    t.fillStyle = t.strokeStyle = colour
    if (pattern === "stripes") {
      t.lineWidth = 11
      for (const x of [-SIDE, 0, SIDE]) {
        t.beginPath()
        t.moveTo(x - 10, SIDE + 10)
        t.lineTo(x + SIDE + 10, -10)
        t.stroke()
      }
      return
    }
    for (const [x, y] of [[SIDE / 4, SIDE / 4], [(SIDE * 3) / 4, (SIDE * 3) / 4]]) {
      if (pattern === "dots") dot(t, x, y, 7)
      else drawStamp(t, stampPath(pattern === "hearts" ? "heart" : "star"), x, y, 0.84, colour)
    }
  })
}

// ── Brushes ──
export const BRUSHES = [
  { key: "plain", label: "Pinsel" }, { key: "crayon", label: "Buntstift" }, { key: "glitter", label: "Glitzer" },
  { key: "rainbow", label: "Regenbogen" }, { key: "spray", label: "Sprühdose" },
] as const
export type Brush = (typeof BRUSHES)[number]["key"]
const RAINBOW = ["#e23b4e", "#f58e3c", "#ffd23f", "#3aa978", "#3b8fd6", "#8a4fc0"]

/** How far paint may land from the finger */
export const reach = (width: number) => width + 4

/** Strokes of these brushes are a picture under the line, so going over it again changes nothing */
function texture(g: CanvasRenderingContext2D, brush: "crayon" | "glitter", colour: string) {
  const side = 96
  return tiled(g, `${brush}${colour}`, side, (t) => {
    const any = () => Math.random() * side
    if (brush === "crayon") {
      t.fillStyle = colour
      for (let i = 0; i < 7600; i++) t.fillRect(Math.round(any() * 2) / 2, Math.round(any() * 2) / 2, 1, 1)
      return
    }
    t.fillStyle = mix(colour, "#ffffff", 0.3)
    t.fillRect(0, 0, side, side)
    for (let i = 0; i < 150; i++) {
      t.fillStyle = [colour, mix(colour, "#2b1a3d", 0.18), "#ffe48a"][i % 3]
      dot(t, any(), any(), 0.8 + Math.random() * 1.2)
    }
    t.fillStyle = "#fff"
    for (let i = 0; i < 34; i++) {
      // Four-pointed sparks, kept away from the edge so that none is cut
      const r = 3 + Math.random() * 4
      const [x, y] = [r + Math.random() * (side - 2 * r), r + Math.random() * (side - 2 * r)]
      t.beginPath()
      for (let k = 0; k < 8; k++) {
        const q = k % 2 ? r * 0.28 : r
        t.lineTo(x + Math.sin((k * Math.PI) / 4) * q, y - Math.cos((k * Math.PI) / 4) * q)
      }
      t.fill()
    }
  })
}

/** Where the rainbow lies across the line, before and after this piece of it */
export type Across = [before: Point, after: Point]
/** The direction across a movement; follows slowly, so that the stripes don't jump */
export function across(from: Point, to: Point, before?: Point): Across {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
  const length = Math.hypot(dx, dy) || 1
  const now: Point = [-dy / length, dx / length]
  if (!before) return [now, now]
  const follow = Math.min(length / 22, 1)
  const [x, y] = [before[0] + (now[0] - before[0]) * follow, before[1] + (now[1] - before[1]) * follow]
  const size = Math.hypot(x, y)
  return [before, size < 0.05 ? now : [x / size, y / size]]
}

/** One piece of a stroke. Without `sides` the rainbow is a round spot (a tap). */
export function drawStroke(g: CanvasRenderingContext2D, brush: Brush, from: Point, to: Point, width: number, colour: string, sides?: Across) {
  g.lineCap = "round"
  if (brush === "spray") {
    g.fillStyle = colour
    const steps = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 4) || 1
    for (let i = 0; i < steps * (4 + width / 3); i++) {
      const [t, turn, r] = [Math.random(), Math.random() * Math.PI * 2, width * 0.85 * Math.random() ** 0.8]
      dot(g, from[0] + (to[0] - from[0]) * t + Math.cos(turn) * r, from[1] + (to[1] - from[1]) * t + Math.sin(turn) * r, 1.1)
    }
    return
  }
  if (brush === "rainbow") {
    RAINBOW.forEach((c, i) => {
      g.strokeStyle = g.fillStyle = c
      if (!sides) return dot(g, ...to, (width / 2) * (1 - i / RAINBOW.length))
      const away = ((i + 0.5) / RAINBOW.length - 0.5) * width
      g.lineWidth = width / RAINBOW.length + 1
      g.beginPath()
      g.moveTo(from[0] + sides[0][0] * away, from[1] + sides[0][1] * away)
      g.lineTo(to[0] + sides[1][0] * away, to[1] + sides[1][1] * away)
      g.stroke()
    })
    return
  }
  g.strokeStyle = brush === "plain" ? colour : texture(g, brush, colour)
  g.lineWidth = width
  g.beginPath()
  g.moveTo(...from)
  g.lineTo(to[0], to[1] + 0.01)
  g.stroke()
}

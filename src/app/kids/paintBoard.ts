// src/app/kids/paintBoard.ts
// The paper of the painting game: what its canvases show and where its areas are. Two kinds,
// our own sheets (paths, paintShapes.ts) and wish pictures (image files, areas found by kidsAreas.ts).

import { findAreas, hollow, insideFrame } from "@/lib/kidsAreas"
import type { Point, Sheet } from "./paintShapes"
import { fillStyle, type Fill } from "./paintTools"
import { INK } from "./ui"

export const W = 860
export const H = 688
/** Sharp lines on the iPad's retina display */
export const RES = 2
/** The sheets are drawn in 800×640 units */
export const UNIT = W / 800

export type Fills = Record<string, Fill>
/** Points are in stage pixels, areas are named by a key */
export type Board = {
  label: string
  areaAt: (p: Point) => string | undefined
  drawFills: (canvas: HTMLCanvasElement, fills: Fills) => void
  drawOutlines: (canvas: HTMLCanvasElement) => void
  /** What is visible of an area, as a mask */
  drawMask: (mask: HTMLCanvasElement, key: string) => void
}

/** Clears the canvas; from then on in the units of the sheets */
function sheetContext(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d")!
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.globalCompositeOperation = "source-over"
  g.clearRect(0, 0, canvas.width, canvas.height)
  g.scale(RES * UNIT, RES * UNIT)
  return g
}

// ── Our own sheets ──

/** From where to where a shape reaches */
function heightOf(d: string): [top: number, bottom: number] {
  const svg = document.body.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "svg"))
  const path = svg.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path"))
  path.setAttribute("d", d)
  const { y, height } = path.getBBox()
  svg.remove()
  return [y, y + height]
}

function outlines(canvas: HTMLCanvasElement, sheet: Sheet) {
  const g = sheetContext(canvas)
  g.lineWidth = sheet.fine ? 5.5 : 7
  g.lineJoin = g.lineCap = "round"
  g.strokeStyle = INK
  sheet.areas.forEach((area, i) => {
    const path = new Path2D(area.d)
    // An area in front hides the lines behind it
    g.globalCompositeOperation = "destination-out"
    g.fill(path)
    g.globalCompositeOperation = "source-over"
    if (i) g.stroke(path)
    if (area.details) g.stroke(new Path2D(area.details))
  })
  for (const [x1, x2, y, size = 1] of sheet.eyes) {
    for (const x of [x1, x2]) {
      g.fillStyle = INK
      g.beginPath()
      g.ellipse(x, y, 15 * size, 18 * size, 0, 0, Math.PI * 2)
      g.fill()
      g.fillStyle = "#fff"
      g.beginPath()
      g.arc(x - 5 * size, y - 7 * size, 6 * size, 0, Math.PI * 2)
      g.fill()
    }
  }
  if (sheet.nose) {
    g.fillStyle = INK
    g.fill(new Path2D(sheet.nose))
  }
}

export const sheetBoard = (sheet: Sheet): Board => ({
  label: sheet.label,
  areaAt: ([x, y]) => {
    const g = document.createElement("canvas").getContext("2d")!
    return sheet.areas.findLast((a) => g.isPointInPath(new Path2D(a.d), x / UNIT, y / UNIT))?.key
  },
  drawFills: (canvas, fills) => {
    shown.delete(canvas)
    const g = sheetContext(canvas)
    for (const { key, d } of sheet.areas) {
      g.fillStyle = fills[key] ? fillStyle(g, fills[key], () => heightOf(d)) : "#fff"
      g.fill(new Path2D(d))
    }
  },
  drawOutlines: (canvas) => outlines(canvas, sheet),
  // The shape of the area without the ones in front of it
  drawMask: (mask, key) => {
    const g = sheetContext(mask)
    const index = sheet.areas.findIndex((a) => a.key === key)
    g.fillStyle = "#000"
    g.fill(new Path2D(sheet.areas[index].d))
    g.globalCompositeOperation = "destination-out"
    for (const front of sheet.areas.slice(index + 1)) g.fill(new Path2D(front.d))
  },
})

// ── Wish pictures ──

/** Which wish picture (by its lines) a canvas shows, and with which fills */
const shown = new WeakMap<HTMLCanvasElement, { lines: HTMLCanvasElement; fills: Fills }>()
const INK_RGB = [1, 3, 5].map((i) => parseInt(INK.slice(i, i + 2), 16))
/** Brighter than this is paper, darker than that is a full line */
const PAPER = 225
const BLACK = 80

/** Loads a black-and-white picture and finds its areas; fails when the picture can't be loaded */
export async function wishBoard(src: string, label: string): Promise<Board> {
  const img = new Image()
  img.src = src
  await img.decode()

  // Drawings often come with a frame; without it there is more to paint
  const look = document.createElement("canvas")
  const shrink = 400 / img.naturalWidth
  look.width = 400
  look.height = Math.round(img.naturalHeight * shrink)
  const l = look.getContext("2d")!
  l.drawImage(img, 0, 0, look.width, look.height)
  const seen = l.getImageData(0, 0, look.width, look.height).data
  const inside = insideFrame(Array.from({ length: seen.length / 4 }, (_, i) => seen[i * 4 + 1]), look.width, look.height)
  const [sx, sy, sw, sh] = [inside.left, inside.top, inside.right - inside.left, inside.bottom - inside.top].map((v) => v / shrink)

  // The lines on their own. A picture of almost the right shape fills the paper, others get a margin
  const lines = document.createElement("canvas")
  lines.width = W * RES
  lines.height = H * RES
  const g = lines.getContext("2d", { willReadFrequently: true })!
  g.fillStyle = "#fff"
  g.fillRect(0, 0, lines.width, lines.height)
  const [across, down] = [lines.width / sw, lines.height / sh]
  const [whole, full] = [Math.min(across, down), Math.max(across, down)]
  const scale = full / whole < 1.15 ? full : whole
  const [w, h] = [sw * scale, sh * scale]
  g.drawImage(img, sx, sy, sw, sh, (lines.width - w) / 2, (lines.height - h) / 2, w, h)
  const pixels = g.getImageData(0, 0, lines.width, lines.height)
  const light = new Float32Array(W * H)
  for (let i = 0, p = 0; p < pixels.data.length; i++, p += 4) {
    const { data } = pixels
    const bright = data[p] * 0.3 + data[p + 1] * 0.59 + data[p + 2] * 0.11
    light[((i / lines.width) >> 1) * W + ((i % lines.width) >> 1)] += bright / (RES * RES)
    data.set(INK_RGB, p)
    data[p + 3] = Math.min(Math.max((PAPER - bright) / (PAPER - BLACK), 0), 1) * 255
  }
  g.putImageData(pixels, 0, 0)

  const open = hollow(light, W, H)
  const { labels, boxes } = findAreas(open, W, H)

  const small = document.createElement("canvas")
  small.width = W
  small.height = H
  const s = small.getContext("2d")!
  /** A mask in stage pixels, drawn onto a canvas that is RES times as large */
  const cut = (to: CanvasRenderingContext2D, left: number, top: number, width: number, height: number, alpha: (i: number) => number) => {
    const part = s.createImageData(width, height)
    for (let y = 0, p = 3; y < height; y++) for (let x = 0; x < width; x++, p += 4) part.data[p] = alpha((top + y) * W + left + x)
    s.clearRect(0, 0, W, H)
    s.putImageData(part, left, top)
    to.setTransform(RES, 0, 0, RES, 0, 0)
    to.drawImage(small, 0, 0)
  }
  const cutArea = (to: CanvasRenderingContext2D, area: number) => {
    const { left, top, right, bottom } = boxes[area]
    cut(to, left, top, right - left, bottom - top, (i) => (labels[i] === area ? 255 : 0))
  }
  g.globalCompositeOperation = "destination-out"
  cut(g, 0, 0, W, H, (i) => open[i] - light[i])

  return {
    label,
    areaAt: ([x, y]) => String(labels[Math.min(Math.max(Math.floor(y), 0), H - 1) * W + Math.min(Math.max(Math.floor(x), 0), W - 1)]),
    // Only what has changed: with many areas a whole picture takes too long on a tablet
    drawFills: (canvas, fills) => {
      const last = shown.get(canvas)
      const before = last?.lines === lines ? last.fills : {}
      let f = canvas.getContext("2d")!
      if (last?.lines !== lines) {
        f = sheetContext(canvas)
        f.fillStyle = "#fff"
        f.fillRect(0, 0, W, H)
      }
      shown.set(canvas, { lines, fills })
      for (const key of new Set([...Object.keys(before), ...Object.keys(fills)])) {
        if (before[key] === fills[key]) continue
        const { left, top, right, bottom } = boxes[Number(key)]
        // Cuts the area out of the paper and puts the colour behind the hole
        f.globalCompositeOperation = "destination-out"
        cutArea(f, Number(key))
        f.globalCompositeOperation = "destination-over"
        f.setTransform(RES * UNIT, 0, 0, RES * UNIT, 0, 0)
        f.fillStyle = fills[key] ? fillStyle(f, fills[key], () => [top / UNIT, bottom / UNIT]) : "#fff"
        f.fillRect((left - 1) / UNIT, (top - 1) / UNIT, (right - left + 2) / UNIT, (bottom - top + 2) / UNIT)
      }
      f.globalCompositeOperation = "source-over"
    },
    drawOutlines: (canvas) => {
      const o = sheetContext(canvas)
      o.setTransform(1, 0, 0, 1, 0, 0)
      o.drawImage(lines, 0, 0)
    },
    drawMask: (mask, key) => cutArea(sheetContext(mask), Number(key)),
  }
}

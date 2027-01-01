// src/app/kids/PaintGame.tsx
// Painting on colouring sheets (paintSheets.ts, one per level), some of them by numbers: brush,
// fill, stamps and eraser in three sizes, and mirror. A tap on a tool or colour takes it and opens a
// fan with its variants (paintTools.ts, PaintFan.tsx), which closes when the child goes on painting.
// Three stacked canvases (fills, strokes, outlines) are merged into one PNG, which is saved by
// itself while the child paints ("Meine Bilder").
"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react"
import { Fan, FanItem, Swatch } from "./PaintFan"
import { SHEETS } from "./paintSheets"
import type { Area, Point, Sheet } from "./paintShapes"
import {
  BRUSHES, COLOURS, PATTERNS, STAMPS, across, baseShades, drawStamp, drawStroke, fillStyle, reach,
  type Brush, type Fill, type Pattern, type Stamp,
} from "./paintTools"
import { SheetPicker } from "./SheetPicker"
import { isNew, starClip, useHelp } from "./help"
import { explain, fanfare, note, preload, say } from "./sound"
import styles from "./kids.module.css"
import { HomeButton, Icon, INK, SpeakButton, Stage, at, useRun, pointIn, type GameProps } from "./ui"

const W = 860
const H = 688
/** Sharp lines on the iPad's retina display */
const RES = 2
/** The sheets are drawn in 800×640 units */
const UNIT = W / 800
const SAVE_AFTER_MS = 2500

type Tool = "brush" | "fill" | "stamp" | "eraser"
type Fills = Record<string, Fill>

const TOOLS: { key: Tool; label: string; icon?: ReactNode }[] = [
  { key: "brush", label: "Pinsel", icon: <path d="M20 3l-9 10 3 3 7-10zM10 14c-4 0-3 5-7 6 5 2 10 1 10-3z" fill="currentColor" /> },
  { key: "fill", label: "Füllen", icon: <><path d="M4 12l8-8 8 8-8 8z" fill="currentColor" /><path d="M21 16c2 3 1 5 0 5s-2-2 0-5M8 2l5 5" /></> },
  { key: "stamp", label: "Stempel" },
  { key: "eraser", label: "Radierer", icon: <><path d="M14 4l6 6-9 9H7l-4-4z" /><path d="M8.500 9.500L14 4l6 6-5.500 5.500z" fill="currentColor" /><path d="M11 20h10" /></> },
]
/** Width of a line, of the eraser and scale of a stamp; `dot` = how the button shows it */
const SIZES = [
  { label: "Dünn", clip: "size-thin", dot: 14, brush: 10, eraser: 24, stamp: 2 },
  { label: "Mittel", clip: "size-medium", dot: 28, brush: 24, eraser: 46, stamp: 3.5 },
  { label: "Dick", clip: "size-thick", dot: 46, brush: 48, eraser: 84, stamp: 6.5 },
]
/** Half the side of the square that counts as "under the finger" */
const TIP = 10
const CLIPS = [
  ...COLOURS.map((c) => c.clip), ...SIZES.map((s) => s.clip), ...TOOLS.map((t) => `tool-${t.key}`),
  ...BRUSHES.map((b) => `brush-${b.key}`), ...PATTERNS.map((p) => `pattern-${p.key}`), ...STAMPS.map((s) => `stamp-${s.key}`),
  "pick-brush", "pick-fill", "pick-stamp", "tool-mirror", "paint-pick", "paint-small", "paint-large", "paint-match", "paint-done",
]

function sheetContext(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d")!
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.clearRect(0, 0, canvas.width, canvas.height)
  g.scale(RES * UNIT, RES * UNIT)
  return g
}

/** From where to where a shape reaches */
function heightOf(d: string): [top: number, bottom: number] {
  const svg = document.body.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "svg"))
  const path = svg.appendChild(document.createElementNS("http://www.w3.org/2000/svg", "path"))
  path.setAttribute("d", d)
  const { y, height } = path.getBBox()
  svg.remove()
  return [y, y + height]
}

function drawFills(canvas: HTMLCanvasElement, sheet: Sheet, fills: Fills) {
  const g = sheetContext(canvas)
  for (const { key, d } of sheet.areas) {
    g.fillStyle = fills[key] ? fillStyle(g, fills[key], () => heightOf(d)) : "#fff"
    g.fill(new Path2D(d))
  }
}

function drawOutlines(canvas: HTMLCanvasElement, sheet: Sheet) {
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

function areaAt(sheet: Sheet, [x, y]: Point): Area | undefined {
  const g = document.createElement("canvas").getContext("2d")!
  return sheet.areas.findLast((a) => g.isPointInPath(new Path2D(a.d), x / UNIT, y / UNIT))
}

/** Canvases behind the scenes, used again and again: Safari runs out of memory with new ones per stroke */
function useSpare() {
  const spare = useRef<Record<string, HTMLCanvasElement>>({})
  return (name: "mask" | "mirrorMask" | "part") => {
    if (!spare.current[name]) {
      const canvas = document.createElement("canvas")
      canvas.width = W * RES
      canvas.height = H * RES
      spare.current[name] = canvas
    }
    return spare.current[name]
  }
}

/** What is visible of an area, as a mask: its shape without the areas in front of it */
function drawMask(mask: HTMLCanvasElement, sheet: Sheet, area: Area) {
  const g = sheetContext(mask)
  g.globalCompositeOperation = "source-over"
  g.fillStyle = "#000"
  g.fill(new Path2D(area.d))
  g.globalCompositeOperation = "destination-out"
  for (const front of sheet.areas.slice(sheet.areas.indexOf(area) + 1)) g.fill(new Path2D(front.d))
  return mask
}

/** Draws only where the mask is, by way of `part`; `box` = the part of the sheet that changes, in stage pixels */
function drawInside(ink: HTMLCanvasElement, mask: HTMLCanvasElement, part: HTMLCanvasElement, box: [left: number, top: number, right: number, bottom: number], draw: (g: CanvasRenderingContext2D) => void) {
  const [left, top] = [Math.max(Math.floor(box[0]), 0) * RES, Math.max(Math.floor(box[1]), 0) * RES]
  const [w, h] = [Math.min(Math.ceil(box[2]), W) * RES - left, Math.min(Math.ceil(box[3]), H) * RES - top]
  if (w <= 0 || h <= 0) return
  const g = part.getContext("2d")!
  g.save()
  g.beginPath()
  g.rect(left, top, w, h)
  g.clip()
  g.clearRect(left, top, w, h)
  g.save()
  g.scale(RES, RES)
  draw(g)
  g.restore()
  g.globalCompositeOperation = "destination-in"
  g.drawImage(mask, left, top, w, h, left, top, w, h)
  g.restore()
  ink.getContext("2d")!.drawImage(part, left, top, w, h, left, top, w, h)
}

const isRight = (area: Area, fills: Fills) => !area.number || fills[area.key]?.colour === hexOf(area.number[0], baseShades())
const hexOf = (colour: number, shades: number[]) => COLOURS[colour].shades[shades[colour]]

/** `masks` = one per side when mirrored; `side` = where the rainbow lies */
type Stroke = { pointer: number; last: Point; masks?: HTMLCanvasElement[]; side?: Point; moved?: boolean }

/** The brush as a small wave, a pattern as a circle: what the fan shows */
function wave(g: CanvasRenderingContext2D, brush: Brush, colour: string) {
  let side: Point | undefined
  const point = (i: number): Point => [14 + i * 2.4, 35 - Math.sin((i / 30) * Math.PI * 2) * 14]
  for (let i = 0; i < 30; i++) {
    const sides = across(point(i), point(i + 1), side)
    side = sides[1]
    drawStroke(g, brush, point(i), point(i + 1), 20, colour, sides)
  }
}
function circle(g: CanvasRenderingContext2D, fill: Fill) {
  g.beginPath()
  g.arc(50, 35, 32, 0, Math.PI * 2)
  g.fillStyle = fillStyle(g, fill, () => [3, 67])
  g.fill()
  g.strokeStyle = INK
  g.lineWidth = 3
  g.stroke()
}

type Picture = { id: string; updatedAt: string }

export function PaintGame({ startLevel, stars, autoLevel, onDone, onHome }: GameProps) {
  const [level, setLevel] = useState(startLevel)
  const [colour, setColour] = useState(6)
  const [shades, setShades] = useState(baseShades)
  const [brush, setBrush] = useState<Brush>("plain")
  const [pattern, setPattern] = useState<Pattern>("plain")
  const [stamp, setStamp] = useState<Stamp>(STAMPS[0])
  const [fan, setFan] = useState<Tool | "colour" | null>(null)
  const [tool, setTool] = useState<Tool>(SHEETS[startLevel].byNumbers ? "fill" : "brush")
  const [size, setSize] = useState(SIZES[1])
  const [mirror, setMirror] = useState(false)
  const [fills, setFills] = useState<Fills>({})
  const [touched, setTouched] = useState(false)
  const [finished, setFinished] = useState(false)
  const [gallery, setGallery] = useState<Picture[] | null>(null)
  const [picking, setPicking] = useState(false)
  const [open, setOpen] = useState<Picture | null>(null)
  const fillRef = useRef<HTMLCanvasElement>(null)
  const inkRef = useRef<HTMLCanvasElement>(null)
  const lineRef = useRef<HTMLCanvasElement>(null)
  const stroke = useRef<Stroke | null>(null)
  const spare = useSpare()
  const run = useRun()
  const { sheet, byNumbers = false, big = false } = SHEETS[level]
  // By numbers there is one right colour each, so no shades and patterns
  const hex = hexOf(colour, byNumbers ? baseShades() : shades)

  useEffect(() => preload(CLIPS), [])
  // Pausing is normal here, so the same help comes only twice
  useHelp(picking ? ["paint-pick"] : gallery || finished ? null : [byNumbers ? "paint-match" : touched ? "paint-done" : "paint"], 2)
  /** What a tool does: the first times it is taken */
  const tell = (...clips: string[]) => {
    if (isNew(clips[0])) explain(...clips)
  }
  /** Takes a tool; its variants fan out, and a second tap closes them again */
  const take = (next: Tool) => {
    setTool(next)
    const opens = next !== "eraser" && !(byNumbers && next === "fill") && fan !== next
    setFan(opens ? next : null)
    tell(`tool-${next}`, ...(opens ? [`pick-${next}`] : []))
  }
  const takeColour = (next: number) => {
    setColour(next)
    setFan(byNumbers || (fan === "colour" && colour === next) ? null : "colour")
    explain(COLOURS[next].clip)
  }
  /** A variant from the fan: one tap, then the sheet is free again */
  const choose = (set: () => void, clip: string) => {
    set()
    setFan(null)
    explain(clip)
  }
  const choosePicture = () => {
    setFan(null)
    setPicking(true)
    say("paint-pick")
  }

  // ── Saving: every sheet is one picture; later saves overwrite it ──
  const picture = useRef<{ id?: string }>({})
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const queue = useRef<Promise<void>>(Promise.resolve())

  /** Saves what is on the canvases right now (they may be cleared straight afterwards) */
  const save = useCallback(() => {
    clearTimeout(timer.current)
    if (timer.current === undefined) return // nothing new
    timer.current = undefined
    const layers = [fillRef.current, inkRef.current, lineRef.current]
    if (layers.some((c) => !c)) return
    const merged = document.createElement("canvas")
    merged.width = W * RES
    merged.height = H * RES
    const g = merged.getContext("2d")!
    layers.forEach((c) => g.drawImage(c!, 0, 0))
    const target = picture.current
    queue.current = queue.current.then(async () => {
      const blob = await new Promise<Blob | null>((done) => merged.toBlob(done, "image/png"))
      if (!blob) return
      const res = await fetch(`/api/kids/pictures${target.id ? `?id=${target.id}` : ""}`, {
        method: "POST", headers: { "Content-Type": "image/png" }, body: blob,
      })
      if (res.ok) target.id = (await res.json()).picture.id
    }).catch(() => {}) // offline: the next change tries again
  }, [])

  // Leaving the game (also when the time is over): the canvases still exist in a layout cleanup
  useLayoutEffect(() => save, [save])

  const changed = () => {
    setTouched(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(save, SAVE_AFTER_MS)
  }

  useEffect(() => {
    const onHide = () => document.visibilityState === "hidden" && save()
    document.addEventListener("visibilitychange", onHide)
    return () => document.removeEventListener("visibilitychange", onHide)
  }, [save])

  useEffect(() => {
    if (fillRef.current) drawFills(fillRef.current, sheet, fills)
  }, [sheet, fills])
  useEffect(() => {
    if (lineRef.current) drawOutlines(lineRef.current, sheet)
  }, [sheet])

  const newSheet = (next: number) => {
    save()
    run.stop()
    picture.current = {}
    const ink = inkRef.current!
    ink.getContext("2d")!.clearRect(0, 0, ink.width, ink.height)
    setLevel(next)
    setFills({})
    setTouched(false)
    setFinished(false)
    setFan(null)
    if (SHEETS[next].byNumbers) setTool("fill")
  }

  const finish = async () => {
    const wait = run.start()
    setFinished(true)
    fanfare()
    const star = starClip(stars, level)
    say("super", ...star)
    onDone(level)
    save()
    await wait(star.length ? 4600 : 2200)
    newSheet(autoLevel ? Math.min(level + 1, SHEETS.length - 1) : level)
    choosePicture()
  }

  // ── Painting ──
  const pointOf = (e: ReactPointerEvent<HTMLCanvasElement>): Point => pointIn(e, W, H)

  /** Whether there are strokes or stamps under the finger */
  const inkAt = ([x, y]: Point) => {
    const { data } = inkRef.current!.getContext("2d")!.getImageData((x - TIP) * RES, (y - TIP) * RES, 2 * TIP * RES, 2 * TIP * RES)
    return data.some((v, i) => i % 4 === 3 && v > 0)
  }

  // Draws now, not after the render: finish() saves the canvas straight away
  const refill = (next: Fills) => {
    setFills(next)
    drawFills(fillRef.current!, sheet, next)
    changed()
  }

  /** Calls `draw` for the sheet and, with the mirror on, for its other half */
  const onSides = (draw: (flip: boolean) => void) => {
    for (const flip of mirror ? [false, true] : [false]) draw(flip)
    changed()
  }
  const flipped = (g: CanvasRenderingContext2D, flip: boolean) => flip && g.transform(-1, 0, 0, 1, W, 0)
  /** Stamps and eraser work across all areas */
  const onInk = (draw: (g: CanvasRenderingContext2D) => void) => onSides((flip) => {
    const g = inkRef.current!.getContext("2d")!
    g.save()
    g.scale(RES, RES)
    flipped(g, flip)
    draw(g)
    g.restore()
  })
  const erase = (from: Point, to: Point) => onInk((g) => {
    g.globalCompositeOperation = "destination-out"
    drawStroke(g, "plain", from, to, size.eraser, "#000")
  })

  /** A piece of a brush stroke, kept inside the area it began in */
  const paint = (line: Stroke, to: Point) => {
    const { last: from, masks } = line
    const moved = Math.hypot(to[0] - from[0], to[1] - from[1])
    // The rainbow needs a direction, so it waits for a few pixels
    if (brush === "rainbow" && moved < 3) return
    const sides = brush === "rainbow" ? across(from, to, line.side) : undefined
    const r = reach(size.brush)
    onSides((flip) => {
      const mask = masks?.[flip ? 1 : 0]
      if (!mask) return
      const xs = [from[0], to[0]].map((x) => (flip ? W - x : x))
      drawInside(inkRef.current!, mask, spare("part"), [Math.min(...xs) - r, Math.min(from[1], to[1]) - r, Math.max(...xs) + r, Math.max(from[1], to[1]) + r], (g) => {
        flipped(g, flip)
        drawStroke(g, brush, from, to, size.brush, hex, sides)
      })
    })
    line.last = to
    line.side = sides?.[1]
    line.moved = true
  }

  const down = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (finished || stroke.current) return
    setFan(null)
    const p = pointOf(e)
    if (tool === "fill") {
      const area = areaAt(sheet, p)
      if (!area) return
      const next = { ...fills, [area.key]: { colour: hex, pattern: byNumbers ? "plain" as const : pattern } }
      note(520, 0.15)
      refill(next)
      if (byNumbers && sheet.areas.every((a) => isRight(a, next))) void finish()
      return
    }
    if (tool === "stamp") {
      note(700, 0.15)
      onInk((g) => drawStamp(g, stamp.d, ...p, size.stamp, hex))
      return
    }
    e.currentTarget.setPointerCapture(e.pointerId)
    if (tool === "eraser") {
      stroke.current = { pointer: e.pointerId, last: p }
      // Strokes are rubbed out; a filled area without any under the finger turns white again
      const area = areaAt(sheet, p)
      if (area && fills[area.key] && !inkAt(p)) {
        note(330, 0.15)
        refill(Object.fromEntries(Object.entries(fills).filter(([key]) => key !== area.key)))
      }
      erase(p, p)
      return
    }
    const masks = (mirror ? [p, [W - p[0], p[1]] as Point] : [p]).map((q, i) => drawMask(spare(i ? "mirrorMask" : "mask"), sheet, areaAt(sheet, q)!))
    stroke.current = { pointer: e.pointerId, last: p, masks }
    paint(stroke.current, p)
  }
  const move = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const line = stroke.current
    if (line?.pointer !== e.pointerId) return
    const p = pointOf(e)
    if (line.masks) return paint(line, p)
    erase(line.last, p)
    line.last = p
  }
  const up = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const line = stroke.current
    if (line?.pointer !== e.pointerId) return
    stroke.current = null
    if (!line.masks || line.moved) return
    // A tap with the rainbow: a round spot
    const [x, y] = line.last
    const r = reach(size.brush)
    onSides((flip) => {
      const at: Point = [flip ? W - x : x, y]
      drawInside(inkRef.current!, line.masks![flip ? 1 : 0], spare("part"), [at[0] - r, y - r, at[0] + r, y + r], (g) => drawStroke(g, brush, at, at, size.brush, hex))
    })
  }

  const showGallery = async () => {
    setFan(null)
    save()
    await queue.current
    const res = await fetch("/api/kids/pictures").catch(() => null)
    setOpen(null)
    setGallery(res?.ok ? (await res.json()).pictures : [])
  }

  const src = (p: Picture) => `/api/kids/pictures/${p.id}?v=${encodeURIComponent(p.updatedAt)}`
  const toolStyle = (active: boolean) => ({ background: active ? "#54267a" : "#fff", color: active ? "#fff" : INK })
  const white = { background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }
  const bottom = { height: 76, borderRadius: 28, fontSize: 24, fontWeight: 700 }

  return (
    <Stage background="#c9a6e6">
      <h1 className={styles.srOnly}>Malen</h1>
      <div style={{ ...at(28, 28, 112), display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
        <HomeButton onClick={onHome} style={{ marginBottom: 6 }} />
        {TOOLS.map((x) => (
          <button key={x.key} type="button" aria-pressed={tool === x.key} aria-expanded={fan === x.key} onClick={() => take(x.key)} className={styles.tool} style={toolStyle(tool === x.key)}>
            <Icon size={40} stroke={2}>{x.icon ?? <path d={stamp.d} fill="currentColor" />}</Icon>{x.label}
          </button>
        ))}
        <button type="button" aria-pressed={mirror} onClick={() => { setFan(null); setMirror(!mirror); if (!mirror) tell("tool-mirror") }} className={styles.tool} style={toolStyle(mirror)}>
          <Icon size={40} stroke={2}><path d="M12 3v18" strokeDasharray="2 4" /><path d="M9 6v12H2zM15 6v12h7z" fill="currentColor" /></Icon>Spiegel
        </button>
        <SpeakButton onClick={() => say(...(byNumbers ? ["paint-numbers", "paint-match"] : ["paint"]))} />
      </div>

      <div className={styles.sheet} style={at(168, 28, W, H)}>
        <canvas ref={fillRef} width={W * RES} height={H * RES} style={at(0, 0, W, H)} />
        <canvas ref={inkRef} width={W * RES} height={H * RES} style={at(0, 0, W, H)} />
        <canvas ref={lineRef} width={W * RES} height={H * RES} role="img" aria-label={sheet.label} data-testid="sheet"
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ ...at(0, 0, W, H), touchAction: "none" }} />
        {byNumbers && sheet.areas.map((a) => a.number && !isRight(a, fills) && (
          <span key={a.key} aria-hidden="true" style={{
            ...at(a.number[1] * UNIT - 30, a.number[2] * UNIT - 42, 60, 60), textAlign: "center", lineHeight: "60px", pointerEvents: "none",
            fontSize: a.number[3] ? 30 : 41, fontWeight: 700,
          }}>{a.number[0] + 1}</span>
        ))}
      </div>

      <div style={{ ...at(1056, 28, 96), display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        {COLOURS.slice(0, byNumbers ? 8 : undefined).map((c, i) => (
          <button key={c.name} type="button" aria-label={c.name} aria-pressed={i === colour} onClick={() => takeColour(i)} className={styles.colour}
            style={{ background: hexOf(i, byNumbers ? baseShades() : shades), color: [0, 4, 5, 7].includes(i) ? "#fff" : INK, border: i === colour ? "7px solid #fff" : 0, transform: i === colour ? "scale(1.06)" : "none" }}>
            {byNumbers && i + 1}
          </button>
        ))}
      </div>

      <button type="button" onClick={choosePicture} style={{ ...at(168, 730, 222), ...bottom, ...white }}>
        <Icon size={40} stroke={2}><path d="M6 3h8l5 5v13H6zM14 3v5h5M12.500 11.500v6M9.500 14.500h6" /></Icon>Neues Bild
      </button>
      <div style={{ ...at(406, 730, 226, 76), borderRadius: 38, background: "#fff", display: "flex", justifyContent: "center" }}>
        {SIZES.map((s) => (
          <button key={s.label} type="button" aria-label={s.label} aria-pressed={size === s} onClick={() => { setFan(null); setSize(s); tell(s.clip) }}
            style={{ width: 72, height: 76, background: "transparent", display: "grid", placeItems: "center" }}>
            <span style={{ width: s.dot, height: s.dot, borderRadius: "50%", background: size === s ? "#54267a" : "#c9a6e6", boxShadow: size === s ? "0 0 0 4px #fff, 0 0 0 9px #ffc93c" : "none" }} />
          </button>
        ))}
      </div>
      <button type="button" onClick={showGallery} style={{ ...at(648, 730, 214), ...bottom, ...white }}>
        <Icon size={40} stroke={2}><rect x="3" y="4" width="18" height="16" rx="2.500" /><circle cx="9" cy="9.500" r="1.800" fill="currentColor" /><path d="M4 18l5-5 3 3 4-5 4.500 6" /></Icon>Meine Bilder
      </button>
      <button type="button" disabled={!touched || finished} onClick={() => (byNumbers ? say("paint-match") : void finish())}
        style={{ ...at(878, 730, 150), ...bottom, background: "#54267a", color: "#fff", opacity: touched ? 1 : 0.6 }}>
        {finished ? "Super!" : "Fertig"}
      </button>

      {fan === "brush" && (
        <Fan label="Pinsel aussuchen" tool={0}>
          {BRUSHES.map((b) => (
            <FanItem key={b.key} label={b.label} active={b.key === brush} onClick={() => choose(() => setBrush(b.key), `brush-${b.key}`)}>
              <Swatch draw={(g) => wave(g, b.key, hex)} />
            </FanItem>
          ))}
        </Fan>
      )}
      {fan === "fill" && (
        <Fan label="Muster aussuchen" tool={1}>
          {PATTERNS.map((p) => (
            <FanItem key={p.key} label={p.label} active={p.key === pattern} onClick={() => choose(() => setPattern(p.key), `pattern-${p.key}`)}>
              <Swatch draw={(g) => circle(g, { colour: hex, pattern: p.key })} />
            </FanItem>
          ))}
        </Fan>
      )}
      {fan === "stamp" && (
        <Fan label="Stempel aussuchen" tool={2}>
          {STAMPS.map((s) => (
            <FanItem key={s.key} label={s.label} active={s === stamp} onClick={() => choose(() => setStamp(s), `stamp-${s.key}`)}>
              <svg width="66" height="66" viewBox="0 0 24 24" aria-hidden="true"><path d={s.d} fill={hex} stroke={INK} strokeWidth="0.8" strokeLinejoin="round" /></svg>
            </FanItem>
          ))}
        </Fan>
      )}
      {fan === "colour" && (
        <Fan label={`${COLOURS[colour].name}: hell bis dunkel`} colour={colour}>
          {COLOURS[colour].shades.map((shade, i) => (
            <button key={shade} type="button" aria-label={`${COLOURS[colour].name} ${i + 1}`} aria-pressed={i === shades[colour]} className={styles.shade}
              style={{ background: shade }} onClick={() => choose(() => setShades(shades.map((s, c) => (c === colour ? i : s))), COLOURS[colour].clip)} />
          ))}
        </Fan>
      )}

      {picking && (
        <SheetPicker stars={stars} startBig={big} onClose={() => setPicking(false)} onPick={(i) => {
          setPicking(false)
          newSheet(i)
          say(...(SHEETS[i].byNumbers ? ["paint-numbers", ...(isNew("paint-match") ? ["paint-match"] : [])] : ["paint"]))
        }} />
      )}
      {gallery && (
        <div className={styles.overlay} role="dialog" aria-label="Meine Bilder">
          <HomeButton onClick={onHome} style={at(28, 22)} />
          <h2 style={{ ...at(200, 34, 780), color: "#fff", fontSize: 40, textAlign: "center" }}>Meine Bilder</h2>
          <button type="button" aria-label="Schließen" onClick={() => (open ? setOpen(null) : setGallery(null))} className={styles.round}
            style={{ ...at(1064, 22), background: "#ffc93c" }}>
            <Icon><path d="M6 6l12 12M18 6L6 18" /></Icon>
          </button>
          {/* Plain img: private files behind a session check, not for the image optimizer */}
          {open ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src(open)} alt="Mein Bild" draggable={false} style={{ ...at(180, 126, 820, 656), borderRadius: 16 }} />
          ) : gallery.length ? (
            <div className={styles.gallery} style={{ ...at(60, 140) }}>
              {gallery.map((p, i) => (
                <button key={p.id} type="button" aria-label={`Bild ${gallery.length - i} ansehen`} onClick={() => setOpen(p)} className={styles.thumb}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src(p)} alt="" loading="lazy" draggable={false} />
                </button>
              ))}
            </div>
          ) : (
            <p style={{ color: "#fff", fontSize: 32 }}>Noch keine Bilder. Mal eins!</p>
          )}
        </div>
      )}
    </Stage>
  )
}

// src/app/kids/PaintGame.tsx
// Painting on colouring sheets (paintSheets.ts, one per level), some of them by numbers: brush,
// fill, stamps and eraser in three sizes, and mirror. Three stacked canvases (fills, strokes,
// outlines) are merged into one PNG, which is saved by itself while the child paints ("Meine Bilder").
"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react"
import { SHEETS, type Area, type Sheet } from "./paintSheets"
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

const COLOURS: [name: string, hex: string, text: string][] = [
  ["Rot", "#e23b4e", "#fff"], ["Orange", "#f58e3c", INK], ["Gelb", "#ffd23f", INK], ["Grün", "#3aa978", INK],
  ["Blau", "#3b8fd6", "#fff"], ["Lila", "#8a4fc0", "#fff"], ["Rosa", "#f58fb4", INK], ["Braun", "#94603a", "#fff"],
]
const COLOUR_CLIPS = ["red", "orange", "yellow", "green", "blue", "violet", "pink", "brown"].map((c) => `colour-${c}`)
const HEART = "M12 21C4 15 3 11 4 8c1-4 6-4 8 0 2-4 7-4 8 0 1 3 0 7-8 13z"

type Tool = "brush" | "fill" | "stamp" | "eraser"
type Fills = Record<string, string>
type Point = [x: number, y: number]

const TOOLS: { key: Tool; label: string; icon: ReactNode }[] = [
  { key: "brush", label: "Pinsel", icon: <path d="M20 3l-9 10 3 3 7-10zM10 14c-4 0-3 5-7 6 5 2 10 1 10-3z" fill="currentColor" /> },
  { key: "fill", label: "Füllen", icon: <><path d="M4 12l8-8 8 8-8 8z" fill="currentColor" /><path d="M21 16c2 3 1 5 0 5s-2-2 0-5M8 2l5 5" /></> },
  { key: "stamp", label: "Stempel", icon: <path d={HEART} fill="currentColor" /> },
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

function sheetContext(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d")!
  g.setTransform(1, 0, 0, 1, 0, 0)
  g.clearRect(0, 0, canvas.width, canvas.height)
  g.scale(RES * UNIT, RES * UNIT)
  return g
}

function drawFills(canvas: HTMLCanvasElement, sheet: Sheet, fills: Fills) {
  const g = sheetContext(canvas)
  for (const area of sheet.areas) {
    g.fillStyle = fills[area.key] ?? "#fff"
    g.fill(new Path2D(area.d))
  }
}

function drawOutlines(canvas: HTMLCanvasElement, sheet: Sheet) {
  const g = sheetContext(canvas)
  g.lineWidth = 7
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
  const [x1, x2, y, size = 1] = sheet.eyes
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
  if (sheet.nose) {
    g.fillStyle = INK
    g.fill(new Path2D(sheet.nose))
  }
}

function areaAt(sheet: Sheet, [x, y]: Point): Area | undefined {
  const g = document.createElement("canvas").getContext("2d")!
  return sheet.areas.findLast((a) => g.isPointInPath(new Path2D(a.d), x / UNIT, y / UNIT))
}

/** Limits drawing to what is visible of an area: its shape without the areas in front of it */
function clipTo(g: CanvasRenderingContext2D, sheet: Sheet, area: Area) {
  g.scale(UNIT, UNIT)
  g.clip(new Path2D(area.d))
  for (const front of sheet.areas.slice(sheet.areas.indexOf(area) + 1)) {
    const around = new Path2D(front.d)
    around.rect(-100, -100, 1000, 900)
    g.clip(around, "evenodd")
  }
  g.scale(1 / UNIT, 1 / UNIT)
}

const allRight = (sheet: Sheet, fills: Fills) => sheet.areas.every((a) => !a.number || fills[a.key] === COLOURS[a.number[0]][1])

type Picture = { id: string; updatedAt: string }

export function PaintGame({ startLevel, stars, autoLevel, onDone, onHome }: GameProps) {
  const [level, setLevel] = useState(startLevel)
  const [colour, setColour] = useState(6)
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
  const stroke = useRef<{ pointer: number; first?: Point; last: Point } | null>(null)
  const run = useRun()
  const { sheet, byNumbers = false } = SHEETS[level]

  useEffect(() => preload([...COLOUR_CLIPS, ...SIZES.map((s) => s.clip), ...TOOLS.map((t) => `tool-${t.key}`), "tool-mirror", "paint-pick", "paint-match", "paint-done"]), [])
  // Pausing is normal here, so the same help comes only twice
  useHelp(picking ? ["paint-pick"] : gallery || finished ? null : [byNumbers ? "paint-match" : touched ? "paint-done" : "paint"], 2)
  /** What a tool does: the first times it is taken */
  const tell = (clip: string) => {
    if (isNew(clip)) explain(clip)
  }
  const choosePicture = () => {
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

  /** `start` = where the stroke began: the brush stays inside that area (stamps and eraser don't) */
  const paint = (from: Point, to: Point, start?: Point) => {
    const g = inkRef.current!.getContext("2d")!
    for (const flip of mirror ? [false, true] : [false]) {
      g.save()
      g.scale(RES, RES)
      const area = start && areaAt(sheet, flip ? [W - start[0], start[1]] : start)
      if (area) clipTo(g, sheet, area)
      if (flip) {
        g.translate(W, 0)
        g.scale(-1, 1)
      }
      if (tool === "stamp") {
        g.translate(to[0] - 12 * size.stamp, to[1] - 12 * size.stamp)
        g.scale(size.stamp, size.stamp)
        g.fillStyle = COLOURS[colour][1]
        g.fill(new Path2D(HEART))
      } else {
        if (tool === "eraser") g.globalCompositeOperation = "destination-out"
        g.strokeStyle = COLOURS[colour][1]
        g.lineWidth = tool === "eraser" ? size.eraser : size.brush
        g.lineCap = "round"
        g.beginPath()
        g.moveTo(...from)
        g.lineTo(to[0], to[1] + 0.01)
        g.stroke()
      }
      g.restore()
    }
    changed()
  }

  const down = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (finished || stroke.current) return
    const p = pointOf(e)
    if (tool === "fill") {
      const area = areaAt(sheet, p)
      if (!area) return
      const next = { ...fills, [area.key]: COLOURS[colour][1] }
      note(520, 0.15)
      refill(next)
      if (byNumbers && allRight(sheet, next)) void finish()
      return
    }
    if (tool === "stamp") {
      note(700, 0.15)
      paint(p, p)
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
      paint(p, p)
      return
    }
    stroke.current = { pointer: e.pointerId, first: p, last: p }
    paint(p, p, p)
  }
  const move = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (stroke.current?.pointer !== e.pointerId) return
    const p = pointOf(e)
    paint(stroke.current.last, p, stroke.current.first)
    stroke.current.last = p
  }
  const up = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (stroke.current?.pointer === e.pointerId) stroke.current = null
  }

  const showGallery = async () => {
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
          <button key={x.key} type="button" aria-pressed={tool === x.key} onClick={() => { setTool(x.key); tell(`tool-${x.key}`) }} className={styles.tool} style={toolStyle(tool === x.key)}>
            <Icon size={40} stroke={2}>{x.icon}</Icon>{x.label}
          </button>
        ))}
        <button type="button" aria-pressed={mirror} onClick={() => { setMirror(!mirror); if (!mirror) tell("tool-mirror") }} className={styles.tool} style={toolStyle(mirror)}>
          <Icon size={40} stroke={2}><path d="M12 3v18" strokeDasharray="2 4" /><path d="M9 6v12H2zM15 6v12h7z" fill="currentColor" /></Icon>Spiegel
        </button>
        <SpeakButton onClick={() => say(...(byNumbers ? ["paint-numbers", "paint-match"] : ["paint"]))} />
      </div>

      <div className={styles.sheet} style={at(168, 28, W, H)}>
        <canvas ref={fillRef} width={W * RES} height={H * RES} style={at(0, 0, W, H)} />
        <canvas ref={inkRef} width={W * RES} height={H * RES} style={at(0, 0, W, H)} />
        <canvas ref={lineRef} width={W * RES} height={H * RES} role="img" aria-label={sheet.label} data-testid="sheet"
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ ...at(0, 0, W, H), touchAction: "none" }} />
        {byNumbers && sheet.areas.map((a) => a.number && fills[a.key] !== COLOURS[a.number[0]][1] && (
          <span key={a.key} aria-hidden="true" style={{
            ...at(a.number[1] * UNIT - 30, a.number[2] * UNIT - 42, 60, 60), textAlign: "center", lineHeight: "60px", pointerEvents: "none",
            fontSize: a.number[3] ? 30 : 41, fontWeight: 700,
          }}>{a.number[0] + 1}</span>
        ))}
      </div>

      <div style={{ ...at(1056, 28, 96), display: "flex", flexDirection: "column", alignItems: "center", gap: 11 }}>
        {COLOURS.map(([name, hex, text], i) => (
          <button key={name} type="button" aria-label={name} aria-pressed={i === colour} onClick={() => { setColour(i); explain(COLOUR_CLIPS[i]) }} className={styles.colour}
            style={{ background: hex, color: text, border: i === colour ? "7px solid #fff" : 0, transform: i === colour ? "scale(1.06)" : "none" }}>
            {byNumbers && i + 1}
          </button>
        ))}
      </div>

      <button type="button" onClick={choosePicture} style={{ ...at(168, 730, 222), ...bottom, ...white }}>
        <Icon size={40} stroke={2}><path d="M6 3h8l5 5v13H6zM14 3v5h5M12.500 11.500v6M9.500 14.500h6" /></Icon>Neues Bild
      </button>
      <div style={{ ...at(406, 730, 226, 76), borderRadius: 38, background: "#fff", display: "flex", justifyContent: "center" }}>
        {SIZES.map((s) => (
          <button key={s.label} type="button" aria-label={s.label} aria-pressed={size === s} onClick={() => { setSize(s); tell(s.clip) }}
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

      {picking && (
        <SheetPicker stars={stars} onClose={() => setPicking(false)} onPick={(i) => {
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

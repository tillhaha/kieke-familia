// src/app/kids/Trace.tsx
// Tracing a digit or letter with the finger, shared by "Zahlen schreiben" and "Buchstaben".
// Leaving the track is never wrong: the line waits where it is until the finger comes back.
"use client"

import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react"
import { STEP, follow, strokesOf, widthOf, type Point, type Stroke } from "@/lib/kidsTrace"
import { isNew, useHelp } from "./help"
import { note, preload, say } from "./sound"
import { INK, STAGE_H, STAGE_W, STAR_PATH, at, pointIn } from "./ui"

type Look = "sand" | "sky"
const LOOKS = {
  sand: { edge: "#d9b36c", track: "#f3d795", line: "#b98a45", lineWidth: 17, arrow: "#b07f38", number: "#fff6df", numberInk: "#8b6226" },
  sky: { edge: "#54479c", track: "#3b3279", line: "#ffc93c", lineWidth: 9, arrow: "#cfc6ff", number: "#6d60bd", numberInk: "#fff" },
}
/** Points of a stroke between two arrows / two stars of the finished line */
const ARROW_GAP = 17 / STEP
/** After this long without a touch a hand shows the way */
const HINT_MS = 5000
/** Katja calls the finger back after this long next to the track, at most this often */
const LOST_MS = 1200
const LOST_AGAIN_MS = 8000
/** Glyph units; the track is 26 wide */
const LOST_AT = 26
const PING = [523, 587, 659, 784, 880]

const pathOf = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`
const near = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 4

export function Star({ x, y, scale = 1, fill = "#ffc93c" }: { x: number; y: number; scale?: number; fill?: string }) {
  return <path transform={`translate(${x} ${y}) scale(${scale}) translate(-12 -12)`} d={STAR_PATH} fill={fill} />
}

/** Points along a stroke, evenly spaced, with the direction the finger moves there */
function marks(stroke: Stroke) {
  const n = Math.max(2, Math.round((stroke.length - 1) / ARROW_GAP))
  return Array.from({ length: n + 1 }, (_, k) => {
    const i = Math.round((k / n) * (stroke.length - 1))
    const [a, b] = [stroke[Math.max(0, i - 1)], stroke[Math.min(stroke.length - 1, i + 1)]]
    return { i, x: stroke[i][0], y: stroke[i][1], angle: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI }
  })
}

/** `help`: 0 = arrows show the way, 1 = dots, 2 = only where to start */
export function Trace({ text, look, x, y, scale, help, onDone }: {
  text: string; look: Look; x: number; y: number; scale: number; help: number; onDone: () => void
}) {
  const strokes = useMemo(() => strokesOf(text), [text])
  const [{ stroke, done }, setProgress] = useState({ stroke: 0, done: 0 })
  const now = useRef({ stroke: 0, done: 0 })
  // Every finger counts on its own, so a palm resting on the screen doesn't block the finger
  const fingers = useRef(new Map<number, Point>())
  const [touching, setTouching] = useState(false)
  const [hint, setHint] = useState(false)
  const c = LOOKS[look]
  const finished = stroke >= strokes.length

  useEffect(() => {
    if (touching || finished) return
    const timer = setTimeout(() => setHint(true), HINT_MS)
    return () => clearTimeout(timer)
  }, [touching, finished, stroke])

  useEffect(() => preload(["trace-start", "trace-next", "trace-back"]), [])
  useHelp(finished ? null : [done ? "trace-back" : stroke ? "trace-next" : "trace-start"])

  const lost = useRef({ since: 0, said: -LOST_AGAIN_MS })
  /** The finger moves, but the line doesn't */
  const astray = (off: Point) => {
    const t = performance.now()
    const l = lost.current
    if (Math.hypot(...off) < LOST_AT) l.since = 0
    else if (!l.since) l.since = t
    else if (t - l.since > LOST_MS && t - l.said > LOST_AGAIN_MS) {
      l.said = t
      say(now.current.done ? "trace-back" : "trace-start")
    }
  }

  const pointOf = (e: PointerEvent<SVGSVGElement>): Point => {
    const [px, py] = pointIn(e, STAGE_W, STAGE_H)
    return [(px - x) / scale, (py - y) / scale]
  }
  const moveTo = (id: number, to: Point) => {
    const from = fingers.current.get(id) ?? to
    fingers.current.set(id, to)
    const p = now.current
    const line = strokes[p.stroke]
    if (!line) return
    const next = follow(line, p.done, from, to)
    if (next === p.done) return astray([to[0] - line[p.done][0], to[1] - line[p.done][1]])
    lost.current.since = 0
    const beat = Math.floor(next / 14)
    if (beat !== Math.floor(p.done / 14)) note(PING[beat % PING.length] * (look === "sky" ? 2 : 1), 0.16, "sine", 0.05)
    if (next < line.length - 1) {
      now.current = { ...p, done: next }
    } else {
      now.current = { stroke: p.stroke + 1, done: 0 }
      note(660 + p.stroke * 110, 0.3)
      if (now.current.stroke === strokes.length) onDone()
      else if (isNew("trace-next")) say("trace-next")
    }
    setProgress(now.current)
  }
  const down = (e: PointerEvent<SVGSVGElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {}
    setTouching(true)
    setHint(false)
    fingers.current.delete(e.pointerId)
    lost.current.since = 0
    moveTo(e.pointerId, pointOf(e))
  }
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (fingers.current.has(e.pointerId)) moveTo(e.pointerId, pointOf(e))
  }
  const up = (e: PointerEvent<SVGSVGElement>) => {
    fingers.current.delete(e.pointerId)
    setTouching(fingers.current.size > 0)
  }

  const drawn = strokes.map((s, i) => (i < stroke ? s : i === stroke && done > 0 ? s.slice(0, done + 1) : null))
  const line = finished ? null : strokes[stroke]
  return (
    <svg width={STAGE_W} height={STAGE_H} viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} role="img"
      aria-label={finished ? `${text}, fertig` : `${text} nachfahren, Strich ${stroke + 1} von ${strokes.length}`} data-trace={text}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ ...at(0, 0), touchAction: "none" }}>
      <g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {strokes.map((s, i) => <path key={i} d={pathOf(s)} stroke={c.edge} strokeWidth="26" />)}
        {strokes.map((s, i) => <path key={i} d={pathOf(s)} stroke={c.track} strokeWidth="21" />)}
        {help < 2 && strokes.map((s, i) => i > stroke && (
          <path key={i} d={pathOf(s)} stroke={c.arrow} strokeWidth="1.600" strokeDasharray=".1 6" opacity=".7" />
        ))}
        {drawn.map((s, i) => s && <path key={i} d={pathOf(s)} stroke={c.line} strokeWidth={c.lineWidth} />)}
        {look === "sand" && drawn.map((s, i) => s && <path key={i} d={pathOf(s)} stroke="#9f7435" strokeWidth="5" opacity=".45" transform="translate(-1.500 -3.500)" />)}
        {look === "sky" && drawn.flatMap((s, i) => (s ? marks(strokes[i]).filter((m) => m.i < s.length).map((m, k) => (
          <Star key={`${i}-${k}`} x={m.x} y={m.y} scale={k % 2 ? 0.42 : 0.62} fill={k % 2 ? "#fff" : "#ffe9a3"} />
        )) : []))}
        {line && marks(line).map((m, k, all) => {
          if (m.i < done + 4) return null
          if (k === all.length - 1) return <Star key={k} x={m.x} y={m.y} scale={0.75} />
          if (help > 1) return null
          if (help === 1) return <circle key={k} cx={m.x} cy={m.y} r="1.800" fill={c.arrow} />
          return <path key={k} d="M-2.500-3.500L2 0-2.500 3.500" stroke={c.arrow} strokeWidth="2.200" transform={`translate(${m.x} ${m.y}) rotate(${m.angle})`} />
        })}
        {strokes.map((s, i) => {
          if (i < stroke || (i === stroke && done > 0)) return null
          // Strokes that start at the same place: the later number sits a little further on
          const shared = strokes.some((o, j) => j < i && near(o[0], s[0]))
          const [nx, ny] = s[shared ? 5 : 0]
          return (
            <g key={i} transform={`translate(${nx} ${ny})`} stroke="none">
              <circle r={i === stroke ? 7.5 : 6} fill={i === stroke ? "#3aa978" : c.number} />
              <text y="3.200" textAnchor="middle" fontSize="9" fontWeight="700" fill={i === stroke ? "#fff" : c.numberInk}>{i + 1}</text>
            </g>
          )
        })}
        {line && done > 0 && <circle cx={line[done][0]} cy={line[done][1]} r="7" fill="#fff" opacity=".85" />}
        {line && hint && (
          <g>
            <g transform={`scale(${1 / scale}) rotate(-18)`}>
              <path d="M-15 6a15 15 0 0 1 30 0v66l40 14q18 7 14 26l-10 52h-72q-22-34-46-60 10-22 44 2z" fill="#fbd9bd" stroke={INK} strokeWidth="5" />
            </g>
            <animateMotion path={pathOf(line.slice(done))} dur={`${Math.max(1.2, (line.length - done) / 40)}s`} repeatCount="indefinite" />
          </g>
        )}
      </g>
    </svg>
  )
}

/** A character as it is written, for buttons and strips */
export function Glyph({ text, height, color }: { text: string; height: number; color: string }) {
  return (
    <svg viewBox={`-14 -14 ${widthOf(text) + 28} 168`} height={height} aria-hidden="true" style={{ display: "block" }}>
      <g fill="none" stroke={color} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round">
        {strokesOf(text).map((s, i) => <path key={i} d={pathOf(s)} />)}
      </g>
    </svg>
  )
}

/** What is done, what is next: `items` in a row, right-aligned */
export function Strip({ items, now, dark, width, style }: { items: string[]; now: number; dark?: boolean; width: number; style: CSSProperties }) {
  const gap = items.length > 6 ? 8 : 12
  const tile = Math.min(78, (width - gap * (items.length - 1)) / items.length)
  return (
    <div role="img" aria-label={`${Math.min(now, items.length)} von ${items.length} geschafft`} style={{ ...style, width, display: "flex", gap, justifyContent: "flex-end" }}>
      {items.map((text, i) => (
        <span key={i} style={{
          width: tile, height: 80, borderRadius: Math.min(22, tile / 3), display: "grid", placeItems: "center",
          background: i === now ? "#ffc93c" : i < now ? "#fff" : dark ? "#443a8c" : "#fff6df",
        }}>
          <Glyph text={text} height={Math.min(60, ((tile - 6) * 168) / (widthOf(text) + 28))} color={i < now ? "#2a8a60" : i === now ? INK : dark ? "#9388d8" : "#c9a25a"} />
        </span>
      ))}
    </div>
  )
}

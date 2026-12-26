// src/app/kids/ui.tsx
// Building blocks of the kids area. Every screen is drawn on a fixed 1180×820 stage (iPad
// landscape) that is scaled to the window, so games can place things in stage pixels.
"use client"

import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react"
import styles from "./kids.module.css"

export const STAGE_W = 1180
export const STAGE_H = 820
export const INK = "#2b1a3d"

/** What every game gets from the shell (page.tsx) */
export type GameProps = {
  childName: string
  startLevel: number
  stars: number[]
  /** Finished levels lead to the next one (otherwise "again") */
  autoLevel: boolean
  onDone: (level: number) => void
  onHome: () => void
}

export const at = (left: number, top: number, width?: number, height?: number): CSSProperties => ({
  position: "absolute", left, top, width, height,
})

/** The stage is always landscape: on an upright screen .window is turned by 90° (kids.module.css) */
const upright = () => window.matchMedia("(orientation: portrait)").matches
const fit = () => {
  const [w, h] = [window.innerWidth, window.innerHeight]
  return upright() ? Math.min(h / STAGE_W, w / STAGE_H) : Math.min(w / STAGE_W, h / STAGE_H)
}

/** Where a finger is on the touched element, in the element's own `width`×`height` units */
export function pointIn(e: PointerEvent, width: number, height: number): [x: number, y: number] {
  const r = e.currentTarget.getBoundingClientRect()
  return upright()
    ? [((e.clientY - r.top) / r.height) * width, ((r.right - e.clientX) / r.width) * height]
    : [((e.clientX - r.left) / r.width) * width, ((e.clientY - r.top) / r.height) * height]
}

/** `backdrop` fills the window around the stage when its shape differs */
export function Stage({ background, backdrop = background, children }: { background: string; backdrop?: string; children: ReactNode }) {
  const [scale, setScale] = useState(fit)
  useEffect(() => {
    const update = () => setScale(fit())
    window.addEventListener("resize", update)
    return () => window.removeEventListener("resize", update)
  }, [])
  return (
    <div className={styles.window} style={{ background: backdrop }}>
      <div className={styles.stage} style={{ background, transform: `translate(-50%, -50%) scale(${scale})` }}>{children}</div>
    </div>
  )
}

export function Scene({ children }: { children: ReactNode }) {
  return <svg width={STAGE_W} height={STAGE_H} viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} aria-hidden="true" style={at(0, 0)}>{children}</svg>
}

export function Icon({ children, size = 40, stroke = 3 }: { children: ReactNode; size?: number; stroke?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
  )
}

export function RoundButton({ label, onClick, background = "#fff", style, children }: {
  label: string; onClick: () => void; background?: string; style?: CSSProperties; children: ReactNode
}) {
  return <button type="button" aria-label={label} onClick={onClick} className={styles.round} style={{ background, ...style }}>{children}</button>
}

export function HomeButton({ onClick, style }: { onClick: () => void; style?: CSSProperties }) {
  return (
    <RoundButton label="Zurück zur Spielewelt" onClick={onClick} style={style}>
      <Icon><path d="M3 11l9-8 9 8M6 9.500V20h12V9.500" /></Icon>
    </RoundButton>
  )
}

export function SpeakButton({ onClick, style }: { onClick: () => void; style?: CSSProperties }) {
  return (
    <RoundButton label="Ansage anhören" onClick={onClick} background="#ffc93c" style={style}>
      <Icon size={42} stroke={2.4}>
        <path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor" />
        <path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11" />
      </Icon>
    </RoundButton>
  )
}

export const STAR_PATH = "M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z"

export function Levels({ labels, names, level, stars, onPick, style, width = 84, fontSize = 32, on, off }: {
  labels: (string | number)[]
  names: string[]
  level: number
  stars: number[]
  onPick: (level: number) => void
  style: CSSProperties
  width?: number
  fontSize?: number
  /** [background, text] of the current and the other levels */
  on: [string, string]
  off: [string, string]
}) {
  return (
    <div style={{ ...style, display: "flex", gap: 16 }}>
      {labels.map((label, i) => {
        const [background, color] = i === level ? on : off
        return (
          <button key={label} type="button" aria-label={stars.includes(i) ? `${names[i]}, geschafft` : names[i]} aria-pressed={i === level}
            onClick={() => onPick(i)} className={styles.level} style={{ width, fontSize, background, color }}>
            {label}
            {stars.includes(i) && (
              <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true" className={styles.levelStar}>
                <path d={STAR_PATH} fill="#ffc93c" stroke={INK} strokeWidth="1.500" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        )
      })}
    </div>
  )
}

export function Tree({ x, y, scale = 1, light = "#1f7a5c", dark = "#17654b" }: { x: number; y: number; scale?: number; light?: string; dark?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-8 0h16v-40h-16z" fill="#7a4a2b" />
      <path d="M0-150l52 70h-22l34 46H-64l34-46h-22z" fill={light} />
      <path d="M0-150l52 70h-22l34 46H0z" fill={dark} />
    </g>
  )
}

/**
 * Step-by-step sequences: `const wait = run.start()` begins one, `await wait(ms)` pauses it.
 * Starting another, stop() or leaving the game ends it — a cancelled wait never continues.
 */
export function useRun() {
  const id = useRef(0)
  useEffect(() => {
    const counter = id
    return () => { counter.current++ }
  }, [])
  return useMemo(() => ({
    start: () => {
      const mine = ++id.current
      return (ms: number) => new Promise<void>((go) => setTimeout(() => { if (id.current === mine) go() }, ms))
    },
    stop: () => { id.current++ },
  }), [])
}

// src/app/kids/StoryParts.tsx
// What all princess stories share: the flow from place to place, choice cards, the frame with
// title and buttons, help after wrong answers and the "tap them all" endings.
"use client"

import { useState, type CSSProperties, type MouseEvent, type ReactNode } from "react"
import { shuffled } from "@/lib/kidsPuzzles"
import { useHelp } from "./help"
import { clipLength, fanfare, hush, note, say } from "./sound"
import type { Dress } from "./StoryFigures"
import { Cake, cardShadow } from "./StoryScenes"
import styles from "./kids.module.css"
import { HomeButton, STAR_PATH, SpeakButton, Stage, at, useRun } from "./ui"

export type StoryProps = {
  dress: Dress
  /** The story already has its star: same way, harder puzzles */
  hard: boolean
  onDone: () => void
  onHome: () => void
  onAgain: () => void
  /** Leads to the next story; missing on the last one */
  onNext?: () => void
}

/** Title, its colour and the colour around the stage */
export type Look = [string, string, string]

export const GLOW: CSSProperties = { boxShadow: "0 0 0 10px #ffc93c, 0 0 40px 14px #ffc93c" }
const HELP_AFTER = 2
const SCALE = [523, 587, 659, 698, 784, 880, 988, 1047]

export { shuffled }

export const right = () => [660, 880].forEach((f, i) => setTimeout(() => note(f, 0.3), i * 110))

/** Wrong answers only wobble; after two of them `help` shows the right one until `clear`. `glows` = it lights up at once, so Katja points it out */
export function useMisses(glows = true) {
  const [misses, setMisses] = useState(0)
  const miss = (e: MouseEvent<HTMLElement>, ...clips: string[]) => {
    e.currentTarget.animate(["0", "-14px", "14px", "-9px", "9px", "0"].map((x) => ({ translate: x })), 420)
    note(220, 0.16)
    setMisses((n) => n + 1)
    if (glows && misses + 1 >= HELP_AFTER) say("help-glow")
    else say("story-again", ...clips)
  }
  return { help: misses >= HELP_AFTER, miss, clear: () => setMisses(0) }
}

/**
 * Where the story is. The speaker button repeats what was said on arriving there.
 * `tips` = how to help the child at a place: a clip, null = the puzzle does it, missing = repeat the sentence.
 */
export function useStory<P extends string>(tips: Partial<Record<P, string | null>>, first: P, ...firstClips: string[]) {
  const [place, setPlace] = useState<P>(first)
  const [finished, setFinished] = useState(false)
  const [line, setLine] = useState(firstClips)
  const run = useRun()
  const tip = tips[place]
  useHelp(finished ? ["next-yellow"] : tip === null ? null : tip ? [tip] : line)
  const go = (next: P, ...clips: string[]) => {
    setLine(clips)
    setPlace(next)
    say(...clips)
  }
  return {
    place, finished, run, go,
    repeat: () => say(...line),
    /** Shows a place for a moment, then goes on */
    pass: async (over: P, ms: number, clips: string[], next: P, ...nextClips: string[]) => {
      const wait = run.start()
      go(over, ...clips)
      await wait(ms)
      go(next, ...nextClips)
    },
    finish: async (clip: string, onDone: () => void) => {
      const wait = run.start()
      setFinished(true)
      onDone()
      await wait(700)
      fanfare()
      setLine([clip])
      say(clip, "star")
    },
  }
}

/** At the end: a star, "again" and the way on (yellow) */
export function EndPanel({ top, again, next, onAgain, onNext }: { top: number; again: string; next: string; onAgain: () => void; onNext?: () => void }) {
  const main: CSSProperties = { height: 84, padding: "0 34px", borderRadius: 42, background: "#ffc93c", fontSize: 32, fontWeight: 700, whiteSpace: "nowrap" }
  return (
    <div style={{ ...at(140, top, 900), display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div className={styles.pop} style={{ padding: "10px 12px 10px 26px", borderRadius: 52, background: "#fff", display: "flex", alignItems: "center", gap: 18, boxShadow: cardShadow, pointerEvents: "auto" }}>
        <svg width="80" height="80" viewBox="0 0 24 24" role="img" aria-label="Stern"><path d={STAR_PATH} fill="#ffc93c" stroke="#f0b026" strokeWidth=".6" strokeLinejoin="round" /></svg>
        <button type="button" onClick={onAgain} style={onNext ? { ...main, background: "#efe0f5" } : main}>{again}</button>
        {onNext && <button type="button" onClick={onNext} style={main}>{next}</button>}
      </div>
    </div>
  )
}

export function StoryFrame({ look: [title, color, backdrop], endTitle, story, children, onHome, onAgain, onNext }: Pick<StoryProps, "onHome" | "onAgain" | "onNext"> & {
  look: Look
  endTitle: string
  story: { finished: boolean; repeat: () => void }
  children: ReactNode
}) {
  return (
    <Stage background="#f7dcec" backdrop={backdrop}>
      {children}
      <h1 aria-live="polite" style={{ ...at(140, 34, 900), textAlign: "center", fontSize: 44, lineHeight: 1.2, color, pointerEvents: "none" }}>
        {story.finished ? endTitle : title}
      </h1>
      <HomeButton onClick={() => { hush(); onHome() }} style={at(32, 20)} />
      <SpeakButton onClick={story.repeat} style={at(1064, 20)} />
      {story.finished && <EndPanel top={104} again="Noch mal spielen" next="Nächste Geschichte" onAgain={onAgain} onNext={onNext} />}
    </Stage>
  )
}

/** One star for every finished round */
export const Rounds = ({ done, of = 3 }: { done: number; of?: number }) => (
  <div style={{ ...at(490, 104, 200), display: "flex", justifyContent: "center", gap: 10 }}>
    {Array.from({ length: of }, (_, i) => <svg key={i} width="50" height="50" viewBox="0 0 24 24" aria-hidden="true"><path d={STAR_PATH} fill={i < done ? "#ffc93c" : "rgba(255,255,255,.7)"} /></svg>)}
  </div>
)

export type Option<T extends string> = { id: T; label: string; clip: string; color: string; picture: ReactNode; art?: ReactNode }

/** Two big pictures: one tap is enough. It says what was chosen, then goes there (a second tap goes at once). */
export function Choice<T extends string>({ options, onPick }: { options: Option<T>[]; onPick: (id: T) => void }) {
  const [chosen, setChosen] = useState<T | null>(null)
  const run = useRun()
  const choose = async (id: T, clip: string) => {
    const wait = run.start()
    if (chosen !== id) {
      setChosen(id)
      say(clip)
      await wait((await clipLength(clip)) * 1000 + 150)
    }
    run.stop()
    onPick(id)
  }
  return options.map(({ id, label, clip, color, picture, art }, i) => (
    <button key={id} type="button" aria-label={label} aria-pressed={chosen === id}
      onClick={() => void choose(id, clip)}
      style={{
        ...at(70 + i * 640, 150, 400, 430), borderRadius: 44, overflow: "hidden",
        boxShadow: chosen === id ? "0 0 0 12px #ffc93c, 0 0 40px 16px #ffc93c" : `0 0 0 9px #fff, ${cardShadow}`,
      }}>
      <svg width="400" height="430" viewBox="0 0 400 430" aria-hidden="true" style={at(0, 0)}>{picture}</svg>
      {art}
      <span style={{ ...at(75, 346, 250, 62), borderRadius: 31, background: color, color: "#fff", fontSize: 32, fontWeight: 700, lineHeight: "60px" }}>{label}</span>
    </button>
  ))
}

/** What was found, big in a white circle */
export function Found({ x, children }: { x: number; children: ReactNode }) {
  return (
    <div className={styles.pop} style={{ ...at(x, 330, 300, 300), borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center" }}>{children}</div>
  )
}

/** Tap all of them (lamps, guests, stars), each one sounds a note higher */
export function useAll(count: number, onAll: () => void) {
  const [done, setDone] = useState<number[]>([])
  const tap = (i: number) => {
    if (done.includes(i) || done.length >= count) return
    note(SCALE[done.length % SCALE.length], 0.4)
    setDone([...done, i])
    if (done.length + 1 === count) onAll()
  }
  return { done, tap }
}

export type Guest = { name: string; figure: ReactNode; x: number; y: number }

export function Cakes({ guests, onAll }: { guests: Guest[]; onAll: () => void }) {
  const { done, tap } = useAll(guests.length, onAll)
  return guests.map(({ name, figure, x, y }, i) => (
    <button key={name} type="button" aria-label={`Kuchen für ${name}`} aria-pressed={done.includes(i)} onClick={() => tap(i)}
      style={{ ...at(x, y, 170, 270), background: "transparent" }}>
      {figure}
      <span style={{ ...at(35, 170, 100, 90), borderRadius: 40, boxSizing: "border-box", display: "grid", placeItems: "center", ...(!done.includes(i) && { border: "5px dashed #c9487c", background: "rgba(255,255,255,.7)" }) }}>
        {done.includes(i) && <span className={styles.pop}><Cake size={104} /></span>}
      </span>
    </button>
  ))
}

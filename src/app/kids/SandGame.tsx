// src/app/kids/SandGame.tsx
// "Zahlen schreiben": the finger draws a digit into the wet sand, then as many crabs come out and
// are counted aloud, and a wave smooths the sand for the next number.
"use client"

import { useEffect, useState } from "react"
import { Animal } from "./Animals"
import { isNew, starClip, useHelp } from "./help"
import { clipLength, fanfare, note, preload, say } from "./sound"
import { Shell } from "./StoryWorlds"
import { Strip, Trace } from "./Trace"
import styles from "./kids.module.css"
import { HomeButton, INK, Levels, Scene, SpeakButton, Stage, at, useRun, type GameProps } from "./ui"

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
export const SAND_NUMBERS = [range(1, 5), range(6, 10), range(11, 20)]
const LABELS = ["1–5", "6–10", "11–20"]
const COUNT_MS = 850
const WAVE_MS = 1900

const GRAINS = [[80, 560], [230, 760], [990, 300], [1120, 520], [700, 780], [930, 770], [340, 300], [60, 330]]

/** Where the number is written */
function place(n: number) {
  if (n > 10) return { x: 440, y: 172, scale: 2.35 }
  return n === 10 ? { x: 268, y: 235, scale: 2.45 } : { x: 330, y: 172, scale: 3.6 }
}

/** Where crab `i` of `n` sits; more than ten come in rows of ten */
function crabAt(i: number, n: number) {
  if (n <= 5) return { x: i % 2 ? 1040 : 880, y: 232 + i * 104, scale: 0.95 }
  if (n <= 10) return { x: 910 + Math.floor(i / 5) * 150, y: 232 + (i % 5) * 100, scale: 0.76 }
  return { x: 345 + (i % 10) * 85, y: i < 10 ? 582 : 668, scale: 0.5 }
}

export function Crab({ number }: { number?: number }) {
  return (
    <>
      <path d="M-52 22l-22 14M-54 8l-26 2M52 22l22 14M54 8l26 2" stroke="#c8433a" strokeWidth="9" strokeLinecap="round" />
      <path d="M-50-10q-26-8-26-34M50-10q26-8 26-34" fill="none" stroke="#c8433a" strokeWidth="10" strokeLinecap="round" />
      <path d="M-76-40a20 20 0 1 1 16-30l-14 14 18 6a20 20 0 0 1-20 10zM76-40a20 20 0 1 0-16-30l14 14-18 6a20 20 0 0 0 20 10z" fill="#ee6352" />
      <ellipse rx="58" ry="40" fill="#ee6352" />
      <circle cx="-19" cy="-8" r="9" fill={INK} /><circle cx="19" cy="-8" r="9" fill={INK} />
      <circle cx="-22" cy="-11" r="3" fill="#fff" /><circle cx="16" cy="-11" r="3" fill="#fff" />
      <path d="M-13 10q13 12 26 0" fill="none" stroke={INK} strokeWidth="4.500" strokeLinecap="round" />
      <ellipse cx="-36" cy="7" rx="8" ry="5" fill="#ffb3a0" /><ellipse cx="36" cy="7" rx="8" ry="5" fill="#ffb3a0" />
      {number && (
        <g transform="translate(0 -62)">
          <circle r="29" fill="#fff" />
          <text y="12" textAnchor="middle" fontSize="35" fontWeight="700" fill="#1c5f86">{number}</text>
        </g>
      )}
    </>
  )
}

export function SandGame({ startLevel, stars, autoLevel, onDone, onHome }: GameProps) {
  const [level, setLevel] = useState(startLevel)
  const [index, setIndex] = useState(0)
  const [crabs, setCrabs] = useState(0)
  const [wave, setWave] = useState(false)
  /** How often each number was written: the help gets less each time */
  const [written, setWritten] = useState<Record<number, number>>({})
  const [round, setRound] = useState(0)
  const run = useRun()
  const numbers = SAND_NUMBERS[level]
  const won = index >= numbers.length
  const n = numbers[Math.min(index, numbers.length - 1)]
  const last = level === SAND_NUMBERS.length - 1

  useEffect(() => {
    preload(["super", "trace-crabs", ...Array.from({ length: SAND_NUMBERS[level].at(-1)! }, (_, i) => `n${i + 1}`)])
  }, [level])

  useHelp(won ? ["next-yellow"] : null) // the rest is up to Trace

  const start = (next: number) => {
    run.stop()
    setLevel(next)
    setIndex(0)
    setCrabs(0)
    setWave(false)
    setRound((r) => r + 1)
    say("trace", `n${SAND_NUMBERS[next][0]}`)
  }

  const finish = async () => {
    const wait = run.start()
    await wait(500)
    if (isNew("trace-crabs")) {
      say("trace-crabs")
      await wait((await clipLength("trace-crabs")) * 1000 + 100)
    }
    // Above ten the first row comes all at once: ten, eleven, twelve …
    for (let i = n > 10 ? 10 : 1; i <= n; i++) {
      setCrabs(i)
      note(440 + (i % 10) * 30, 0.1)
      say(`n${i}`)
      await wait(i === 10 && n > 10 ? 1100 : COUNT_MS)
    }
    await wait(700)
    setWritten((w) => ({ ...w, [n]: (w[n] ?? 0) + 1 }))
    if (index === numbers.length - 1) {
      setIndex(numbers.length)
      fanfare()
      say("super", ...starClip(stars, level))
      onDone(level)
      return
    }
    setWave(true)
    await wait(WAVE_MS / 2)
    setCrabs(0)
    setIndex(index + 1)
    await wait(WAVE_MS / 2)
    setWave(false)
    say(`n${numbers[index + 1]}`)
  }

  return (
    <Stage background="#f6dfa4" backdrop="linear-gradient(#aee3f5 50%, #efd390 50%)">
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#aee3f5" />
        <path d="M0 50h1180v120H0z" fill="#3fa7d6" />
        <path d="M0 76q150-20 300 0t300 0 300 0 300 0v80H0z" fill="#63bfe3" />
        <path d="M0 108q120-20 260 4t300-6 320 8 300-10v640H0z" fill="#fff" />
        <path d="M0 124q120-20 260 4t300-6 320 8 300-10v700H0z" fill="#f6dfa4" />
        <path d="M0 640q300-60 620 0t560-20v200H0z" fill="#efd390" />
        {GRAINS.map(([x, y]) => (
          <g key={x} fill="#dcb86f"><circle cx={x} cy={y} r="4" /><circle cx={x + 16} cy={y + 9} r="3" /><circle cx={x - 10} cy={y + 14} r="2.500" /></g>
        ))}
        <g transform="translate(222 690) rotate(-14) scale(.8)"><Shell size={74} /></g>
      </Scene>
      <h1 className={styles.srOnly}>Zahlen schreiben</h1>
      <Animal kind="seal" wears={won ? "crown" : undefined} width={200} style={at(36, 440)} />

      <Trace key={`${round}-${n}`} text={String(n)} look="sand" help={written[n] ?? 0} onDone={finish}
        {...place(n)} />
      <svg width="1180" height="820" aria-hidden="true" style={{ ...at(0, 0), pointerEvents: "none" }}>
        {range(1, crabs).map((i) => {
          const c = crabAt(i - 1, n)
          return (
            <g key={i} transform={`translate(${c.x} ${c.y}) scale(${c.scale})`}><g className={styles.pop}><Crab number={i} /></g></g>
          )
        })}
        {wave && (
          <g className={styles.wave} style={{ animationDuration: `${WAVE_MS}ms` }}>
            <path d="M0 830q150-50 300-6t300-6 300 8 280-14v900H0z" fill="#fff" />
            <path d="M0 852q150-50 300-6t300-6 300 8 280-14v900H0z" fill="#63bfe3" />
          </g>
        )}
      </svg>

      <HomeButton onClick={onHome} style={at(28, 28)} />
      <SpeakButton onClick={() => say(...(won ? ["next-yellow"] : ["trace", `n${n}`, "trace-start"]))} style={at(1064, 28)} />
      <Levels labels={LABELS} names={LABELS.map((l) => `Zahlen ${l}`)} level={level} stars={stars} onPick={start} width={122} fontSize={28}
        style={at(28, 724)} on={["#1c5f86", "#fff"]} off={["#fff", INK]} />
      {won ? (
        <button type="button" onClick={() => start(autoLevel && !last ? level + 1 : level)}
          style={{ ...at(890, 716, 262, 84), borderRadius: 42, background: "#ffc93c", fontSize: 32, fontWeight: 700 }}>
          {autoLevel && !last ? "Weiter" : "Noch mal"}
        </button>
      ) : (
        <Strip items={numbers.map(String)} now={index} width={660} style={at(492, 720)} />
      )}
    </Stage>
  )
}

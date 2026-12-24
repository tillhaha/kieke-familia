// src/app/kids/NumbersGame.tsx
// Dice path up to 10/20/30/40/50: roll, the baby seal hops on and every number is said aloud.
// From 30 on there are two dice (adding), rows of ten each have their own colour.
"use client"

import { useEffect, useState } from "react"
import { Animal } from "./Animals"
import { fanfare, note, preload, say } from "./sound"
import styles from "./kids.module.css"
import { HomeButton, INK, Levels, Scene, SpeakButton, Stage, at, useRun, type GameProps } from "./ui"

const GOALS = [10, 20, 30, 40, 50]
const TENS = ["#ffffff", "#ffe9a3", "#ffd2df", "#cdf3d8", "#e4d3f7"]
const ROW_GAP = [270, 154, 200, 150, 118]

function board(level: number) {
  const goal = GOALS[level]
  const big = level < 2
  const cols = big ? 5 : 10
  const w = big ? 132 : 78
  const h = big ? 74 : 54
  const seal = big ? 84 : 62
  const bottom = level === 0 ? 650 : 730
  const cells = Array.from({ length: goal }, (_, i) => {
    const row = Math.floor(i / cols)
    const k = i % cols
    const col = row % 2 ? cols - 1 - k : k // the path winds back and forth
    return { x: big ? 95 + col * 172 : 52 + col * 87, y: bottom - row * ROW_GAP[level] + (col % 2 ? 8 : -8) }
  })
  const sealAt = (n: number) => {
    const c = cells[n - 1]
    return `translate(${c.x - seal / 2}px, ${c.y - h / 2 - seal * (big ? 0.98 : 0.92)}px)`
  }
  return { goal, big, w, h, seal, cells, sealAt }
}

const PIPS: [number, number, (d: number) => boolean][] = [
  [45, 45, (d) => d > 1], [125, 45, (d) => d > 3], [45, 85, (d) => d === 6], [85, 85, (d) => d % 2 === 1],
  [125, 85, (d) => d === 6], [45, 125, (d) => d > 3], [125, 125, (d) => d > 1],
]

function Die({ value, left }: { value: number; left: number }) {
  return (
    <div style={{ ...at(left, 452, 98, 98), borderRadius: 26, background: "#fff", boxShadow: "0 8px 0 #a9d8ec" }}>
      <svg width="98" height="98" viewBox="0 0 170 170" role="img" aria-label={`Würfel: ${value}`}>
        {PIPS.map(([x, y, on]) => on(value) && <circle key={`${x}-${y}`} cx={x} cy={y} r="16" fill={INK} />)}
      </svg>
    </div>
  )
}

const rollDie = () => 1 + Math.floor(Math.random() * 6)
/** Long enough to hear the number before the next hop */
const hopTime = (n: number) => (n <= 12 ? 800 : n <= 20 ? 950 : 1200)

export function NumbersGame({ startLevel, stars, autoLevel, timeUp, onDone, onHome }: GameProps) {
  const [level, setLevel] = useState(startLevel)
  const [pos, setPos] = useState(1)
  const [dice, setDice] = useState<[number, number]>([5, 2])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("Würfel einmal!")
  const run = useRun()
  const { goal, big, w, h, seal, cells, sealAt } = board(level)
  const two = level >= 2
  const won = pos >= goal
  const last = level === GOALS.length - 1

  useEffect(() => {
    preload(["numbers-done", "numbers-again", ...Array.from({ length: goal }, (_, i) => `n${i + 1}`)])
  }, [goal])

  const start = (next: number) => {
    run.stop()
    setLevel(next)
    setPos(1)
    setBusy(false)
    setMessage("Würfel einmal!")
    say(next >= 2 ? "numbers-two" : "numbers")
  }

  const roll = async () => {
    if (busy) return
    if (won) {
      if (timeUp) onHome()
      else start(autoLevel && !last ? level + 1 : level)
      return
    }
    const thrown: [number, number] = [rollDie(), rollDie()]
    const steps = two ? thrown[0] + thrown[1] : thrown[0]
    const wait = run.start()
    note(300, 0.08)
    setDice(thrown)
    setBusy(true)
    setMessage(two ? `${thrown[0]} und ${thrown[1]} sind ${steps}` : "Zähl mit!")
    await wait(two ? 1500 : 800)
    let n = pos
    for (let i = 0; i < steps && n < goal; i++) {
      n++
      setPos(n)
      say(`n${n}`)
      await wait(hopTime(n))
    }
    setBusy(false)
    if (n >= goal) {
      setMessage("Bei Mama! Hurra!")
      fanfare()
      say("numbers-done")
      onDone(level)
    } else {
      setMessage("Noch einmal!")
    }
  }

  return (
    <Stage background="#43a7d1" backdrop="linear-gradient(90deg, #43a7d1 50%, #d7f2ff 50%)">
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#4db4dd" />
        <path d="M0 90q150-40 300 0t300 0 300 0 300 0v730H0z" fill="#43a7d1" />
        <path d="M910 0h270v820H910q-30-200 0-400t0-420z" fill="#d7f2ff" />
        <path d={`M${cells.map((c) => `${c.x} ${c.y}`).join(" L")}`} fill="none" stroke="#bfe9fa" strokeWidth="9" strokeDasharray="1 20" strokeLinecap="round" />
      </Scene>
      <h1 className={styles.srOnly}>Zahlenweg</h1>
      <Levels labels={GOALS} names={GOALS.map((g) => `Bis ${g}`)} level={level} stars={stars} onPick={start} width={112}
        style={at(36, 24)} on={["#1c5f86", "#fff"]} off={["#d7f2ff", INK]} />

      {cells.map((c, i) => (
        <div key={i} style={{
          ...at(c.x - w / 2, c.y - h / 2, w, h), borderRadius: "48% 52% 46% 54% / 55% 50% 50% 45%",
          background: TENS[Math.floor(i / 10)], boxShadow: "0 9px 0 #2c86b0", display: "flex", alignItems: "center",
          justifyContent: "center", fontSize: big ? 40 : 30, lineHeight: 1, fontWeight: 700,
        }}>{i + 1}</div>
      ))}
      <div style={{ ...at(0, 0), transform: sealAt(goal) }}><Animal kind="seal" wears="bow" width={seal} /></div>
      <div className={styles.hop} style={{ ...at(0, 0), transform: sealAt(pos) }}><Animal kind="seal" width={seal} /></div>

      <div style={{ ...at(944, 28, 204), display: "flex", justifyContent: "space-between" }}>
        <HomeButton onClick={onHome} />
        <SpeakButton onClick={() => say(two ? "numbers-two" : "numbers")} />
      </div>
      <div style={{ ...at(944, 160, 204), textAlign: "center", fontSize: 140, lineHeight: 1.1, fontWeight: 700, color: "#1c5f86" }}>{pos}</div>
      <p aria-live="polite" style={{ ...at(944, 340, 204), textAlign: "center", fontSize: 26, lineHeight: 1.3 }}>{message}</p>
      <Die value={dice[0]} left={two ? 944 : 997} />
      {two && <Die value={dice[1]} left={1050} />}
      <button type="button" onClick={roll} disabled={busy}
        style={{ ...at(944, 592, 204, 92), borderRadius: 46, background: "#ffc93c", fontSize: 30, fontWeight: 700, opacity: busy ? 0.6 : 1 }}>
        {!won ? "Würfeln" : timeUp ? "Fertig" : autoLevel && !last ? "Weiter" : "Noch mal"}
      </button>
      <button type="button" onClick={() => start(level)}
        style={{ ...at(944, 708, 204, 64), borderRadius: 32, background: "#1c5f86", color: "#fff", fontSize: 22, fontWeight: 700 }}>
        Von vorn
      </button>
    </Stage>
  )
}

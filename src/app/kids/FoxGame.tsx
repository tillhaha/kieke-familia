// src/app/kids/FoxGame.tsx
// First programming: lay arrows, press go, the fox walks them. Boards are generated per level
// (src/lib/kidsFox.ts), so every round is a new puzzle.
"use client"

import { useEffect, useState } from "react"
import { FOX_COLS, FOX_ROWS, FOX_SLOTS, newFoxBoard, runFox, type Arrow, type Cell, type FoxBoard } from "@/lib/kidsFox"
import { Animal } from "./Animals"
import { isNew, starClip, useHelp } from "./help"
import { fanfare, note, preload, say } from "./sound"
import styles from "./kids.module.css"
import { HomeButton, Icon, INK, Levels, Scene, SpeakButton, Stage, Tree, at, useRun, type GameProps } from "./ui"

const SIZE = 128
const X = (c: Cell) => 25 + c[0] * SIZE
const Y = (c: Cell) => 152 + c[1] * SIZE
const LEVELS = [1, 2, 3, 4, 5]

const ARROWS: { key: Arrow; label: string; turn: number; color: string; x: number; y: number }[] = [
  { key: "U", label: "Nach oben", turn: 0, color: "#3b6fc4", x: 877, y: 146 },
  { key: "L", label: "Nach links", turn: -90, color: "#8a4fc0", x: 749, y: 274 },
  { key: "R", label: "Nach rechts", turn: 90, color: "#c2473a", x: 1005, y: 274 },
  { key: "D", label: "Nach unten", turn: 180, color: "#a85f0c", x: 877, y: 402 },
]
const arrowOf = (key: Arrow) => ARROWS.find((a) => a.key === key)!

function ArrowIcon({ turn, size }: { turn: number; size: number }) {
  return (
    <span style={{ display: "flex", transform: `rotate(${turn}deg)` }}>
      <Icon size={size} stroke={3.4}><path d="M12 20V5M5 11l7-7 7 7" /></Icon>
    </span>
  )
}

const ask = (b: FoxBoard) => (b.apple ? "Hol erst den Apfel!" : "Wie kommt der Fuchs nach Hause?")
const flowers: [number, number, string][] = [[60, 800, "#ffc93c"], [650, 795, "#ffc93c"], [30, 760, "#f58fb4"], [672, 752, "#f58fb4"]]

export function FoxGame({ startLevel, stars, autoLevel, onDone, onHome }: GameProps) {
  const [level, setLevel] = useState(startLevel)
  const [board, setBoard] = useState(() => newFoxBoard(startLevel))
  const [program, setProgram] = useState<Arrow[]>([])
  const [fox, setFox] = useState<Cell>(board.start)
  const [step, setStep] = useState(-1)
  const [bump, setBump] = useState(false)
  const [hasApple, setHasApple] = useState(false)
  const [state, setState] = useState<"plan" | "walk" | "won">("plan")
  const [message, setMessage] = useState(ask(board))
  /** The last way was wrong: the button that takes arrows back lights up */
  const [failed, setFailed] = useState(false)
  const run = useRun()

  useEffect(() => preload(["fox-arrow", "fox-then", "fox-go", "fox-bump", "fox-short", "fox-undo", "fox-done", "fox-apple-missing"]), [])
  useHelp(state === "walk" ? null : state === "won" ? ["next-yellow"] : failed ? ["fox-undo"] : [program.length ? "fox-go" : "fox-arrow"])

  const back = (b: FoxBoard) => {
    setFox(b.start)
    setStep(-1)
    setBump(false)
    setHasApple(false)
  }
  const start = (next: number) => {
    run.stop()
    const b = newFoxBoard(next)
    setLevel(next)
    setBoard(b)
    setProgram([])
    setFailed(false)
    setState("plan")
    setMessage(ask(b))
    back(b)
    say(b.apple ? "fox-apple" : "fox")
  }
  const change = (next: Arrow[]) => {
    if (state !== "plan" || next.length > FOX_SLOTS) return
    note(600, 0.1)
    if (!program.length && next.length && isNew("fox-then")) say("fox-then")
    setProgram(next)
    setFailed(false)
  }

  const go = async () => {
    if (state === "won") {
      start(autoLevel ? Math.min(level + 1, LEVELS.length - 1) : level)
      return
    }
    if (state === "walk" || !program.length) return
    const wait = run.start()
    setState("walk")
    setFailed(false)
    setMessage("Der Fuchs läuft los …")
    await wait(300)
    const result = runFox(board, program)
    let apple = false
    for (const [i, s] of result.steps.entries()) {
      const picked = !!board.apple && s.hasApple && !apple
      if (picked) apple = true
      note(s.hit ? 170 : picked ? 880 : 420 + i * 40, 0.2)
      setStep(i)
      setFox(s.at)
      setBump(s.hit)
      setHasApple(!!board.apple && s.hasApple)
      await wait(560)
    }
    if (result.solved) {
      setStep(-1)
      setBump(false)
      setState("won")
      setMessage("Zu Hause! Toll gemacht!")
      fanfare()
      say("fox-done", ...starClip(stars, level))
      onDone(level)
      return
    }
    const [text, clip] = result.steps.some((s) => s.hit) ? ["Da geht es nicht durch!", "fox-bump"]
      : result.hasApple ? ["Der Fuchs ist noch nicht zu Hause!", "fox-short"] : ["Der Apfel fehlt noch!", "fox-apple-missing"]
    setMessage(text)
    say(clip, ...(isNew("fox-undo") ? ["fox-undo"] : []))
    setFailed(true)
    await wait(1300)
    back(board)
    setState("plan")
  }

  return (
    <Stage background="#2f9468" backdrop="linear-gradient(90deg, #58b57c 50%, #fff0d2 50%)">
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#2f9468" />
        {[210, 290, 380, 470, 560, 640].map((x) => <Tree key={x} x={x} y={136} scale={0.8} light="#226f53" dark="#1b5f46" />)}
        <path d="M0 118h690v702H0z" fill="#58b57c" />
        <path d="M0 740q90-60 180-20t180 0 170 0 160 10v90H0z" fill="#226f53" />
        {flowers.map(([x, y, c]) => <g key={x} transform={`translate(${x} ${y})`}><circle r="11" fill={c} /><circle r="4" fill="#fff" /></g>)}
        <path d="M690 0h490v820H690z" fill="#fff0d2" />
        {Array.from({ length: FOX_COLS * FOX_ROWS }, (_, i) => [i % FOX_COLS, Math.floor(i / FOX_COLS)] as const).map((c) => (
          <rect key={`${c}`} x={X(c) + 4} y={Y(c) + 4} width={SIZE - 8} height={SIZE - 8} rx="26" fill={(c[0] + c[1]) % 2 ? "#a6dba0" : "#95d192"} />
        ))}
        {board.pond && (
          <g transform={`translate(${X(board.pond) + 64} ${Y(board.pond) + 66})`}>
            <ellipse rx="50" ry="36" fill="#4db4dd" />
            <path d="M-28-8h24M2 12h22" stroke="#d7f2ff" strokeWidth="5" strokeLinecap="round" />
          </g>
        )}
        {board.walls.map((c) => <Tree key={`${c}`} x={X(c) + 64} y={Y(c) + 118} scale={0.72} />)}
        <g transform={`translate(${X(board.goal)} ${Y(board.goal)})`}>
          <path d="M10 122q0-112 54-112t54 112z" fill="#8a5a36" />
          <path d="M26 122q0-88 38-88t38 88z" fill="#4a2b1c" />
        </g>
        {board.apple && !hasApple && (
          <g transform={`translate(${X(board.apple)} ${Y(board.apple)})`}>
            <path d="M64 46c-10-12-38-8-38 20 0 24 18 42 30 42 5 0 5-3 8-3s3 3 8 3c12 0 30-18 30-42 0-28-28-32-38-20z" fill="#e23b4e" />
            <path d="M64 46q-2-14 6-22" fill="none" stroke="#7a4a2b" strokeWidth="6" strokeLinecap="round" />
            <path d="M70 32q14-14 28-4-12 16-28 4z" fill="#3aa978" />
            <circle cx="44" cy="62" r="6" fill="#fff" />
          </g>
        )}
      </Scene>
      <h1 className={styles.srOnly}>Fuchs im Wald</h1>
      <div style={at(X(board.goal) + 30, Y(board.goal) + 38)}><Animal kind="fox" wears="bow" width={68} /></div>
      <div className={styles.walk} style={{ ...at(0, 0), transform: `translate(${X(fox) + 17}px, ${Y(fox) + 10}px) rotate(${bump ? 12 : 0}deg)` }}>
        <Animal kind="fox" width={94} />
      </div>
      <HomeButton onClick={onHome} style={at(28, 22)} />
      <Levels labels={LEVELS} names={LEVELS.map((n) => `Stufe ${n}`)} level={level} stars={stars} onPick={start}
        style={at(105, 716)} on={["#fff0d2", INK]} off={["#17654b", "#fff"]} />

      <SpeakButton onClick={() => say(board.apple ? "fox-apple" : "fox")} style={at(1064, 28)} />
      <p aria-live="polite" style={{ ...at(724, 40, 320), fontSize: 28, lineHeight: 1.35, fontWeight: 700 }}>{message}</p>
      {ARROWS.map((a) => (
        <button key={a.key} type="button" aria-label={a.label} onClick={() => change([...program, a.key])}
          style={{ ...at(a.x, a.y, 116, 116), borderRadius: 32, background: a.color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ArrowIcon turn={a.turn} size={64} />
        </button>
      ))}
      <div style={{ ...at(724, 556, 424), display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        {Array.from({ length: FOX_SLOTS }, (_, i) => {
          const a = program[i] && arrowOf(program[i])
          return (
            <div key={i} style={{
              height: 66, borderRadius: 20, boxSizing: "border-box", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
              background: a ? a.color : "transparent", border: i === step ? `6px solid ${INK}` : a ? "none" : "4px dashed #c9a868",
            }}>{a && <ArrowIcon turn={a.turn} size={42} />}</div>
          )
        })}
      </div>
      <button type="button" aria-label="Letzten Pfeil wegnehmen" onClick={() => change(program.slice(0, -1))}
        style={{ ...at(724, 722, 130, 76), borderRadius: 38, background: "#e6cfa3", display: "flex", alignItems: "center", justifyContent: "center", ...(failed && { boxShadow: "0 0 0 8px #ffc93c" }) }}>
        <Icon size={44}><path d="M8 5L3 10l5 5M3 10h11a6 6 0 0 1 0 11h-3" /></Icon>
      </button>
      <button type="button" onClick={go} disabled={state === "walk"} style={{
        ...at(870, 722, 278, 76), borderRadius: 38, background: state === "won" ? "#ffc93c" : "#17654b", color: state === "won" ? INK : "#fff", fontSize: 32, fontWeight: 700,
        display: "flex", alignItems: "center", justifyContent: "center", gap: 14, opacity: state === "walk" ? 0.6 : 1,
      }}>
        <Icon size={36}><path d="M7 4l13 8-13 8z" fill="currentColor" /></Icon>
        {state !== "won" ? "Los" : "Weiter"}
      </button>
    </Stage>
  )
}

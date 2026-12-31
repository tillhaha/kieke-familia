// src/app/kids/YogaGame.tsx
// Yoga with Mila: choose an exercise, then join in. Mila shows it while Katja says what to do and
// counts; nothing has to be tapped until the end. One star per exercise (= level).
"use client"

import { useEffect, useRef, useState } from "react"
import { YOGA, YOGA_ORDER, countAt, speech } from "@/lib/kidsYoga"
import { starClip, useHelp } from "./help"
import { fanfare, hush, preload, say } from "./sound"
import { EndPanel } from "./StoryParts"
import styles from "./kids.module.css"
import { HomeButton, INK, Icon, RoundButton, STAR_PATH, SpeakButton, Stage, at, type GameProps } from "./ui"
import { YOGA_SCENES } from "./YogaScenes"

const GRASS = "#8fd19a"
/** Picture of an exercise on the choice screen */
const CARD = { width: 250, height: 174 }

function Exercise({ level, onFinish, onBack, onAgain, onNext }: { level: number; onFinish: () => void; onBack: () => void; onAgain: () => void; onNext?: () => void }) {
  const key = YOGA_ORDER[level]
  const move = YOGA[key]
  const [time, setTime] = useState(0)
  const finished = time >= move.seconds
  const finish = useRef(onFinish)
  useEffect(() => { finish.current = onFinish })
  useHelp(finished && onNext ? ["next-yellow"] : null)

  useEffect(() => {
    const lines = speech(move)
    let now = 0
    let next = 0
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(t) {
      // A tablet that was put aside goes on where it was
      const before = now
      now += Math.min(Math.max(0, t - last) / 1000, 0.1)
      last = t
      if (next < lines.length && lines[next].at <= now) say(lines[next++].clip)
      if (before < move.seconds && now >= move.seconds) finish.current()
      setTime(now)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [move])

  const step = move.steps.findLast((s) => s.at <= time) ?? move.steps[0]
  const count = countAt(move, time)
  return (
    <Stage background={GRASS}>
      {YOGA_SCENES[key](time)}
      <h1 style={{ ...at(190, 30, 800), textAlign: "center", fontSize: 54, lineHeight: 1.2, color: key === "star" ? "#fff" : INK }}>{finished ? "Super gemacht!" : move.name}</h1>
      <RoundButton label="Andere Übung" onClick={onBack} style={at(32, 28)}>
        <Icon><path d="M20 12H5M11 5l-7 7 7 7" /></Icon>
      </RoundButton>
      <SpeakButton onClick={() => (finished ? say("yoga-done") : say(step.clip))} style={at(1064, 28)} />
      {count > 0 && (
        <div key={count} className={styles.pop} style={{ ...at(880, 250, 150, 150), borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", fontSize: 92, fontWeight: 700, lineHeight: 1 }}>{count}</div>
      )}
      {finished
        ? <EndPanel top={710} again="Noch mal" next="Nächste Übung" onAgain={onAgain} onNext={onNext} />
        : <p aria-live="polite" style={{ ...at(90, 758, 1000, 48), borderRadius: 24, background: "rgba(255,255,255,.92)", fontSize: 26, lineHeight: "46px", textAlign: "center" }}>{step.say}</p>}
    </Stage>
  )
}

export function YogaGame({ startLevel, stars, autoLevel, onDone, onHome }: GameProps) {
  const [level, setLevel] = useState(startLevel)
  /** Counts the exercises done, so "again" starts afresh; 0 = choosing */
  const [round, setRound] = useState(0)

  useEffect(() => preload(["yoga-done", "yoga-which", ...YOGA_ORDER.map((k) => YOGA[k].steps[0].clip), ...speech(YOGA.tree).map((s) => s.clip)]), [])
  useHelp(round ? null : ["yoga-which"])

  const begin = (l: number) => {
    hush()
    preload(speech(YOGA[YOGA_ORDER[l]]).map((s) => s.clip))
    setLevel(l)
    setRound((r) => r + 1)
  }

  if (round) {
    return (
      <Exercise key={round} level={level} onAgain={() => begin(level)}
        onNext={autoLevel && level + 1 < YOGA_ORDER.length ? () => begin(level + 1) : undefined}
        onBack={() => {
          setRound(0)
          say("yoga-which")
        }}
        onFinish={() => {
          fanfare()
          say("yoga-done", ...starClip(stars, level))
          onDone(level)
        }} />
    )
  }
  return (
    <Stage background="#d6f0dc" backdrop={`linear-gradient(#d6f0dc 50%, ${GRASS} 50%)`}>
      <svg width="1180" height="820" viewBox="0 0 1180 820" aria-hidden="true" style={at(0, 0)}><path d="M0 660q300-60 620-14t560-10v184H0z" fill={GRASS} /></svg>
      <h1 style={{ ...at(140, 40, 900), textAlign: "center", fontSize: 44, lineHeight: 1.2 }}>Welche Übung machen wir?</h1>
      <HomeButton onClick={() => { hush(); onHome() }} style={at(32, 28)} />
      <SpeakButton onClick={() => say("yoga-which")} style={at(1064, 28)} />
      {YOGA_ORDER.map((key, i) => {
        const { name, still } = YOGA[key]
        const now = i === level
        return (
          <button key={key} type="button" aria-label={stars.includes(i) ? `${name}, geschafft` : name} onClick={() => begin(i)}
            style={{ ...at(52 + (i % 4) * 272, 150 + Math.floor(i / 4) * 316, 260, 290), borderRadius: 34, background: now ? "#ffc93c" : "#fff", boxShadow: "0 6px 0 rgba(43,26,61,.16)" }}>
            <span aria-hidden="true" style={{ ...at(5, 5, CARD.width, CARD.height + 42), borderRadius: 29, overflow: "hidden", background: GRASS }}>
              <span style={{ ...at(-28, 0, 1180, 820), transform: `scale(${(CARD.height + 42) / 820})`, transformOrigin: "0 0" }}>{YOGA_SCENES[key](still)}</span>
            </span>
            <span style={{ ...at(0, 230, 260), textAlign: "center", fontSize: 27, fontWeight: 700, lineHeight: 1.5, color: INK }}>{name}</span>
            {stars.includes(i) && (
              <svg width="58" height="58" viewBox="0 0 24 24" aria-hidden="true" style={at(212, -18)}><path d={STAR_PATH} fill="#ffc93c" stroke={INK} strokeWidth="1.200" strokeLinejoin="round" /></svg>
            )}
          </button>
        )
      })}
    </Stage>
  )
}

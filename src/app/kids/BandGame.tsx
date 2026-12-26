// src/app/kids/BandGame.tsx
// Animal band: level 0 = free play (every animal is a looping instrument), levels 1–3 = play
// back a tune of 2, 3 or 4 notes. Two right answers in a row finish a level.
"use client"

import { useEffect, useRef, useState } from "react"
import type { KidsAnimal } from "@/lib/kidsTypes"
import { Animal } from "./Animals"
import { isNew, starClip, useHelp } from "./help"
import { VOICE, bass, bell, drum, fanfare, hush, preload, rattle, say, sing } from "./sound"
import styles from "./kids.module.css"
import { HomeButton, INK, Icon, Levels, RoundButton, Scene, SpeakButton, Stage, at, useRun, type GameProps } from "./ui"

const BAND: { kind: KidsAnimal; name: string; color: string; wears?: "crown" | "bow"; play: () => void }[] = [
  { kind: "chick", name: "Trommel", color: "#ffc93c", play: drum },
  { kind: "fawn", name: "Rassel", color: "#f58e3c", play: rattle },
  { kind: "bunny", name: "Glocken", color: "#f58fb4", wears: "crown", play: () => bell(784) },
  { kind: "seal", name: "Bass", color: "#6cc6ea", play: () => bass(131) },
  { kind: "kitten", name: "Gesang", color: "#b98ae0", wears: "bow", play: () => sing(494, 0.5) },
]
const NAMES = ["Frei", "2 Töne", "3 Töne", "4 Töne"]
const TITLE = "Tierkinder-Band"
const BELLS = [784, 0, 988, 0, 1175, 0, 988, 0, 880, 0, 1047, 0, 1319, 0, 1047, 0]
const SONG = [392, 0, 0, 494, 0, 0, 587, 0, 440, 0, 0, 523, 0, 494, 440, 0]
const BEAT_MS = 150

function playBeat(on: boolean[], b: number) {
  if (on[0] && (b % 4 === 0 || b === 10)) drum()
  if (on[1] && b % 2 === 0) rattle()
  if (on[2] && BELLS[b]) bell(BELLS[b])
  if (on[3] && b % 2 === 0) bass(b < 8 ? 98 : 110)
  if (on[4] && SONG[b]) sing(SONG[b])
}

function newTune(length: number): number[] {
  const tune: number[] = []
  while (tune.length < length) {
    const i = Math.floor(Math.random() * BAND.length)
    if (i !== tune[tune.length - 1]) tune.push(i)
  }
  return tune
}

/** Sentences before the tune is played, and how long they take */
const INTRO_MS = { band: 3200, "band-again": 1500, "band-wait": 2700 }
const NOBODY = BAND.map(() => false)

export function BandGame({ startLevel, stars, autoLevel, onDone, onHome }: GameProps) {
  const [level, setLevel] = useState(startLevel)
  const [on, setOn] = useState(NOBODY)
  const [beat, setBeat] = useState(0)
  const [tune, setTune] = useState<number[]>([])
  const [hits, setHits] = useState(0)
  const [wins, setWins] = useState(0)
  const [lit, setLit] = useState(-1)
  const [turn, setTurn] = useState<"idle" | "listen" | "play" | "right">("idle")
  const [message, setMessage] = useState(TITLE)
  const run = useRun()
  const playing = on.some(Boolean)

  useEffect(() => preload([VOICE, "band-more", "band-all", "band-wait", "band-your-turn"]), [])

  // Free play: a 16-step loop as long as at least one animal is on
  const beatRef = useRef(0)
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => {
      playBeat(on, beatRef.current)
      setBeat(beatRef.current)
      beatRef.current = (beatRef.current + 1) % 16
    }, BEAT_MS)
    return () => clearInterval(timer)
  }, [on, playing])

  const present = async (next: number[], intro?: keyof typeof INTRO_MS) => {
    const wait = run.start()
    setTune(next)
    setHits(0)
    setLit(-1)
    setTurn("listen")
    setMessage("Hör gut zu!")
    if (intro) say(intro)
    await wait(intro ? INTRO_MS[intro] : 500)
    for (const i of next) {
      BAND[i].play()
      setLit(i)
      await wait(500)
      setLit(-1)
      await wait(250)
    }
    setTurn("play")
    setMessage("Jetzt du!")
    say("band-your-turn")
  }

  // Opened on a level with a tune: play it without being asked
  const opening = useRef(() => { if (startLevel) void present(newTune(startLevel + 1), "band") })
  useEffect(() => {
    const timer = setTimeout(opening.current, 200)
    return () => clearTimeout(timer)
  }, [])

  useHelp(level ? (turn === "play" ? ["band-your-turn"] : null) : !playing ? ["band-free"] : on.every(Boolean) ? null : ["band-more"], 2)

  const start = (next: number) => {
    run.stop()
    hush()
    setLevel(next)
    setOn(NOBODY)
    setWins(0)
    setLit(-1)
    setTune([])
    if (next) void present(newTune(next + 1), "band")
    else {
      setTurn("idle")
      setMessage(TITLE)
      say("band-free")
    }
  }

  const answer = async (i: number) => {
    if (turn === "listen" && isNew("band-wait")) return void present(tune, "band-wait")
    if (turn !== "play") return
    hush()
    const wait = run.start()
    BAND[i].play()
    setLit(i)
    if (i !== tune[hits]) {
      setTurn("listen")
      setMessage("Hör noch mal!")
      await wait(700)
      void present(tune, "band-again")
      return
    }
    setHits(hits + 1)
    if (hits + 1 < tune.length) {
      await wait(260)
      setLit(-1)
      return
    }
    const finished = wins + 1 >= 2
    setTurn("right")
    setMessage("Super!")
    setWins(finished ? 0 : wins + 1)
    if (finished) onDone(level)
    await wait(350)
    setLit(-1)
    fanfare()
    const star = finished ? starClip(stars, level) : []
    say("super", ...star)
    await wait(star.length ? 4600 : 1900)
    if (finished && autoLevel && level < NAMES.length - 1) start(level + 1)
    else void present(newTune(level + 1))
  }

  const tap = (i: number) => {
    if (level) {
      void answer(i)
      return
    }
    const next = on.map((v, k) => (k === i ? !v : v))
    // Every tap is heard at once: the first animal starts the loop, the others join in
    if (!playing) {
      playBeat(next, 0)
      setBeat(0)
      beatRef.current = 1
    } else if (next[i]) BAND[i].play()
    setOn(next)
    // Free play has no goal — the star is for getting the whole band together
    if (next.every(Boolean)) {
      say("band-all", ...starClip(stars, 0))
      onDone(0)
    }
  }

  const active = (i: number) => (level ? lit === i : on[i])
  return (
    <Stage background="#2a1245" backdrop="linear-gradient(#2a1245 50%, #54267a 50%)">
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#2a1245" />
        <path d="M0 600h1180v220H0z" fill="#54267a" />
        <path d="M0 600h1180v14H0z" fill="#7b3fa0" />
        <path d="M0 0h1180v26H0z" fill="#54267a" />
        {BAND.map((a, i) => (
          <g key={a.name}>
            <path d={`M${100 + i * 230} 0h60l-8 40h-44z`} fill="#7b3fa0" />
            <path d={`M${130 + i * 230} 0L${30 + i * 230} 640h200z`} fill={a.color} opacity={active(i) ? 0.5 : 0.12} />
            <ellipse cx={130 + i * 230} cy="640" rx="104" ry="26" fill={a.color} opacity={active(i) ? 0.95 : 0.3} />
          </g>
        ))}
      </Scene>
      {BAND.map((a, i) => {
        const up = active(i) && (level > 0 || beat % 4 < 2)
        return (
          <button key={a.name} type="button" aria-pressed={active(i)} onClick={() => tap(i)} style={{
            ...at(20 + i * 230, 330, 220, 400), background: "transparent", display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "space-between",
          }}>
            <span className={styles.dance} style={{ transform: up ? "translateY(-16px)" : "none" }}><Animal kind={a.kind} wears={a.wears} width={190} /></span>
            <span style={{
              padding: "6px 22px 8px", borderRadius: 22, fontSize: 26, fontWeight: 700,
              background: active(i) ? "#ffc93c" : "#3b1859", color: active(i) ? INK : "#fff",
            }}>{a.name}</span>
          </button>
        )
      })}
      <HomeButton onClick={onHome} style={at(28, 48)} />
      <h1 aria-live="polite" style={{ ...at(200, 70, 780), textAlign: "center", fontSize: 46, lineHeight: 1.2, color: "#fff" }}>{message}</h1>
      <div aria-hidden="true" style={{ ...at(340, 160, 500), display: "flex", justifyContent: "center", gap: 18 }}>
        {(level ? tune : Array.from({ length: 8 }, (_, i) => i)).map((_, i) => {
          const full = level ? i < hits : playing && Math.floor(beat / 2) === i
          return <span key={i} style={{ width: 36, height: 36, borderRadius: "50%", background: full ? "#ffc93c" : level ? "#7b3fa0" : "#54267a" }} />
        })}
      </div>
      {level ? (
        <SpeakButton onClick={() => turn === "play" && void present(tune)} style={at(1064, 48)} />
      ) : (
        <RoundButton label="Alle leise" background="#ffc93c" onClick={() => setOn(NOBODY)} style={at(1064, 48)}>
          <Icon size={44}><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" /></Icon>
        </RoundButton>
      )}
      <Levels labels={NAMES} names={NAMES} level={level} stars={stars} onPick={start} width={132} fontSize={28}
        style={at(302, 736)} on={["#ffc93c", INK]} off={["#2a1245", "#fff"]} />
    </Stage>
  )
}

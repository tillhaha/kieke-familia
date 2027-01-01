// src/app/kids/YogaGame.tsx
// Yoga with Mila: the whole lesson (all exercises with a rest before each) or a single exercise.
// Mila shows it while Katja says what to do and counts; nothing has to be tapped until the end.
// One star per exercise (= level), also for those done in the lesson.
"use client"

import { useEffect, useRef, useState } from "react"
import { LESSON, YOGA, YOGA_ORDER, countAt, lessonEnd, partAt, speech, workLeft, type Part } from "@/lib/kidsYoga"
import { starClip, useHelp } from "./help"
import { fanfare, hush, preload, say } from "./sound"
import { EndPanel } from "./StoryParts"
import styles from "./kids.module.css"
import { HomeButton, INK, Icon, RoundButton, STAR_PATH, SpeakButton, Stage, at, type GameProps } from "./ui"
import { RestScene, YOGA_SCENES } from "./YogaScenes"

const GRASS = "#8fd19a"
/** Seconds in which a place disappears before the next one, which then appears just as softly */
const FADE = 0.5

/** Nobody touches the screen for minutes: keep the tablet from falling asleep meanwhile */
function useAwake(on: boolean) {
  useEffect(() => {
    if (!on || !navigator.wakeLock) return
    let lock: WakeLockSentinel | null = null
    let over = false
    const ask = () => {
      if (document.visibilityState !== "visible") return
      navigator.wakeLock.request("screen").then((l) => {
        if (over) void l.release()
        else lock = l
      }).catch(() => {}) // e.g. battery saver
    }
    ask()
    document.addEventListener("visibilitychange", ask) // the lock is lost when the app is left
    return () => {
      over = true
      document.removeEventListener("visibilitychange", ask)
      void lock?.release()
    }
  }, [on])
}

const scene = ({ key, rest }: Part, time: number) => (rest ? <RestScene rest={rest} time={time} /> : YOGA_SCENES[key](time))

/** An exercise as a small picture, 250 wide */
const Picture = ({ name }: { name: (typeof YOGA_ORDER)[number] }) => (
  <span aria-hidden="true" style={{ ...at(5, 5, 250, 216), borderRadius: 29, overflow: "hidden", background: GRASS }}>
    <span style={{ ...at(-28, 0, 1180, 820), transform: `scale(${216 / 820})`, transformOrigin: "0 0" }}>{YOGA_SCENES[name](YOGA[name].still)}</span>
  </span>
)
const Star = ({ size, done }: { size: number; done: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d={STAR_PATH} fill={done ? "#ffc93c" : "rgba(255,255,255,.75)"} stroke={INK} strokeWidth="1.200" strokeLinejoin="round" /></svg>
)

function Player({ parts, onExercise, onFinish, onBack, onAgain, onNext }: {
  parts: Part[]
  onExercise: (level: number) => void
  onFinish: () => void
  onBack: () => void
  onAgain: () => void
  onNext?: () => void
}) {
  const [time, setTime] = useState(0)
  const [paused, setPaused] = useState(false)
  const clock = useRef(0)
  const end = lessonEnd(parts)
  const finished = time >= end
  const report = useRef({ onExercise, onFinish })
  useEffect(() => { report.current = { onExercise, onFinish } })
  useHelp(finished && onNext ? ["next-yellow"] : null)
  useAwake(!finished && !paused)

  useEffect(() => {
    if (paused) return
    const lines = parts.flatMap((p) => speech(p.move).map((l) => ({ ...l, at: l.at + p.at })))
    // After a break: go back to the sentence that was cut short, but not into the part before
    const from = Math.max(clock.current - 3, parts[partAt(parts, clock.current)].at)
    let next = lines.findIndex((l) => l.at >= from)
    if (next < 0) next = lines.length
    else clock.current = Math.min(clock.current, lines[next].at)
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(t) {
      const before = clock.current
      // A tablet that was put aside goes on where it was
      const now = clock.current = before + Math.min(Math.max(0, t - last) / 1000, 0.1)
      last = t
      const passed = (moment: number) => before < moment && now >= moment
      if (next < lines.length && lines[next].at <= now) say(lines[next++].clip)
      for (const p of parts) if (!p.rest && passed(p.at + p.move.seconds)) report.current.onExercise(YOGA_ORDER.indexOf(p.key))
      if (passed(end)) report.current.onFinish()
      setTime(now)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [parts, end, paused])

  const index = partAt(parts, time)
  const part = parts[index]
  const { key, rest, move } = part
  const local = time - part.at
  const step = move.steps.findLast((s) => s.at <= local) ?? move.steps[0]
  const count = countAt(move, local)
  const left = workLeft(part, time)
  const veil = Math.max(index > 0 ? 1 - local / FADE : 0, index < parts.length - 1 ? 1 - (move.seconds - local) / FADE : 0)
  const lesson = parts.length > 1
  const done = lesson ? parts.filter((p) => !p.rest && time >= p.at + p.move.seconds).length : 0
  const spoken = finished ? (lesson ? "yoga-all-done" : "yoga-done") : step.clip
  return (
    <Stage background={GRASS}>
      {scene(part, local)}
      {veil > 0 && <div style={{ ...at(0, 0, 1180, 820), background: "#e6f4ec", opacity: veil }} />}
      <h1 style={{ ...at(190, 26, 800), textAlign: "center", fontSize: 54, lineHeight: 1.2, color: key === "star" && !rest ? "#fff" : INK }}>{finished ? "Super gemacht!" : move.name}</h1>
      {lesson && (
        <div role="img" aria-label={`${done} von ${YOGA_ORDER.length} Übungen geschafft`} style={{ ...at(290, 96, 600), display: "flex", justifyContent: "center", gap: 8 }}>
          {YOGA_ORDER.map((k, i) => <Star key={k} size={36} done={i < done} />)}
        </div>
      )}
      <RoundButton label="Andere Übung" onClick={onBack} style={at(32, 28)}>
        <Icon><path d="M20 12H5M11 5l-7 7 7 7" /></Icon>
      </RoundButton>
      <SpeakButton onClick={() => say(spoken)} style={at(1064, 28)} />
      {!finished && !paused && (
        <RoundButton label="Anhalten" onClick={() => { hush(); setPaused(true) }} style={at(32, 136)}><Icon stroke={4.5}><path d="M8 5v14M16 5v14" /></Icon></RoundButton>
      )}
      {left !== null && (
        <div role="img" aria-label="So lange noch" style={{ ...at(1064, 136, 84, 84), borderRadius: "50%", border: "7px solid #fff", background: `conic-gradient(rgba(255,255,255,.55) ${(1 - left) * 100}%, #ff7a59 0)` }} />
      )}
      {rest && (
        <div style={{ ...at(800, 262, 260, 290), borderRadius: 34, background: "#fff", boxShadow: "0 6px 0 rgba(43,26,61,.16)" }}>
          <Picture name={key} />
          <span style={{ ...at(0, 230, 260), textAlign: "center", fontSize: 27, fontWeight: 700, lineHeight: 1.5 }}>{YOGA[key].name}</span>
        </div>
      )}
      {count > 0 && (
        <div key={count} className={styles.pop} style={{ ...at(880, 250, 150, 150), borderRadius: "50%", background: "#fff", display: "grid", placeItems: "center", fontSize: 92, fontWeight: 700, lineHeight: 1 }}>{count}</div>
      )}
      {finished
        ? <EndPanel top={710} again="Noch mal" next="Nächste Übung" onAgain={onAgain} onNext={onNext} />
        : <p aria-live="polite" style={{ ...at(90, 758, 1000, 48), borderRadius: 24, background: "rgba(255,255,255,.92)", fontSize: 26, lineHeight: "46px", textAlign: "center" }}>{step.say}</p>}
      {paused && (
        <div style={{ ...at(0, 0, 1180, 820), background: "rgba(43,26,61,.35)", pointerEvents: "none" }}>
          <button type="button" aria-label="Weitermachen" onClick={() => setPaused(false)} className={styles.pop} style={{ ...at(490, 300, 200, 200), pointerEvents: "auto", borderRadius: "50%", background: "#ffc93c", display: "grid", placeItems: "center" }}>
            <Icon size={110}><path d="M8 5l11 7-11 7z" fill="currentColor" /></Icon>
          </button>
        </div>
      )}
    </Stage>
  )
}

const single = (level: number): Part[] => [{ at: 0, key: YOGA_ORDER[level], move: YOGA[YOGA_ORDER[level]] }]

export function YogaGame({ stars, autoLevel, onDone, onHome }: GameProps) {
  /** What is being done (null = choosing); `round` makes "again" start afresh */
  const [now, setNow] = useState<{ parts: Part[]; round: number } | null>(null)
  /** "star" once there was a new one in this round */
  const star = useRef<string[]>([])

  useEffect(() => preload(["yoga-done", "yoga-choose", "yoga-all", "yoga-in", "yoga-out", "yoga-go", ...YOGA_ORDER.map((k) => YOGA[k].steps[0].clip)]), [])
  useHelp(now ? null : ["yoga-choose"])

  const begin = (parts: Part[]) => {
    hush()
    preload([...parts.flatMap((p) => speech(p.move).map((s) => s.clip)), ...(parts.length > 1 ? ["yoga-all-done"] : [])])
    star.current = []
    setNow((n) => ({ parts, round: (n?.round ?? 0) + 1 }))
  }

  if (now) {
    const { parts, round } = now
    const lesson = parts.length > 1
    const next = YOGA_ORDER.indexOf(parts[0].key) + 1
    return (
      <Player key={round} parts={parts} onAgain={() => begin(parts)}
        onNext={!lesson && autoLevel && next < YOGA_ORDER.length ? () => begin(single(next)) : undefined}
        onBack={() => {
          setNow(null)
          say("yoga-choose")
        }}
        onExercise={(level) => {
          if (starClip(stars, level).length) star.current = ["star"]
          onDone(level)
        }}
        onFinish={() => {
          fanfare()
          say(lesson ? "yoga-all-done" : "yoga-done", ...star.current)
        }} />
    )
  }
  return (
    <Stage background="#d6f0dc" backdrop={`linear-gradient(#d6f0dc 50%, ${GRASS} 50%)`}>
      <svg width="1180" height="820" viewBox="0 0 1180 820" aria-hidden="true" style={at(0, 0)}><path d="M0 660q300-60 620-14t560-10v184H0z" fill={GRASS} /></svg>
      <button type="button" onClick={() => begin(LESSON)} style={{ ...at(330, 22, 520, 100), borderRadius: 50, background: "#ffc93c", boxShadow: "0 6px 0 rgba(43,26,61,.16)", display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontSize: 40, fontWeight: 700 }}>
        <Icon size={52}><path d="M8 5l11 7-11 7z" fill="currentColor" /></Icon>Alle Übungen
      </button>
      <HomeButton onClick={() => { hush(); onHome() }} style={at(32, 28)} />
      <SpeakButton onClick={() => say("yoga-choose")} style={at(1064, 28)} />
      {YOGA_ORDER.map((key, i) => {
        const { name } = YOGA[key]
        return (
          <button key={key} type="button" aria-label={stars.includes(i) ? `${name}, geschafft` : name} onClick={() => begin(single(i))}
            style={{ ...at(52 + (i % 4) * 272, 158 + Math.floor(i / 4) * 316, 260, 290), borderRadius: 34, background: "#fff", boxShadow: "0 6px 0 rgba(43,26,61,.16)" }}>
            <Picture name={key} />
            <span style={{ ...at(0, 230, 260), textAlign: "center", fontSize: 27, fontWeight: 700, lineHeight: 1.5, color: INK }}>{name}</span>
            {stars.includes(i) && <span style={at(212, -18)}><Star size={58} done /></span>}
          </button>
        )
      })}
    </Stage>
  )
}

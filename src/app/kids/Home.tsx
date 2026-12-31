// src/app/kids/Home.tsx
// The kids area's start screen: a few gates, each with two or three games behind it
// (WorldScreen.tsx). The sun shows how much play time is left.
// When today's time is over it turns to night — a hint, the games can still be opened.
"use client"

import type { CSSProperties, ReactNode } from "react"
import type { KidsGame, KidsState } from "@/lib/kidsTypes"
import { say } from "./sound"
import { Castle } from "./StoryScenes"
import styles from "./kids.module.css"
import { Icon, INK, RoundButton, Scene, SpeakButton, Stage, at } from "./ui"
import { Block, Figure, Note, Rainbow, WORLDS, WORLD_NAMES, gamesIn, type World } from "./worlds"

/** What is behind each gate, 340×500 */
const VIEWS: Record<World, ReactNode> = {
  learn: (
    <>
      <path d="M0 0h340v500H0z" fill="#bfe8f7" />
      <path d="M0 290h340v210H0z" fill="#4db4dd" />
      <path d="M0 372q90-34 180-8t160-14v150H0z" fill="#f6dfa4" />
      <Block x={72} y={142} color="#1c5f86" turn={-9}>1</Block>
      <Block x={268} y={142} color="#a3315f" turn={9}>A</Block>
    </>
  ),
  adventure: (
    <>
      <path d="M0 0h340v500H0z" fill="#ffd9e6" />
      <path d="M0 300q170-60 340 0v200H0z" fill="#8fd19a" />
      <Castle x={170} y={350} />
      <path d="M0 400q170-50 340 0v100H0z" fill="#3aa978" />
    </>
  ),
  art: (
    <>
      <path d="M0 0h340v500H0z" fill="#e3d2f5" />
      <Rainbow x={170} y={300} r={125} />
      <Note x={148} y={96} fill="#54267a" />
      <path d="M0 380h340v120H0z" fill="#7b3fa0" />
    </>
  ),
  sport: (
    <>
      <path d="M0 0h340v500H0z" fill="#ffe6b8" />
      <circle cx="170" cy="230" r="118" fill="#ffc861" />
      <path d="M0 330q170-50 340 0v170H0z" fill="#a8dd8f" />
      <path d="M70 400h200l36 40H34z" fill="#c9b8f2" />
    </>
  ),
}
/** Where the figures stand in a gate: [middle, feet, width] */
const SPOTS: Record<KidsGame, [number, number, number]> = {
  numbers: [102, 416, 150], sand: [244, 420, 134], sky: [170, 196, 112], story: [108, 424, 164], fox: [244, 432, 140], paint: [100, 432, 152], band: [244, 432, 146], yoga: [170, 430, 226],
}

const CLOUD = "M0 40a26 26 0 0 1 8-51 40 40 0 0 1 74-8 30 30 0 0 1 46 26 18 18 0 0 1-2 33z"

const STARS = [[180, 160], [330, 90], [470, 220], [620, 110], [760, 210], [240, 300], [1000, 330], [560, 320], [900, 300]]
/** [sky, far, middle, near hill] */
const DAY = ["#7fd0ee", "#8fd19a", "#5dbb83", "#3aa978"]
const NIGHT = ["#1d1b4b", "#2f6d66", "#275c58", "#1f4a4a"]

/** Point on the sun's arc, 0 = just started, 1 = time is over */
function sunAt(played: number): CSSProperties {
  const t = 0.14 + 0.72 * Math.min(1, Math.max(0, played))
  const curve = (a: number, b: number, c: number) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t ** 2 * c
  return at(curve(120, 590, 1060) - 46, curve(250, -130, 250) - 46, 92, 92)
}

function LockButton({ onClick }: { onClick: () => void }) {
  return (
    <RoundButton label="Elternbereich" onClick={onClick} background="rgba(255,255,255,.75)" style={{ ...at(32, 28), color: "#1c5f86" }}>
      <Icon size={38} stroke={2.4}>
        <rect x="5" y="11" width="14" height="10" rx="2.500" fill="currentColor" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </Icon>
    </RoundButton>
  )
}

function Gate({ world, kids, left, scale, onClick }: { world: World; kids: KidsState; left: number; scale: number; onClick: () => void }) {
  const { label, color } = WORLD_NAMES[world]
  return (
    <button type="button" onClick={onClick} className={styles.gate} style={{ left, transform: `scale(${scale})` }}>
      <svg width="340" height="500" viewBox="0 0 340 500" aria-hidden="true">
        <clipPath id={`gate-${world}`}><path d="M14 486V170a156 156 0 0 1 312 0v316z" /></clipPath>
        <path d="M0 500V170a170 170 0 0 1 340 0v330z" fill="#fff" />
        <g clipPath={`url(#gate-${world})`}>{VIEWS[world]}</g>
      </svg>
      {gamesIn(world, kids.games).map((g) => {
        const [middle, feet, width] = SPOTS[g]
        return <span key={g} style={{ position: "absolute", left: middle, bottom: 540 - feet, transform: "translateX(-50%)" }}><Figure game={g} width={width} /></span>
      })}
      <span className={styles.gateLabel} style={{ background: color }}>{label}</span>
    </button>
  )
}

export function Home({ kids, onOpen, onLock }: { kids: KidsState; onOpen: (world: World) => void; onLock: () => void }) {
  const { secondsLeft, secondsTotal } = kids
  const night = secondsLeft === 0
  const worlds = WORLDS.filter((w) => gamesIn(w, kids.games).length > 0)
  const [sky, far, middle, near] = night ? NIGHT : DAY
  // Four gates are a little smaller than three
  const scale = worlds.length > 3 ? 0.81 : 1
  const minutes = secondsLeft === null ? null : Math.ceil(secondsLeft / 60)
  return (
    <Stage background={sky} backdrop={`linear-gradient(${sky} 50%, ${near} 50%)`}>
      <Scene>
        <path d="M0 0h1180v820H0z" fill={sky} />
        {night ? (
          <>
            {STARS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="#ffe9a3" />)}
            <path transform="translate(0 -30)" d="M930 70a86 86 0 1 0 74 130A70 70 0 0 1 930 70z" fill="#ffe9a3" />
          </>
        ) : (
          <>
            <path d="M120 250Q590-130 1060 250" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="2 20" strokeLinecap="round" opacity=".9" />
            <path transform="translate(160 216) scale(.8)" d={CLOUD} fill="#fff" opacity=".85" />
            <path transform="translate(850 190) scale(.9)" d={CLOUD} fill="#fff" opacity=".85" />
          </>
        )}
        <path d="M0 360q180-90 400-20t420-30 360 10v500H0z" fill={far} />
        <path d="M0 470q240-80 520 10t660-40v380H0z" fill={middle} />
        <path d="M0 640q320-70 620 0t560-20v200H0z" fill={near} />
      </Scene>
      {!night && <div role="img" aria-label={minutes === null ? "Sonne" : `Noch ${minutes} Minuten Spielzeit`}
        style={sunAt(secondsLeft === null || !secondsTotal ? 0.5 : 1 - secondsLeft / secondsTotal)}>
        <svg width="92" height="92" viewBox="0 0 92 92" aria-hidden="true">
          <circle cx="46" cy="46" r="42" fill="#ffc93c" />
          <circle cx="33" cy="42" r="5" fill={INK} />
          <circle cx="59" cy="42" r="5" fill={INK} />
          <path d="M33 56q13 12 26 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </svg>
      </div>}
      <LockButton onClick={onLock} />
      <SpeakButton onClick={() => say(night ? "time-over" : "hello")} style={at(1064, 28)} />
      <h1 style={{ ...at(300, 146, 580), textAlign: "center", fontSize: 44, lineHeight: 1.2, color: night ? "#fff" : INK }}>{night ? "Die Spielzeit ist um." : `Hallo ${kids.childName}!`}</h1>
      {worlds.map((w, i) => (
        <Gate key={w} world={w} kids={kids} scale={scale} left={420 + (i - (worlds.length - 1) / 2) * (worlds.length > 3 ? 287 : 380)} onClick={() => onOpen(w)} />
      ))}
    </Stage>
  )
}

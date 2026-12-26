// src/app/kids/Home.tsx
// The kids area's start screen: one place per game, the sun shows how much play time is left.
// When today's time is over it turns to night — a hint, the games can still be opened.
"use client"

import type { CSSProperties } from "react"
import { KIDS_GAMES, type KidsAnimal, type KidsGame, type KidsState } from "@/lib/kidsTypes"
import { Animal } from "./Animals"
import { Crab } from "./SandGame"
import { say } from "./sound"
import { Princess } from "./StoryFigures"
import { Castle } from "./StoryScenes"
import styles from "./kids.module.css"
import { Icon, INK, RoundButton, STAR_PATH, Scene, SpeakButton, Stage, Tree, at } from "./ui"

const PLACES: Record<KidsGame, { label: string; kind: KidsAnimal | "princess" | "crab" | "star"; wears?: "crown" | "bow"; color: string; x: number; y: number }> = {
  numbers: { label: "1 2 3", kind: "seal", color: "#1c5f86", x: 60, y: 235 },
  fox: { label: "Wald", kind: "fox", color: "#17654b", x: 822, y: 235 },
  paint: { label: "Malen", kind: "bunny", wears: "crown", color: "#a3315f", x: -4, y: 520 },
  band: { label: "Musik", kind: "kitten", wears: "bow", color: "#3b1859", x: 884, y: 520 },
  story: { label: "Mila", kind: "princess", color: "#8a2450", x: 440, y: 235 },
  sand: { label: "Sand", kind: "crab", color: "#8b5a1c", x: 290, y: 520 },
  sky: { label: "A B C", kind: "star", color: "#3b3279", x: 588, y: 520 },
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
  return at(curve(120, 590, 1060) - 46, curve(330, -150, 330) - 46, 92, 92)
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

/** Who waits at a place */
function Figure({ kind, wears }: { kind: (typeof PLACES)[KidsGame]["kind"]; wears?: "crown" | "bow" }) {
  if (kind === "princess") return <Princess dress="pink" width={118} />
  if (kind === "crab") return <svg viewBox="-100 -84 200 140" width="180" aria-hidden="true" style={{ display: "block", overflow: "visible" }}><Crab /></svg>
  if (kind === "star") {
    return (
      <svg viewBox="0 0 24 24" width="170" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
        <path d={STAR_PATH} fill="#ffc93c" stroke="#ffc93c" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="9.600" cy="11" r="1.200" fill={INK} /><circle cx="14.400" cy="11" r="1.200" fill={INK} />
        <circle cx="9.200" cy="10.600" r=".4" fill="#fff" /><circle cx="14" cy="10.600" r=".4" fill="#fff" />
        <path d="M10.200 13.600q1.800 1.700 3.600 0" fill="none" stroke={INK} strokeWidth=".6" strokeLinecap="round" />
        <circle cx="7.800" cy="13.200" r=".9" fill="#ff9d3c" /><circle cx="16.200" cy="13.200" r=".9" fill="#ff9d3c" />
      </svg>
    )
  }
  return <Animal kind={kind} wears={wears} width={165} />
}

export function Home({ kids, onOpen, onLock }: { kids: KidsState; onOpen: (game: KidsGame) => void; onLock: () => void }) {
  const { secondsLeft, secondsTotal } = kids
  const night = secondsLeft === 0
  const [sky, far, middle, near] = night ? NIGHT : DAY
  const minutes = secondsLeft === null ? null : Math.ceil(secondsLeft / 60)
  return (
    <Stage background={sky} backdrop={`linear-gradient(${sky} 50%, ${near} 50%)`}>
      <Scene>
        <path d="M0 0h1180v820H0z" fill={sky} />
        {night ? (
          <>
            {STARS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="#ffe9a3" />)}
            <path d="M930 70a86 86 0 1 0 74 130A70 70 0 0 1 930 70z" fill="#ffe9a3" />
          </>
        ) : (
          <>
            <path d="M120 330Q590-150 1060 330" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="2 20" strokeLinecap="round" opacity=".9" />
            <path transform="translate(250 190) scale(.9)" d={CLOUD} fill="#fff" opacity=".85" />
            <path transform="translate(820 170)" d={CLOUD} fill="#fff" opacity=".85" />
          </>
        )}
        <path d="M0 360q180-90 400-20t420-30 360 10v500H0z" fill={far} />
        <path d="M0 470q240-80 520 10t660-40v380H0z" fill={middle} />
        <path d="M0 640q320-70 620 0t560-20v200H0z" fill={near} />
        <ellipse cx="210" cy="440" rx="205" ry="66" fill="#d7f2ff" />
        <ellipse cx="210" cy="448" rx="188" ry="54" fill="#4db4dd" />
        {kids.games.story.on && <g transform="translate(590 455) scale(.74)"><Castle x={0} y={0} /></g>}
        <Tree x={1120} y={420} scale={1.25} />
        <Tree x={850} y={410} scale={0.8} />
        <path d="M6 780q0-150 140-150t140 150z" fill="#f7a93b" />
        <path d="M146 630q140 0 140 150H146z" fill="#ec9524" />
        {kids.games.sand.on && <><ellipse cx="440" cy="735" rx="148" ry="70" fill="#efd390" /><ellipse cx="440" cy="726" rx="138" ry="60" fill="#f6dfa4" /></>}
        {kids.games.sky.on && (
          <>
            <path d="M600 790V680a138 138 0 0 1 276 0v110z" fill="#2a2360" />
            {[[640, 640], [690, 590], [780, 580], [842, 650], [628, 710], [852, 715]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="#ffe9a3" />)}
          </>
        )}
        <path d="M894 780v-110h280v110z" fill="#54267a" />
        <path d="M894 670q0-62 54-62h172q54 0 54 62z" fill="#7b3fa0" />
        <path d="M894 780h280v18H894z" fill="#3b1859" />
        {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={926 + i * 36} cy="660" r="8" fill="#ffc93c" />)}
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
      {KIDS_GAMES.filter((g) => kids.games[g].on).map((g) => {
        const p = PLACES[g]
        const stars = kids.games[g].stars.length
        return (
          <button key={g} type="button" onClick={() => onOpen(g)} className={styles.place} style={{ left: p.x, top: p.y }}>
            <Figure kind={p.kind} wears={p.wears} />
            <span className={styles.placeLabel} style={{ background: p.color }}>
              {p.label}
              {stars > 0 && (
                <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 24 }}>
                  <svg width="26" height="26" viewBox="0 0 24 24" role="img" aria-label="Sterne"><path d={STAR_PATH} fill="#ffc93c" /></svg>
                  {stars}
                </span>
              )}
            </span>
          </button>
        )
      })}
    </Stage>
  )
}

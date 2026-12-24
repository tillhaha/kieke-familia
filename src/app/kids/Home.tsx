// src/app/kids/Home.tsx
// The kids area's start screen: one place per game, the sun shows how much play time is left.
// When today's time is over it turns into the night scene.
"use client"

import type { CSSProperties } from "react"
import { KIDS_GAMES, type KidsAnimal, type KidsGame, type KidsState } from "@/lib/kidsTypes"
import { Animal } from "./Animals"
import { say } from "./sound"
import styles from "./kids.module.css"
import { Icon, INK, RoundButton, STAR_PATH, Scene, SpeakButton, Stage, Tree, at } from "./ui"

const PLACES: Record<KidsGame, { label: string; kind: KidsAnimal; wears?: "crown" | "bow"; color: string; x: number; y: number }> = {
  numbers: { label: "1 2 3", kind: "seal", color: "#1c5f86", x: 115, y: 268 },
  fox: { label: "Wald", kind: "fox", color: "#17654b", x: 745, y: 262 },
  paint: { label: "Malen", kind: "bunny", wears: "crown", color: "#a3315f", x: 132, y: 510 },
  band: { label: "Musik", kind: "kitten", wears: "bow", color: "#3b1859", x: 750, y: 510 },
}

const CLOUD = "M0 40a26 26 0 0 1 8-51 40 40 0 0 1 74-8 30 30 0 0 1 46 26 18 18 0 0 1-2 33z"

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

export function Home({ kids, onOpen, onLock }: { kids: KidsState; onOpen: (game: KidsGame) => void; onLock: () => void }) {
  const { secondsLeft, secondsTotal } = kids
  if (secondsLeft === 0) return <Night kids={kids} onLock={onLock} />
  const minutes = secondsLeft === null ? null : Math.ceil(secondsLeft / 60)
  return (
    <Stage background="#7fd0ee" backdrop="linear-gradient(#7fd0ee 50%, #3aa978 50%)">
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#7fd0ee" />
        <path d="M120 330Q590-150 1060 330" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="2 20" strokeLinecap="round" opacity=".9" />
        <path transform="translate(250 190) scale(.9)" d={CLOUD} fill="#fff" opacity=".85" />
        <path transform="translate(820 170)" d={CLOUD} fill="#fff" opacity=".85" />
        <path d="M0 360q180-90 400-20t420-30 360 10v500H0z" fill="#8fd19a" />
        <path d="M0 470q240-80 520 10t660-40v380H0z" fill="#5dbb83" />
        <path d="M0 640q320-70 620 0t560-20v200H0z" fill="#3aa978" />
        <ellipse cx="265" cy="462" rx="225" ry="78" fill="#d7f2ff" />
        <ellipse cx="265" cy="470" rx="206" ry="64" fill="#4db4dd" />
        <Tree x={700} y={430} scale={1.1} />
        <Tree x={1100} y={440} scale={1.25} />
        <Tree x={1010} y={410} scale={0.8} />
        <path d="M112 770q0-150 170-150t170 150z" fill="#f7a93b" />
        <path d="M282 620q170 0 170 150H282z" fill="#ec9524" />
        <path d="M700 780v-120h400v120z" fill="#54267a" />
        <path d="M700 660q0-70 60-70h280q60 0 60 70z" fill="#7b3fa0" />
        <path d="M700 780h400v20H700z" fill="#3b1859" />
        {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={740 + i * 40} cy="650" r="9" fill="#ffc93c" />)}
      </Scene>
      <div role="img" aria-label={minutes === null ? "Sonne" : `Noch ${minutes} Minuten Spielzeit`}
        style={sunAt(secondsLeft === null || !secondsTotal ? 0.5 : 1 - secondsLeft / secondsTotal)}>
        <svg width="92" height="92" viewBox="0 0 92 92" aria-hidden="true">
          <circle cx="46" cy="46" r="42" fill="#ffc93c" />
          <circle cx="33" cy="42" r="5" fill={INK} />
          <circle cx="59" cy="42" r="5" fill={INK} />
          <path d="M33 56q13 12 26 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
        </svg>
      </div>
      <LockButton onClick={onLock} />
      <SpeakButton onClick={() => say("hello")} style={at(1064, 28)} />
      <h1 style={{ ...at(300, 146, 580), textAlign: "center", fontSize: 44, lineHeight: 1.2 }}>Hallo {kids.childName}!</h1>
      <div style={at(515, 340)}><Animal kind={kids.animal} width={150} /></div>
      {KIDS_GAMES.filter((g) => kids.games[g].on).map((g) => {
        const p = PLACES[g]
        const stars = kids.games[g].stars.length
        return (
          <button key={g} type="button" onClick={() => onOpen(g)} className={styles.place} style={{ left: p.x, top: p.y }}>
            <Animal kind={p.kind} wears={p.wears} width={180} />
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

const STARS = [[180, 160], [330, 90], [470, 220], [620, 110], [760, 210], [240, 300], [1000, 330], [560, 320], [900, 300]]

function Night({ kids, onLock }: { kids: KidsState; onLock: () => void }) {
  return (
    <Stage background="#1d1b4b" backdrop="linear-gradient(#1d1b4b 50%, #1f4a4a 50%)">
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#1d1b4b" />
        {STARS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" fill="#ffe9a3" />)}
        <path d="M930 70a86 86 0 1 0 74 130A70 70 0 0 1 930 70z" fill="#ffe9a3" />
        <path d="M0 520q240-80 520 10t660-40v380H0z" fill="#275c58" />
        <path d="M0 640q320-70 620 0t560-20v200H0z" fill="#1f4a4a" />
      </Scene>
      <LockButton onClick={onLock} />
      <SpeakButton onClick={() => say("time-over")} style={at(1064, 28)} />
      <h1 style={{ ...at(190, 380, 800), textAlign: "center", fontSize: 44, lineHeight: 1.3, color: "#fff" }}>Für heute ist Schluss.<br />Bis morgen!</h1>
      <div style={at(500, 530)}><Animal kind={kids.animal} width={180} /></div>
    </Stage>
  )
}

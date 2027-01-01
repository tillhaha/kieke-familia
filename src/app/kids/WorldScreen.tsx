// src/app/kids/WorldScreen.tsx
// Behind a gate of the start screen: two or three games side by side, each with its level stars.
"use client"

import type { ReactNode } from "react"
import { KIDS_LEVELS, type KidsGame, type KidsState } from "@/lib/kidsTypes"
import { useHelp } from "./help"
import { say } from "./sound"
import { Castle } from "./StoryScenes"
import { Cloud } from "./StoryWorlds"
import styles from "./kids.module.css"
import { Icon, INK, RoundButton, STAR_PATH, Scene, SpeakButton, Stage, Tree, at } from "./ui"
import { Block, Figure, Note, PLACES, Rainbow, WORLD_NAMES, gamesIn, type World } from "./worlds"

/** [sky, ground] for the edges around the stage */
const EDGES: Record<World, [string, string]> = { learn: ["#bfe8f7", "#efd390"], adventure: ["#ffd9e6", "#3aa978"], art: ["#e3d2f5", "#54267a"], sport: ["#ffe6b8", "#7cc48a"] }

const NIGHT = "rgba(24, 28, 98, .66)"

const GROUND: Record<World, ReactNode> = {
  learn: (
    <>
      <path d="M0 380h1180v300H0z" fill="#4db4dd" />
      <path d="M0 430q60-16 120 0t120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0 120 0v60H0z" fill="#6cc6e8" />
      <path d="M0 560q300-70 600-20t580-30v310H0z" fill="#f6dfa4" />
      <path d="M0 720q300-40 640 0t540-20v120H0z" fill="#efd390" />
    </>
  ),
  adventure: (
    <>
      <path d="M0 420q240-110 560-30t620-30v460H0z" fill="#8fd19a" />
      <path d="M0 560q300-70 600-20t580-30v310H0z" fill="#5dbb83" />
      <path d="M0 720q300-40 640 0t540-20v120H0z" fill="#3aa978" />
    </>
  ),
  art: (
    <>
      <path d="M0 560h1180v260H0z" fill="#7b3fa0" />
      <path d="M0 720h1180v100H0z" fill="#54267a" />
    </>
  ),
  sport: (
    <>
      <path d="M0 520q300-70 620-14t560-10v324H0z" fill="#a8dd8f" />
      <path d="M0 680q320-34 640-4t540-8v152H0z" fill="#7cc48a" />
    </>
  ),
}

/** What stands behind each figure, drawn around the middle of its place (figures stand at y 620) */
const BEHIND: Record<KidsGame, ReactNode> = {
  numbers: <><ellipse cy="600" rx="165" ry="42" fill="#d7f2ff" /><Block x={-52} y={272} color="#1c5f86" turn={-9}>5</Block><Block x={48} y={296} color="#1c5f86" turn={8}>6</Block></>,
  sand: <><Block x={-140} y={330} color="#8b5a1c" turn={-8}>1</Block><Block x={0} y={292} color="#8b5a1c" turn={3}>2</Block><Block x={140} y={330} color="#8b5a1c" turn={9}>3</Block></>,
  sky: (
    <>
      <path d="M-165 660V375a165 165 0 0 1 330 0v285z" fill="#2a2360" />
      {[[-120, 350], [-66, 280], [40, 252], [118, 320], [-134, 470], [136, 450]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="#ffe9a3" />)}
    </>
  ),
  story: <g transform="translate(0 600) scale(1.25)"><Castle x={0} y={0} /></g>,
  fox: <><Tree x={-150} y={600} scale={1.9} /><Tree x={150} y={575} scale={1.6} /><Tree x={20} y={530} scale={1.3} /></>,
  paint: <Rainbow x={0} y={560} r={215} />,
  band: (
    <>
      <path d="M-200 660V330q200-90 400 0v330z" fill="#54267a" />
      <path d="M-200 330q200-90 400 0v44q-200-90-400 0z" fill="#ffc93c" />
      <Note x={-160} y={420} fill="#ffc93c" /><Note x={118} y={400} fill="#ff9dc0" scale={0.9} />
    </>
  ),
  yoga: <><circle cy="430" r="190" fill="#ffc861" opacity=".6" /><path d="M-150 600h300l44 48h-388z" fill="#c9b8f2" /></>,
}

export function WorldScreen({ world, kids, onOpen, onBack }: { world: World; kids: KidsState; onOpen: (game: KidsGame) => void; onBack: () => void }) {
  const night = kids.secondsLeft === 0
  useHelp(night ? null : [`gate-${world}`])
  const games = gamesIn(world, kids.games)
  const [sky, ground] = EDGES[world]
  const wide = games.length > 2 ? 375 : 480
  const middle = (i: number) => 590 + (i - (games.length - 1) / 2) * wide
  return (
    <Stage background={sky} backdrop={`${night ? `linear-gradient(${NIGHT} 0 0), ` : ""}linear-gradient(${sky} 50%, ${ground} 50%)`}>
      <Scene>
        <path d="M0 0h1180v820H0z" fill={sky} />
        <Cloud x={190} y={190} /><Cloud x={880} y={170} scale={0.9} />
        {GROUND[world]}
        {games.map((g, i) => <g key={g} transform={`translate(${middle(i)} 0)`}>{BEHIND[g]}</g>)}
        {night && <path d="M0 0h1180v820H0z" fill={NIGHT} />}
      </Scene>
      <RoundButton label="Zurück zu den Toren" onClick={onBack} style={at(32, 28)}>
        <Icon><path d="M20 12H5M11 5l-7 7 7 7" /></Icon>
      </RoundButton>
      <SpeakButton onClick={() => say(night ? "time-over" : `gate-${world}`)} style={at(1064, 28)} />
      <h1 style={{ ...at(240, 44, 700), textAlign: "center", fontSize: 44, lineHeight: 1.2, color: night ? "#fff" : INK }}>{WORLD_NAMES[world].label}</h1>
      {games.map((g, i) => {
        const { label, color } = PLACES[g]
        const stars = kids.games[g].stars.length
        return (
          <button key={g} type="button" onClick={() => onOpen(g)} className={styles.place} style={{ left: middle(i) - 180 }}>
            <Figure game={g} width={games.length > 2 ? 240 : 270} />
            <span className={styles.placeLabel} style={{ background: color }}>
              {label}
              <span role="img" aria-label={`${stars} von ${KIDS_LEVELS[g]} Sternen`} style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 4, maxWidth: 196 }}>
                {Array.from({ length: KIDS_LEVELS[g] }, (_, n) => (
                  <svg key={n} width={KIDS_LEVELS[g] > 12 ? 20 : 28} viewBox="0 0 24 24" aria-hidden="true"><path d={STAR_PATH} fill={n < stars ? "#ffc93c" : "rgba(255,255,255,.3)"} /></svg>
                ))}
              </span>
            </span>
          </button>
        )
      })}
    </Stage>
  )
}

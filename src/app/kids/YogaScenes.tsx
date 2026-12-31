// src/app/kids/YogaScenes.tsx
// One yoga exercise as a moving picture on the 1180×820 stage: place, mat, Mila and an animal.
import type { ReactNode } from "react"
import { BREATH, CAT_MOVE, MOUNTAIN, TREE_MOVE, breathAt, poseAt } from "@/lib/kidsYoga"
import { Animal } from "./Animals"
import { YogaKitten, YogaMila, YogaMilaSide } from "./YogaFigures"
import { Scene, at } from "./ui"

const Mat = ({ x, width, color, dark }: { x: number; width: number; color: string; dark: string }) => (
  <><path d={`M${x - width / 2} 676h${width}l54 66q4 10-8 10H${x - width / 2 - 46}q-12 0-8-10z`} fill={color} /><path d={`M${x - width / 2 - 54} 742h${width + 108}q4 10-8 10H${x - width / 2 - 46}q-12 0-8-10z`} fill={dark} /></>
)
const cloud = (x: number, y: number, s: number) => <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M0 40a26 26 0 0 1 6-51 40 40 0 0 1 74-12 32 32 0 0 1 44 63z" fill="#fff" opacity=".85" />
/** Light around Mila that grows and shrinks with her breath */
const Glow = ({ x, y, breath, on }: { x: number; y: number; breath: number; on: number }) => (
  <g opacity={on * 0.5}><circle cx={x} cy={y} r={236 + breath * 46} fill="#fff" opacity=".35" /><circle cx={x} cy={y} r={190 + breath * 36} fill="#fff" opacity=".45" /></g>
)
const Grass = ({ light, dark }: { light: string; dark: string }) => <><path d="M0 560q300-60 620-14t560-10v284H0z" fill={light} /><path d="M0 664q320-34 640-4t540-8v168H0z" fill={dark} /></>

/** Where the seconds go: 0–1 while holding, soft at both ends */
const holding = ([from, until]: [number, number], time: number) => Math.max(0, Math.min(1, (time - from + 0.6) / 1.2, (until - time) / 1.2))

export function MountainScene({ time }: { time: number }) {
  const on = holding(MOUNTAIN.hold, time)
  const breath = breathAt(MOUNTAIN, time) * on
  return (
    <>
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#bfe6f7" /><circle cx="960" cy="190" r="58" fill="#ffd978" />{cloud(120, 190, 1)}{cloud(800, 130, 0.7)}
        <path d="M-40 620L250 250l150 190L590 110l220 300 130-120 300 330z" fill="#8fb6dc" /><path d="M590 110l220 300 130-120 300 330H700z" fill="#7da5ce" />
        <path d="M590 110l-86 150 50-22 40 34 42-36 56 26zM250 250l-60 76 44-12 26 24 24-26 34 10zM940 290l-64 60 40-8 24 22 26-22 38 10z" fill="#fff" />
        <Grass light="#9bdc9f" dark="#7fcb8c" /><Mat x={590} width={420} color="#ffb3c7" dark="#f191ab" />
        <Glow x={590} y={450} breath={breath} on={on} />
      </Scene>
      <div style={at(425, 158)}><YogaMila pose={poseAt(MOUNTAIN, time)} breath={breath} width={330} /></div>
      <div style={{ ...at(890, 520), transform: `scale(1 ${1 + breath * 0.025})`, transformOrigin: "50% 100%" }}><Animal kind="bunny" width={170} /></div>
    </>
  )
}

const blob = (x: number, y: number, r: number, color: string) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={color} />

export function TreeScene({ time }: { time: number }) {
  const on = holding(TREE_MOVE.hold, time)
  const breath = breathAt(TREE_MOVE, time) * on
  const pose = poseAt(TREE_MOVE, time)
  // Standing on one leg is a little shaky; the crown of the big tree moves in the same wind
  const wind = Math.sin((time / BREATH) * 2 * Math.PI) + Math.sin(time * 2.3) * 0.4
  return (
    <>
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#cdeef0" />{cloud(420, 170, 0.8)}{cloud(930, 150, 1)}
        <Grass light="#a8dd8f" dark="#8ccf7d" />
        <path d="M150 640q24-120 6-250h64q-14 130 14 250 20 16 40 18H112q22-4 38-18z" fill="#9a6a43" /><path d="M196 390h24q-14 130 14 250 20 16 40 18h-60q-26-120-18-268z" fill="#855835" />
        <g transform={`translate(${wind * 3} 0)`}>{blob(90, 330, 86, "#4fae76")}{blob(290, 330, 88, "#3f9d67")}{blob(190, 250, 116, "#5dbb83")}{blob(250, 380, 70, "#4fae76")}{blob(190, 350, 56, "#5dbb83")}{blob(120, 390, 64, "#5dbb83")}{[[120, 250], [230, 210], [180, 330], [300, 320], [80, 350]].map(([x, y]) => blob(x, y, 13, "#e8465a"))}</g>
        <Mat x={620} width={420} color="#c9b8f2" dark="#ab96e0" /><Glow x={620} y={450} breath={breath} on={on} />
      </Scene>
      <div style={{ ...at(455, 158), transform: `rotate(${wind * 0.75 * pose.sole}deg)`, transformOrigin: "58% 96%" }}><YogaMila pose={pose} breath={breath} width={330} /></div>
      <div style={{ ...at(930, 530), transform: `scale(1 ${1 + breath * 0.025})`, transformOrigin: "50% 100%" }}><Animal kind="fawn" width={170} /></div>
    </>
  )
}

export function CatScene({ time }: { time: number }) {
  const breath = breathAt(CAT_MOVE, time)
  return (
    <>
      <Scene>
        <path d="M0 0h1180v820H0z" fill="#ffe9d6" /><circle cx="590" cy="560" r="300" fill="#ffd9b0" /><circle cx="590" cy="560" r="220" fill="#ffcf96" />
        {cloud(130, 210, 0.9)}{cloud(900, 170, 1)}<Grass light="#b9dd9a" dark="#9ccf86" />
        <Mat x={430} width={560} color="#a9d8f0" dark="#86bfde" />
      </Scene>
      <div style={at(150, 190)}><YogaMilaSide pose={poseAt(CAT_MOVE, time)} breath={breath} width={530} /></div>
      {/* The kitten watches first and follows a moment later */}
      <div style={at(772, 392)}><YogaKitten pose={poseAt(CAT_MOVE, time - 0.7)} breath={breath} width={330} /></div>
    </>
  )
}

export const YOGA_SCENES: { move: { name: string; seconds: number; steps: { at: number; say: string }[] }; scene: (time: number) => ReactNode }[] = [
  { move: MOUNTAIN, scene: (time) => <MountainScene time={time} /> },
  { move: TREE_MOVE, scene: (time) => <TreeScene time={time} /> },
  { move: CAT_MOVE, scene: (time) => <CatScene time={time} /> },
]

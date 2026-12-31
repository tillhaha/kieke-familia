// src/app/kids/StoryFrost.tsx
// Places and things of story 6 "Der Eispalast": ice lake, snowflakes, bells, scales, gate.
import type { ReactNode } from "react"
import type { Flake } from "@/lib/kidsPuzzles"
import { Animal } from "./Animals"
import { Princess, type Dress } from "./StoryFigures"
import { NightSky } from "./StoryWorlds"
import { STAR_PATH, Scene, Tree } from "./ui"

const SNOW = "#fff"
const SHADE = "#d3e9f6"

// ── Things ──

export function Snowball({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} aria-hidden="true" style={{ display: "block" }}>
      <ellipse cx="50" cy="90" rx="40" ry="8" fill="#5aa5d0" opacity=".45" /><circle cx="50" cy="50" r="42" fill={SNOW} />
      <path d="M88 34a42 42 0 0 1-72 41q46 14 72-41z" fill={SHADE} /><path d="M26 40q6-14 20-16" fill="none" stroke={SHADE} strokeWidth="6" strokeLinecap="round" />
    </svg>
  )
}

/** One arm of a flake, pointing to the right; every kind can be told apart at a glance */
const ARM_KINDS: ReactNode[] = [
  <path key="twigs" d="M44 0l24-24M44 0l24 24" />,
  <circle key="ball" cx="80" r="13" fill="#ffe08a" stroke="none" />,
  <path key="gem" d="M34 0l20-19 20 19-20 19z" fill="#f583ad" stroke="none" />,
  <path key="bars" d="M42-24v48M66-17v34" />,
]
const ANGLES = [-90, -30, 30, 90]

/** Half a snowflake, broken from top to bottom, in a box half as wide as high */
export function HalfFlake({ flake, side, height }: { flake: Flake; side: "left" | "right"; height: number }) {
  return (
    <svg viewBox={side === "right" ? "0 -100 100 200" : "-100 -100 100 200"} width={height / 2} height={height} aria-hidden="true" style={{ display: "block" }}>
      <g transform={side === "left" ? "scale(-1 1)" : undefined} fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round">
        {flake.map((kind, i) => <g key={i} transform={`rotate(${ANGLES[i]})`}><path d="M0 0h84" />{ARM_KINDS[kind]}</g>)}
        <circle r="13" fill="#fff" stroke="none" />
      </g>
    </svg>
  )
}

export const BELL_COLORS = [["#e8465a", "#b92c40", "Rote"], ["#ffc93c", "#e09a10", "Gelbe"], ["#3aa978", "#247a54", "Grüne"], ["#9a63d6", "#7440ad", "Lila"]]
export function IceBell({ index, width, lit }: { index: number; width: number; lit: boolean }) {
  const [color, dark] = BELL_COLORS[index]
  return (
    <svg viewBox="0 0 120 170" width={width} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      {lit && <circle cx="60" cy="90" r="84" fill="#fff3b8" />}
      <path d="M60 0v26" stroke="#5aa5d0" strokeWidth="7" /><circle cx="60" cy="150" r="13" fill={dark} />
      <path d="M60 22c34 0 40 30 42 62 1 22 8 34 14 46H4c6-12 13-24 14-46 2-32 8-62 42-62z" fill={color} /><path d="M60 22c34 0 40 30 42 62 1 22 8 34 14 46H74c14-30 14-80-14-108z" fill={dark} opacity=".5" />
      <path d="M2 124h116v14H2z" fill={dark} /><path d="M36 54q4-14 14-18" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".8" />
    </svg>
  )
}

/** A sled with Mila and the baby seal on it */
export function Sled({ dress, width }: { dress: Dress; width: number }) {
  return (
    <div style={{ position: "relative", width, height: width }}>
      <div style={{ position: "absolute", left: width * 0.14, top: 0 }}><Princess dress={dress} width={width * 0.5} arm="up" /></div>
      <div style={{ position: "absolute", left: width * 0.52, top: width * 0.34 }}><Animal kind="seal" width={width * 0.4} /></div>
      <svg viewBox="0 0 200 70" width={width} aria-hidden="true" style={{ position: "absolute", left: 0, top: width * 0.66 }}>
        <path d="M44 26v28M100 26v28M150 26v28" stroke="#8a5227" strokeWidth="8" /><path d="M10 58h160q22 0 22-22" fill="none" stroke="#8a2450" strokeWidth="9" strokeLinecap="round" />
        <path d="M14 8h168q-4 24-22 24H26Q14 30 14 8z" fill="#e0356f" /><path d="M14 8h168l-2 9H15z" fill="#f583ad" />
      </svg>
    </div>
  )
}

/** Back of the cards at the gate */
export const CardBack = ({ size }: { size: number }) => (
  <svg viewBox="-50 -50 100 100" width={size} aria-hidden="true" style={{ display: "block" }}>
    <g stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none">{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0h38M24 0l10-10M24 0l10 10" />)}</g>
  </svg>
)

/** So many stars, in rows of three */
export function Stars({ count, size }: { count: number; size: number }) {
  const rows = Math.ceil(count / 3)
  return (
    <svg viewBox="0 0 72 72" width={size} aria-hidden="true" style={{ display: "block" }}>
      {Array.from({ length: count }, (_, i) => {
        const row = Math.floor(i / 3)
        const inRow = Math.min(3, count - row * 3)
        return <path key={i} d={STAR_PATH} transform={`translate(${36 + (i % 3 - (inRow - 1) / 2) * 24 - 12} ${36 + (row - (rows - 1) / 2) * 24 - 12})`} fill="#ffc93c" stroke="#e09a10" strokeWidth="1.500" strokeLinejoin="round" />
      })}
    </svg>
  )
}

// ── Places ──

/** Snowy land from y = `ground` down; `peaks` below 1 = lower mountains */
export function SnowLand({ ground = 400, peaks = 1, children }: { ground?: number; peaks?: number; children?: ReactNode }) {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#a9d8f0" />
      <g transform={`translate(0 ${ground * (1 - peaks)}) scale(1 ${peaks})`}>
        <path d={`M0 ${ground}L190 ${ground - 210} 330 ${ground - 70} 520 ${ground - 250} 720 ${ground - 60} 900 ${ground - 230} 1180 ${ground}z`} fill="#7fb9dc" />
        <path d={`M190 ${ground - 210}l-58 64 40-12 22 22 24-26 32 14zM520 ${ground - 250}l-62 76 44-14 22 24 26-26 38 16zM900 ${ground - 230}l-66 68 42-12 26 24 24-26 44 10z`} fill="#fff" />
      </g>
      <path d={`M0 ${ground}q300-60 620-10t560-10v440H0z`} fill={SNOW} /><path d={`M0 ${ground + 150}q300 40 590 0t590 10v270H0z`} fill={SHADE} />
      {children}
    </Scene>
  )
}

export function IceLake() {
  return <SnowLand ground={190} peaks={0.42}><path d="M-20 300q300-50 640-20t580 10v430q-300 60-640 40t-580-20z" fill="#8fcdea" /></SnowLand>
}

export function FlakeForest() {
  return (
    <SnowLand>
      {[[60, 520, 1.5], [250, 440, 0.9], [930, 440, 1], [1110, 530, 1.6]].map(([x, y, s]) => (
        <g key={x}><Tree x={x} y={y} scale={s} light="#4c9aa8" dark="#3b8494" /><path d={`M${x} ${y - 150 * s}l${26 * s} ${36 * s}q${-26 * s} ${-12 * s} ${-52 * s} 0z`} fill="#fff" /></g>
      ))}
    </SnowLand>
  )
}

/** Arch of ice the bells hang from, at y = 230 */
export function BellArch() {
  return (
    <SnowLand>
      <path d="M170 640V330q0-150 420-150t420 150v310h-70V350q0-92-350-92t-350 92v290z" fill="#5aa5d0" /><path d="M186 640V332q0-136 404-136t404 136v308h-16V338q0-122-388-122T202 338v302z" fill="#bfe6f7" />
    </SnowLand>
  )
}

/** The palace from outside, gate from y = 170 to 700 */
export function PalaceGate() {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#a9d8f0" />
      <path d="M0 720V170l60-120 60 120v40h70V130l50-90 50 90v80h600v-80l50-90 50 90v80h70v-40l60-120 60 120v550z" fill="#6fb2da" />
      <path d="M60 50l60 120H0zM240 40l50 90H190zM940 40l50 90H890zM1120 50l60 120h-120z" fill="#e9f7fd" />
      <path d="M98 720V300c0-164 150-164 492-164s492 0 492 164v420z" fill="#e9f7fd" /><path d="M126 720V304c0-140 130-140 464-140s464 0 464 140v416z" fill="#4a92c4" />
      <path d="M0 700q300-24 590 0t590 0v120H0z" fill="#fff" />
    </Scene>
  )
}

export function PalaceHall() {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#8ec9e8" />
      {[90, 330, 850, 1090].map((x) => <g key={x}><path d={`M${x - 34} 90h68v560h-68z`} fill="#d8f1fb" /><path d={`M${x + 8} 90h26v560H${x + 8}z`} fill="#b5dff2" /><path d={`M${x - 50} 70h100v34H${x - 50}zM${x - 50} 630h100v34H${x - 50}z`} fill="#fff" /></g>)}
      {[150, 210, 260, 880, 930, 985].map((x, i) => <path key={x} d={`M${x} 0h40l-20 ${70 + (i % 3) * 34}z`} fill="#e9f7fd" />)}
      <path d="M0 650h1180v170H0z" fill="#c4e6f5" /><path d="M0 650h1180v14H0z" fill="#fff" />
      <path d="M430 664h320l90 156H340z" fill="#7c5cc4" /><path d="M430 664h26l-76 156h-40zM724 664h26l90 156h-40z" fill="#ffc93c" />
    </Scene>
  )
}

/** Where the sled stops on its way down (top left corner of a sled 240 wide), and how steep the hill is there */
export const SLED_STOPS = [[10, 124, 18], [180, 211, 35], [360, 328, 27], [550, 406, 17], [740, 455, 13], [920, 491, 10]]
export function SledHill() {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#a9d8f0" /><circle cx="1010" cy="250" r="60" fill="#ffe08a" />
      <path d="M0 820V330q160 0 330 130t400 190 450 90v80z" fill="#fff" /><path d="M0 820V480q200 50 420 190t760 100v50z" fill={SHADE} />
      {[[470, 440, 0.9], [760, 560, 1], [1120, 660, 1.2]].map(([x, y, s]) => <Tree key={x} x={x} y={y} scale={s} light="#4c9aa8" dark="#3b8494" />)}
    </Scene>
  )
}

export function SnowNight() {
  return <NightSky><path d="M0 560q300-90 620-20t560-20v300H0z" fill="#c9d8f2" /><path d="M0 680q320-50 640 0t540-10v150H0z" fill="#aebfe4" /></NightSky>
}

export const AURORA = ["#4fe0a8", "#6cb8ea", "#c58bf2", "#f583ad", "#ffd23f"]

// ── What the secret words of the gate mean ──

export const FROST_SECRETS = {
  MOND: <svg viewBox="0 0 100 100" width={190} aria-hidden="true"><path d="M62 6a45 45 0 1 0 30 66A40 40 0 0 1 62 6z" fill="#ffc93c" stroke="#e09a10" strokeWidth="4" strokeLinejoin="round" /></svg>,
  STERN: <svg viewBox="0 0 24 24" width={210} aria-hidden="true"><path d={STAR_PATH} fill="#ffc93c" stroke="#e09a10" strokeWidth=".8" strokeLinejoin="round" /></svg>,
  SCHNEE: (
    <svg viewBox="0 0 120 120" width={220} aria-hidden="true" style={{ borderRadius: 34 }}>
      <path d="M0 0h120v120H0z" fill="#8ec9e8" /><path d="M0 86q30-18 62-6t58-6v46H0z" fill="#fff" /><path d="M0 108q40-12 120-4v16H0z" fill={SHADE} />
      {[[24, 24], [66, 16], [98, 40], [44, 54], [80, 66], [14, 62]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`} stroke="#fff" strokeWidth="3" strokeLinecap="round"><path d="M-9 0H9M-4.500-8L4.500 8M4.500-8L-4.500 8" /></g>)}
    </svg>
  ),
}

// ── Pictures on the choice cards (400×430) ──

const snow = <><path d="M0 0h400v430H0z" fill="#a9d8f0" /><path d="M0 280q200-60 400 0v150H0z" fill="#fff" /></>
const flakeAt = (x: number, y: number, s: number) => <g key={x} transform={`translate(${x} ${y}) scale(${s})`} stroke="#fff" strokeWidth="9" strokeLinecap="round" fill="none">{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0h50M30 0l14-14M30 0l14 14" />)}</g>
export const FROST_CARDS: Record<"flakes" | "bells" | "sled" | "lights", ReactNode> = {
  flakes: <>{snow}<path d="M0 0h400v430H0z" fill="#5aa5d0" /><Tree x={70} y={340} scale={1.5} light="#4c9aa8" dark="#3b8494" /><Tree x={340} y={350} scale={1.7} light="#4c9aa8" dark="#3b8494" />{flakeAt(200, 150, 1.7)}{flakeAt(66, 70, 0.65)}{flakeAt(338, 76, 0.75)}<path d="M0 336q200-30 400 0v94H0z" fill="#fff" /></>,
  bells: (
    <>
      {snow}<path d="M40 60h320v26H40z" fill="#5aa5d0" />
      {[[100, 0], [200, 1], [300, 2]].map(([x, i]) => <g key={x} transform={`translate(${x} 76) scale(.84)`}><path d="M0 0v30" stroke="#5aa5d0" strokeWidth="7" /><circle cy="152" r="12" fill={BELL_COLORS[i][1]} /><path d="M0 26c30 0 34 28 36 56 1 20 7 32 12 50h-96c5-18 11-30 12-50 2-28 6-56 36-56z" fill={BELL_COLORS[i][0]} /><path d="M-50 126H50v13H-50z" fill={BELL_COLORS[i][1]} /></g>)}
    </>
  ),
  sled: <><path d="M0 0h400v430H0z" fill="#a9d8f0" /><path d="M0 170q150 20 240 110t160 90v60H0z" fill="#fff" /><g transform="translate(128 88) rotate(29)"><path d="M34 60v36M150 60v36" stroke="#8a5227" strokeWidth="11" /><path d="M0 100h180q34 0 34-36" fill="none" stroke="#8a2450" strokeWidth="12" strokeLinecap="round" /><path d="M4 34h190q-6 32-28 32H22Q4 62 4 34z" fill="#e0356f" /></g></>,
  lights: <><path d="M0 0h400v430H0z" fill="#1d1b4b" />{AURORA.slice(0, 4).map((c, i) => <path key={c} d={`M${30 + i * 88} 290q-34-90 12-160t-8-140h64q34 60-4 136t10 164z`} fill={c} opacity=".75" />)}<path d="M0 290q200-60 400 0v140H0z" fill="#c9d8f2" /></>,
}

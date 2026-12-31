// src/app/kids/StoryCastle.tsx
// Scenery and props of story 5 "Wer hat vom Kuchen genascht?", drawn on the 1180×820 stage.
import type { ReactNode } from "react"
import type { Suspect } from "@/lib/kidsPuzzles"
import { Animal } from "./Animals"
import { CARD_PICTURES, Berry } from "./StoryScenes"
import { INK, Scene } from "./ui"

// ── Things on the table ──

/** Drawn in 100×100 and standing on the bottom edge */
export const THINGS: { name: string; picture: ReactNode }[] = [
  { name: "Teekanne", picture: (
    <>
      <path d="M78 52q22-4 16 18-6 16-22 12v-10q10 2 12-6 2-8-8-6z" fill="#4a98d0" />
      <path d="M26 58L4 44l4-8 24 8z" fill="#4a98d0" />
      <path d="M20 66q0-28 32-28t32 28q0 32-22 32H42Q20 98 20 66z" fill="#6cb8ea" />
      <path d="M30 40q22-16 44 0z" fill="#4a98d0" /><circle cx="52" cy="28" r="7" fill="#ffc93c" />
      <path d="M22 66q30 12 60 0v9q-30 12-60 0z" fill="#dcf1ff" />
    </>) },
  { name: "Tasse", picture: (
    <>
      <path d="M70 50q24-2 20 20-4 16-24 12v-10q12 2 13-6 1-7-9-6z" fill="#c9487c" />
      <path d="M14 40h60v30q0 24-22 24H36Q14 94 14 70z" fill="#f583ad" /><ellipse cx="44" cy="40" rx="30" ry="8" fill="#7a4a2b" />
      <path d="M44 78c-14-10-10-22 0-15 10-7 14 5 0 15z" fill="#fff" /><path d="M6 94h76v5H6z" fill="#e0608f" />
    </>) },
  { name: "Apfel", picture: (
    <>
      <path d="M50 36C22 18 6 42 12 66s22 38 38 30c16 8 32-6 38-30S78 18 50 36z" fill="#3aa978" />
      <path d="M50 38q-2-18 6-26" fill="none" stroke="#7a4a2b" strokeWidth="7" strokeLinecap="round" /><path d="M58 24q16-16 30-6-10 16-30 6z" fill="#2c8a63" />
      <path d="M24 56q2-12 12-12" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".7" />
    </>) },
  { name: "Kerze", picture: (
    <>
      <path d="M50 2q18 22 0 34Q32 24 50 2z" fill="#ff9d3c" /><path d="M50 16q8 10 0 18-8-8 0-18z" fill="#ffe08a" />
      <path d="M36 42h28v44H36z" fill="#fff3c9" /><path d="M36 42h28v12q-6 10-10 0t-10 4-8-6z" fill="#ffd23f" />
      <path d="M14 84h72l-8 14H22z" fill="#9a7bb8" />
    </>) },
  { name: "Blume", picture: (
    <>
      <path d="M50 40v26" stroke="#2c8a63" strokeWidth="7" /><path d="M50 58q18-14 26 0-14 10-26 0z" fill="#2c8a63" />
      {[0, 72, 144, 216, 288].map((r) => <circle key={r} cx="50" cy="12" r="12" fill="#e0356f" transform={`rotate(${r} 50 26)`} />)}
      <circle cx="50" cy="26" r="10" fill="#ffc93c" /><path d="M32 62h36l-5 36H37z" fill="#6cb8ea" /><path d="M35 78h30l-1 8H36z" fill="#fff" />
    </>) },
  { name: "Geschenk", picture: (
    <>
      <path d="M12 44h76v54H12z" fill="#ffc93c" /><path d="M8 32h84v18H8z" fill="#f0b026" /><path d="M42 32h16v66H42z" fill="#e0356f" />
      <path d="M50 32Q20 34 24 16q14-8 26 16zM50 32q30 2 26-16-14-8-26 16z" fill="none" stroke="#e0356f" strokeWidth="8" strokeLinejoin="round" />
    </>) },
  { name: "Krone", picture: (
    <>
      <path d="M14 94L6 38l22 18 22-34 22 34 22-18-8 56z" fill="#ffc93c" /><path d="M14 94l-2-14h76l-2 14z" fill="#f2a516" />
      <circle cx="50" cy="66" r="9" fill="#e0356f" /><circle cx="50" cy="20" r="7" fill="#ffe08a" /><circle cx="7" cy="36" r="6" fill="#ffe08a" /><circle cx="93" cy="36" r="6" fill="#ffe08a" />
    </>) },
  { name: "Ball", picture: (
    <>
      <circle cx="50" cy="60" r="38" fill="#fff" /><path d="M50 22a38 38 0 0 1 33 19L50 60zM88 60a38 38 0 0 1-19 33L50 60zM31 93a38 38 0 0 1-19-33h38z" fill="#3f8fd6" /><path d="M83 41q5 9 5 19H50zM69 93a38 38 0 0 1-38 0l19-33z" fill="#ffd23f" />
      <circle cx="50" cy="60" r="38" fill="none" stroke={INK} strokeOpacity=".18" strokeWidth="3" />
    </>) },
  { name: "Schlüssel", picture: (
    <>
      <circle cx="28" cy="70" r="18" fill="none" stroke="#e09a10" strokeWidth="12" />
      <path d="M44 70h48M74 70v20M90 70v16" stroke="#e09a10" strokeWidth="12" strokeLinecap="round" />
    </>) },
]

export function Thing({ index, size }: { index: number; size: number }) {
  return <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>{THINGS[index].picture}</svg>
}

// ── The cake ──

/** Drawn in 320×300; `bitten` = a slice is missing */
export function PartyCake({ width, bitten }: { width: number; bitten?: boolean }) {
  return (
    <svg viewBox="0 0 320 300" width={width} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      <ellipse cx="160" cy="262" rx="156" ry="34" fill="#fff" /><ellipse cx="160" cy="256" rx="134" ry="26" fill="#e4dcef" />
      <path d="M40 118v118a120 30 0 0 0 240 0V118z" fill="#f7c98b" /><path d="M40 178a120 30 0 0 0 240 0v20a120 30 0 0 1-240 0z" fill="#e0356f" />
      <path d="M40 118v22q22 36 40 22 20 32 40 6 20 30 40 2 20 28 40-2 20 26 40-6 18 14 40-22v-22z" fill="#f9b3cd" /><ellipse cx="160" cy="118" rx="120" ry="30" fill="#fcd0e0" />
      {bitten && (
        <>
          {/* The two sides of the gap, both starting in the middle of the cake, and the plate between them */}
          <path d="M160 236l-41 28.200a120 30 0 0 0 133-8.900z" fill="#e4dcef" />
          <path d="M160 118l-41 28.200v118l41-28.200z" fill="#eec48a" /><path d="M160 118l92 19.300v118l-92-19.300z" fill="#fbe3bd" />
          <path d="M160 178l-41 28.200v20l41-28.200 92 19.300v-20z" fill="#e0356f" /><path d="M160 118l-41 28.200v16l41-28.200 92 19.300v-16z" fill="#f9b3cd" />
          <circle cx="176" cy="268" r="6" fill="#d99a5b" /><circle cx="198" cy="262" r="4" fill="#d99a5b" />
        </>
      )}
      {[[84, 108], [160, 92], [236, 108]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="15" fill="#e0356f" /><path d={`M${x - 7} ${y - 3}q2-6 8-6`} fill="none" stroke="#fff" strokeWidth="3.500" strokeLinecap="round" opacity=".8" /></g>)}
    </svg>
  )
}

export function Cookie({ size, eaten }: { size: number; eaten?: boolean }) {
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} aria-hidden="true" style={{ display: "block" }}>
      {eaten ? (
        <>
          <circle r="42" fill="none" stroke="#b9753f" strokeWidth="5" strokeDasharray="9 12" strokeLinecap="round" />
          {[[-16, 10], [4, 18], [16, 6], [-2, -4]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.500" fill="#b9753f" />)}
        </>
      ) : (
        <>
          <circle r="44" fill="#b9753f" /><circle r="38" fill="#e3a868" />
          {[[-16, -14], [14, -18], [2, 4], [-20, 14], [20, 14], [0, 26]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="6.500" fill="#64391f" />)}
        </>
      )}
    </svg>
  )
}

/** Over the plate of cookies */
export function Lid({ width }: { width: number }) {
  return (
    <svg viewBox="0 0 400 200" width={width} aria-hidden="true" style={{ display: "block" }}>
      <circle cx="200" cy="20" r="17" fill="#f0b026" />
      <path d="M12 182V120Q12 34 110 34h180q98 0 98 86v62z" fill="#b9c6dd" /><path d="M290 34q98 0 98 86v62h-56v-62q0-70-42-86z" fill="#93a5c4" />
      <path d="M46 142v-20q2-46 50-54" fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" opacity=".8" /><path d="M2 178h396v18H2z" fill="#7287a5" />
    </svg>
  )
}

export function Lens({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 120 120" width={size} aria-hidden="true" style={{ display: "block" }}>
      <path d="M76 76l34 34" stroke="#a34a08" strokeWidth="17" strokeLinecap="round" /><circle cx="50" cy="50" r="38" fill="#dcf1ff" stroke="#ffc93c" strokeWidth="11" />
      <path d="M28 46a24 24 0 0 1 18-20" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
    </svg>
  )
}

export function Crumbs({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 120 120" width={size} aria-hidden="true" style={{ display: "block" }}>
      {[[14, 100, 9], [32, 84, 6], [44, 92, 4], [52, 68, 8], [70, 74, 4], [72, 52, 6], [90, 40, 9], [84, 26, 4], [106, 18, 6]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={r > 7 ? "#d99a5b" : "#b9753f"} />)}
    </svg>
  )
}

// ── Who was it? ──

/** How far the eyes lie above or below those of the bunny (Animals.tsx) */
const EYES: Record<Suspect["kind"], number> = { bunny: 0, fox: 0, kitten: -2, seal: -8, chick: -10 }

const hat = (
  <>
    <path d="M70-10h60l4 50H66z" fill="#3f5fb5" /><path d="M67 24h66l1 16H66z" fill="#ffc93c" /><ellipse cx="100" cy="42" rx="52" ry="10" fill="#33498c" />
  </>
)
const glasses = (
  <>
    <path d="M91 104q9-8 18 0M44 100l-16-6M156 100l16-6" fill="none" stroke="#c2263f" strokeWidth="6" strokeLinecap="round" />
    <circle cx="67" cy="104" r="24" fill="#fff" fillOpacity=".25" stroke="#c2263f" strokeWidth="6" /><circle cx="133" cy="104" r="24" fill="#fff" fillOpacity=".25" stroke="#c2263f" strokeWidth="6" />
  </>
)

export function SuspectFigure({ suspect, width }: { suspect: Suspect; width: number }) {
  return (
    <span style={{ position: "relative", display: "block" }}>
      <Animal kind={suspect.kind} width={width} />
      <svg viewBox="-4 -8 208 230" width={width} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {/* The bunny's is small and sits between the ears: they are a clue */}
        {suspect.hat && (suspect.kind === "bunny" ? <g transform="translate(40 24) scale(.6)">{hat}</g> : hat)}
        {suspect.glasses && <g transform={`translate(0 ${EYES[suspect.kind]})`}>{glasses}</g>}
      </svg>
    </span>
  )
}

/** What Katja says about the culprit, as a picture: crossed out = it doesn't have that */
export function CluePicture({ about, yes, size }: { about: "ears" | "hat" | "glasses"; yes: boolean; size: number }) {
  return (
    <svg viewBox="0 0 120 120" width={size} aria-hidden="true" style={{ display: "block" }}>
      {about === "ears" && <path d="M46 112C24 70 24 8 40 8s22 50 20 104zM74 112c22-42 22-104 6-104S58 58 60 112z" fill="#eadcf5" stroke="#9a7bb8" strokeWidth="5" />}
      {about === "ears" && <path d="M44 88C34 62 34 30 40 30s10 28 10 56zM76 88c10-26 10-58 4-58s-10 28-10 56z" fill="#f7a8c4" />}
      {about === "hat" && <g transform="translate(-30 40) scale(.9)">{hat}</g>}
      {about === "glasses" && <g transform="translate(-20 -23) scale(.8)">{glasses}</g>}
      {!yes && <path d="M106 14l-92 92" stroke="#d3263a" strokeWidth="11" strokeLinecap="round" />}
    </svg>
  )
}

// ── Rooms ──

export function DiningRoom() {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#efe0f5" /><path d="M0 0h1180v112H0z" fill="#dcc6e8" />
      {[120, 860].map((x) => (
        <g key={x} transform={`translate(${x} 160)`}>
          <path d="M0 250V100a100 100 0 0 1 200 0v150z" fill="#9a7bb8" /><path d="M16 236V100a84 84 0 0 1 168 0v136z" fill="#9fdcf3" /><path d="M16 236v-46q80-50 168 0v46z" fill="#8fd19a" />
          <path d="M100 16v220M16 130h168" stroke="#9a7bb8" strokeWidth="10" />
        </g>
      ))}
      <path d="M0 560h1180v260H0z" fill="#fff" /><path d="M0 560h1180v26H0z" fill="#f9d3e2" />
      <path d="M0 586h1180v14q-24 34-49 0t-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0-49 0z" fill="#f583ad" />
    </Scene>
  )
}

const BOOKS = ["#e0356f", "#3f8fd6", "#ffc93c", "#3aa978", "#9a63d6", "#ff9d5c"]
const shelf = (x: number, y: number, books: number) => (
  <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
    {Array.from({ length: books }, (_, i) => <path key={i} d={`M${i * 24} 0v-${66 + ((i * 7) % 4) * 9}h20V0z`} fill={BOOKS[(i * 5 + (x + y) / 10) % 6 | 0]} />)}
    <path d={`M-10 0h${books * 24 + 16}v14H-10z`} fill="#64391f" />
  </g>
)

/** Big closed door behind the letter lock, from the floor at y = 700 up */
export const BigDoor = () => (
  <>
    <path d="M230 716V300Q230 92 640 92t410 208v416z" fill="#8a5227" /><path d="M254 716V304q0-188 386-188t386 188v412z" fill="#a8683a" />
    {[383, 512, 640, 768, 897].map((x) => <path key={x} d={`M${x} 130v586`} stroke="#8a5227" strokeWidth="6" />)}
  </>
)

export function LockedDoor() {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#efe0f5" /><path d="M0 0h1180v92H0z" fill="#dcc6e8" />
      <path d="M0 700h1180v120H0z" fill="#9a7bb8" /><path d="M0 700h1180v14H0z" fill="#8565a5" />
      <BigDoor />
    </Scene>
  )
}

export function Library() {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#a8683a" /><path d="M0 0h1180v112H0z" fill="#6b3f1f" />
      {[230, 360, 490].map((y) => [shelf(26, y, 13), shelf(850, y, 13)])}
      <path d="M0 640h1180v180H0z" fill="#7d2b4a" /><path d="M0 640h1180v14H0z" fill="#64203a" />
    </Scene>
  )
}

/** Kitchen with a worktop from y = 520 down */
export function Worktop({ children }: { children?: ReactNode }) {
  return <Scene><path d="M0 520h1180v300H0z" fill="#b9753f" /><path d="M0 504h1180v26H0z" fill="#8a5227" />{children}</Scene>
}

// ── What can go on the new cake ──

export const TOPPINGS: ReactNode[] = [
  <Berry key="berry" size={58} />,
  <svg key="heart" width="56" height="56" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 36C-6 18 6 0 20 11 34 0 46 18 20 36z" fill="#b98ae0" /></svg>,
  <svg key="candle" width="44" height="80" viewBox="0 0 40 74" aria-hidden="true"><path d="M20 0q14 16 0 25Q6 16 20 0z" fill="#ff9d3c" /><path d="M12 28h16v44H12z" fill="#6cb8ea" /><path d="M12 40l16-8v9l-16 8zM12 58l16-8v9l-16 8z" fill="#fff" /></svg>,
  <svg key="star" width="58" height="58" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8z" fill="#ffc93c" /></svg>,
]

// ── Pictures on the choice cards (400×430) ──

export const CAKE_CARDS: Record<"kitchen" | "library" | "share" | "bake", ReactNode> = {
  kitchen: CARD_PICTURES.kitchen,
  library: (
    <>
      <path d="M0 0h400v430H0z" fill="#a8683a" />{[96, 206, 316].map((y) => shelf(18, y, 15))}<path d="M0 330h400v100H0z" fill="#7d2b4a" />
      <path d="M200 236q-60-30-130-10v100q70-20 130 10 60-30 130-10V226q-70-20-130 10z" fill="#fff" /><path d="M200 236v100" stroke="#d3c6de" strokeWidth="6" />
      <path d="M92 256q44-8 84 10M92 284q44-8 84 10M224 266q40-18 84-10M224 294q40-18 84-10" fill="none" stroke="#b9abd2" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  share: CARD_PICTURES.picnic,
  bake: (
    <>
      <path d="M0 0h400v430H0z" fill="#ffe8c4" /><path d="M0 270h400v160H0z" fill="#b9753f" /><path d="M0 258h400v22H0z" fill="#8a5227" />
      <path d="M70 180h200q-4 110-100 110T70 180z" fill="#6cb8ea" /><ellipse cx="170" cy="180" rx="100" ry="24" fill="#4a98d0" /><ellipse cx="170" cy="182" rx="84" ry="16" fill="#fbe3bd" />
      <path d="M186 178L300 60" stroke="#d99a5b" strokeWidth="17" strokeLinecap="round" />
      <path d="M306 236q26-34 40 2 6 40-20 40t-20-42z" fill="#fff3e2" /><path d="M92 90c-26-18-14-36 0-25 14-11 26 7 0 25z" fill="#e0356f" />
    </>
  ),
}

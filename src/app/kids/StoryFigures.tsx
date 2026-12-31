// src/app/kids/StoryFigures.tsx
// Characters of the princess adventure (original drawings, same style as Animals.tsx):
// Princess Mila in one of three dresses and the mermaid Nila (viewBox 0 0 200 300), the baby
// dragon Funki, his mother and the unicorn (0 0 200 220).
import type { CSSProperties } from "react"

export const DRESSES = ["pink", "blue", "yellow"] as const
export type Dress = (typeof DRESSES)[number]

/** [dress, its shaded side, trim and pattern] */
const COLORS: Record<Dress, [string, string, string]> = {
  pink: ["#f583ad", "#e0608f", "#ffd9e7"],
  blue: ["#6cb8ea", "#4a98d0", "#dcf1ff"],
  yellow: ["#ffcf4a", "#f0b026", "#fff3c9"],
}
export const HAIR = "#7a4a2b"
export const HAIR_DARK = "#64391f"
export const SKIN = "#fbd9bd"
const INK = "#2b1a3d"

const heart = "M0 5C-9-2-6-9-1.500-7.500Q0-7 0-5Q0-7 1.500-7.500C6-9 9-2 0 5z"
const star = "M0-8l2.400 5 5.600.7-4.100 3.800 1.100 5.500L0 4.300-5 7l1.100-5.500L-8-2.300l5.600-.7z"
const flower = "M0 0C-5-3-4-9 0-9S5-3 0 0C3-5 9-4 9 0S3 5 0 0C5 3 4 9 0 9S-5 3 0 0C-3 5-9 4-9 0S-3-5 0 0z"
const PATTERN: Record<Dress, string> = { pink: heart, blue: star, yellow: flower }
const SPOTS = [[66, 262], [92, 236], [118, 264], [139, 240], [44, 278], [154, 279]]

const Face = ({ hair, dark }: { hair: string; dark: string }) => (
    <>
      <circle cx="30" cy="112" r="10" fill={SKIN} />
      <circle cx="170" cy="112" r="10" fill={SKIN} />
      <ellipse cx="100" cy="104" rx="70" ry="58" fill={SKIN} />
      <path d="M100 30c44 0 74 28 74 74-20-6-36-20-44-38-18 22-62 34-104 40 0-46 30-76 74-76z" fill={hair} />
      <path d="M130 66q8 18 44 38 0-14-3-26-16-2-41-12z" fill={dark} />
      <ellipse cx="68" cy="112" rx="12" ry="14" fill={INK} />
      <circle cx="64" cy="107" r="4.500" fill="#fff" />
      <circle cx="72" cy="117" r="2" fill="#fff" />
      <ellipse cx="132" cy="112" rx="12" ry="14" fill={INK} />
      <circle cx="128" cy="107" r="4.500" fill="#fff" />
      <circle cx="136" cy="117" r="2" fill="#fff" />
      <path d="M56 104l-7-4M144 104l7-4" stroke={INK} strokeWidth="3.500" strokeLinecap="round" />
      <ellipse cx="50" cy="134" rx="11" ry="7" fill="#f7a8a4" />
      <ellipse cx="150" cy="134" rx="11" ry="7" fill="#f7a8a4" />
      <path d="M97 126q3 3 6 0" fill="none" stroke="#e0a27e" strokeWidth="3" strokeLinecap="round" />
      <path d="M88 137q12 13 24 0" fill="none" stroke={INK} strokeWidth="3.500" strokeLinecap="round" />
    </>
)

/** `arm` up = waving or reaching */
export function Princess({ dress, width, arm = "down", style }: { dress: Dress; width: number; arm?: "down" | "up"; style?: CSSProperties }) {
  const [main, shade, trim] = COLORS[dress]
  return (
    <svg viewBox="0 0 200 300" width={width} aria-hidden="true" style={{ display: "block", overflow: "visible", ...style }}>
      {/* long hair behind the body */}
      <path d="M100 26c50 0 82 32 82 78 0 34 4 58-6 86-6 16-26 14-34 2H58c-8 12-28 14-34-2-10-28-6-52-6-86 0-46 32-78 82-78z" fill={HAIR_DARK} />
      <path d="M80 284v10M120 284v10" stroke={shade} strokeWidth="14" strokeLinecap="round" />
      {/* arms */}
      <path d="M72 182q-22 14-27 40" fill="none" stroke={SKIN} strokeWidth="13" strokeLinecap="round" />
      {arm === "up"
        ? <path d="M128 184q30-4 45-34" fill="none" stroke={SKIN} strokeWidth="13" strokeLinecap="round" />
        : <path d="M128 182q22 14 27 40" fill="none" stroke={SKIN} strokeWidth="13" strokeLinecap="round" />}
      {/* dress */}
      <path d="M76 166h48l6 40q34 32 44 76-74 20-148 0 10-44 44-76z" fill={main} />
      <path d="M124 166l6 40q34 32 44 76-21 6-43 8 10-48-17-84l-2-40z" fill={shade} />
      <path d="M26 282q74 20 148 0l2 8q-76 20-152 0z" fill={trim} />
      <path d="M70 202q30 10 60 0v9q-30 10-60 0z" fill={trim} />
      {SPOTS.map(([x, y]) => <path key={x} d={PATTERN[dress]} transform={`translate(${x} ${y})`} fill={trim} />)}
      <circle cx="73" cy="178" r="14" fill={main} />
      <circle cx="127" cy="178" r="14" fill={shade} />
      <path d="M90 154h20v12q-10 9-20 0z" fill="#f2c4a2" />
      {/* head */}
      <Face hair={HAIR} dark={HAIR_DARK} />
      {/* crown */}
      <path d="M72 38l-5-28 18 12 15-20 15 20 18-12-5 28q-28-8-56 0z" fill="#ffc93c" />
      <path d="M72 38q28-8 56 0l1-8q-29-8-58 0z" fill="#f2a516" />
      <circle cx="100" cy="20" r="5" fill={dress === "pink" ? "#6cb8ea" : "#e0356f"} />
      <circle cx="67" cy="10" r="4" fill="#ffe08a" />
      <circle cx="133" cy="10" r="4" fill="#ffe08a" />
    </svg>
  )
}

/** `mama` = Funki's mother: big wings and lashes */
export function Dragon({ width, mama, style }: { width: number; mama?: boolean; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 200 220" width={width} aria-hidden="true" style={{ display: "block", overflow: "visible", ...style }}>
      {mama && <path d="M62 170Q-10 176-62 96q34-8 52 8-14-34-6-66 40 10 50 48 8-20 26-26zM138 170q72 6 124-74-34-8-52 8 14-34 6-66-40 10-50 48-8-20-26-26z" fill="#ff9d5c" />}
      <path d="M138 204q52 6 50-34" fill="none" stroke="#49b39a" strokeWidth="18" strokeLinecap="round" />
      <path d="M189 142q20 14 14 34-14-4-16-4t-16 4q-4-20 18-34z" fill="#ffb347" />
      <path d="M58 172Q14 172 6 132q16-2 22 6 4-14 18-14 0 14 24 26zM142 172q44 0 52-40-16-2-22 6-4-14-18-14 0 14-24 26z" fill="#ffb347" />
      <path d="M56 214q-6-62 44-62t44 62z" fill="#5cc7ad" />
      <path d="M76 214q-2-44 24-44t24 44z" fill="#fdf0c8" />
      <path d="M81 188q19 6 38 0M79 201q21 6 42 0" fill="none" stroke="#ecd79a" strokeWidth="3.500" strokeLinecap="round" />
      <path d="M66 48Q52 30 58 12q18 6 24 28zM134 48q14-18 8-36-18 6-24 28z" fill="#fdf0c8" />
      <path d="M88 40l12-22 12 22z" fill="#ffb347" />
      <path d="M32 92Q8 84 10 62q20 0 34 16zM168 92q24-8 22-30-20 0-34 16z" fill="#49b39a" />
      <ellipse cx="100" cy="98" rx="74" ry="62" fill="#6fd6bc" />
      <path d="M174 98c0 36-33 62-74 62-26 0-48-10-61-26 44 14 106 4 131-54 3 6 4 12 4 18z" fill="#5cc7ad" />
      <ellipse cx="100" cy="132" rx="40" ry="23" fill="#c9f2e4" />
      <ellipse cx="66" cy="96" rx="14" ry="16" fill={INK} />
      <circle cx="62" cy="91" r="5" fill="#fff" />
      <circle cx="70" cy="102" r="2.200" fill="#fff" />
      <ellipse cx="134" cy="96" rx="14" ry="16" fill={INK} />
      <circle cx="130" cy="91" r="5" fill="#fff" />
      <circle cx="138" cy="102" r="2.200" fill="#fff" />
      <ellipse cx="46" cy="122" rx="11" ry="7" fill="#f7a8c4" />
      <ellipse cx="154" cy="122" rx="11" ry="7" fill="#f7a8c4" />
      <circle cx="90" cy="122" r="3.500" fill="#3c8f7c" />
      <circle cx="110" cy="122" r="3.500" fill="#3c8f7c" />
      <path d="M85 135q15 13 30 0" fill="none" stroke={INK} strokeWidth="3.500" strokeLinecap="round" />
      <path d="M92 139l4 7 4-6z" fill="#fff" />
      {mama && <path d="M53 86l-9-6M56 80l-6-9M147 86l9-6M144 80l6-9" stroke={INK} strokeWidth="4" strokeLinecap="round" />}
    </svg>
  )
}

/** Rainbow colours from the outside in */
export const RAINBOW = ["#e8465a", "#ff9d3c", "#ffd23f", "#4fb878", "#3f8fd6", "#9a63d6"]
const LOCKS = [
  "M44 66Q8 78 14 116q28 0 40-24z", "M36 98Q2 118 16 150q28-6 34-32z", "M42 128q-26 22-6 50 24-12 24-36z",
  "M156 66q36 12 30 50-28 0-40-24z", "M164 98q34 20 20 52-28-6-34-32z", "M158 128q26 22 6 50-24-12-24-36z",
]

/** `bright`: how many locks of its mane have their colour back (0 to 6) */
export function Unicorn({ width, bright = 6, style }: { width: number; bright?: number; style?: CSSProperties }) {
  const mane = (i: number) => (i < bright ? RAINBOW[i] : i % 2 ? "#c3bfd0" : "#aeaabf")
  const all = bright >= 6
  return (
    <svg viewBox="0 -40 200 260" width={width} aria-hidden="true" style={{ display: "block", overflow: "visible", ...style }}>
      <path d="M140 200q48 8 46-30 14 40-10 52-22 8-38-8z" fill={mane(5)} />
      <path d="M58 214q-6-60 42-60t42 60z" fill={all ? "#fff" : "#e6e3ec"} />
      <path d="M80 214q-2-40 20-40t20 40z" fill={all ? "#ffe3ef" : "#d6d2df"} />
      {LOCKS.map((d, i) => <path key={d} d={d} fill={mane(i)} />)}
      <path d="M52 62L42 12l42 28zM148 62l10-50-42 28z" fill={all ? "#fff" : "#e6e3ec"} />
      <path d="M57 48l-5-22 20 14zM143 48l5-22-20 14z" fill={all ? "#ffb3cf" : "#c9c5d4"} />
      <ellipse cx="100" cy="98" rx="68" ry="60" fill={all ? "#fff" : "#efedf3"} />
      <path d="M168 98c0 34-30 60-68 60-22 0-42-9-54-24 40 14 98 6 120-52 1 5 2 11 2 16z" fill={all ? "#f1e6fb" : "#dcd8e4"} />
      <path d="M88 44L100-34l12 78z" fill={all ? "#ffc93c" : "#cbc7b8"} />
      <path d="M91 24l19 6M94 4l13 5M97-14l7 3" stroke={all ? "#f2a516" : "#aeaa9c"} strokeWidth="5" strokeLinecap="round" />
      <path d="M100 36q-34 2-44 34 28 2 44-20z" fill={mane(0)} /><path d="M100 36q34 2 44 34-28 2-44-20z" fill={mane(4)} />
      <path d="M84 40q16-10 32 0-4 26-16 30-12-4-16-30z" fill={mane(2)} />
      <ellipse cx="100" cy="132" rx="38" ry="24" fill={all ? "#ffe3ef" : "#d6d2df"} />
      <ellipse cx="66" cy="102" rx="12" ry="14" fill={INK} /><circle cx="62" cy="97" r="4.500" fill="#fff" /><circle cx="70" cy="107" r="2" fill="#fff" />
      <ellipse cx="134" cy="102" rx="12" ry="14" fill={INK} /><circle cx="130" cy="97" r="4.500" fill="#fff" /><circle cx="138" cy="107" r="2" fill="#fff" />
      <path d="M54 94l-7-4M146 94l7-4" stroke={INK} strokeWidth="3.500" strokeLinecap="round" />
      {all && <><ellipse cx="46" cy="124" rx="11" ry="7" fill="#f7a8c4" /><ellipse cx="154" cy="124" rx="11" ry="7" fill="#f7a8c4" /></>}
      <circle cx="88" cy="126" r="3.500" fill="#b9849c" /><circle cx="112" cy="126" r="3.500" fill="#b9849c" />
      <path d={all ? "M86 138q14 13 28 0" : "M88 142q12-6 24 0"} fill="none" stroke={INK} strokeWidth="3.500" strokeLinecap="round" />
    </svg>
  )
}

export function Mermaid({ width, pearls, style }: { width: number; pearls?: boolean; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 200 300" width={width} aria-hidden="true" style={{ display: "block", overflow: "visible", ...style }}>
      <path d="M100 26c50 0 84 32 84 78 0 40 14 66-2 104-10 18-34 12-40-8H58c-6 20-30 26-40 8-16-38-2-64-2-104 0-46 34-78 84-78z" fill="#6c3fa8" />
      <path d="M72 184q-26 8-38-14M128 184q26 8 38-14" fill="none" stroke={SKIN} strokeWidth="13" strokeLinecap="round" />
      {/* tail */}
      <path d="M152 268q34-34 48-8-8 14-26 14 14 10 8 24-26 2-36-20z" fill="#2fa39a" />
      <path d="M72 200h56q14 42 34 60l-14 22q-64 8-76-82z" fill="#3fc1b4" />
      <path d="M128 200q14 42 34 60l-14 22q-20 2-36-6 26-24 0-76z" fill="#2fa39a" />
      <path d="M84 222q8 10 16 0 8 10 16 0M92 244q8 10 16 0 8 10 16 0M108 264q8 8 14 0" fill="none" stroke="#a6ece2" strokeWidth="4" strokeLinecap="round" />
      <path d="M76 166h48l6 38q-30 12-60 0z" fill={SKIN} />
      <path d="M74 176q26 14 52 0l2 14q-28 14-56 0z" fill="#ff8fb3" />
      <path d="M68 198q32 14 64 0v10q-32 14-64 0z" fill="#ffd23f" />
      <path d="M90 154h20v12q-10 9-20 0z" fill="#f2c4a2" />
      <Face hair="#8a5bd0" dark="#6c3fa8" />
      {pearls && [[70, 163], [80, 170], [91, 174], [103, 175], [115, 172], [126, 165]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r="6.500" fill={i % 2 ? "#ffe3ef" : "#fff"} stroke="#e7bfd2" strokeWidth="1.500" />)}
      {/* starfish in her hair */}
      <path d="M0-17l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" transform="translate(148 60) rotate(14) scale(1.250)" fill="#ff9d5c" stroke="#e67a35" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

// src/app/kids/StoryWorlds.tsx
// Scenery and props of the stories "Die Sternenkrone", "Das Regenbogen-Einhorn" and
// "Das Meermädchen", drawn on the 1180×820 stage.
import type { ReactNode } from "react"
import { RAINBOW } from "./StoryFigures"
import { INK, Scene, Tree } from "./ui"

// ── Shapes for patterns, locks and stars ──

export const SHAPES = {
  moon: { name: "Mond", color: "#ffe08a", path: "M14-44A46 46 0 1 0 44 20 38 38 0 0 1 14-44z" },
  star: { name: "Stern", color: "#ffc93c", path: "M0-47l14 30 33 4-24 23 6 33L0 28l-29 15 6-33-24-23 33-4z" },
  heart: { name: "Herz", color: "#f583ad", path: "M0 42C-70-4-42-50-14-38Q-3-33 0-20 3-33 14-38C42-50 70-4 0 42z" },
  diamond: { name: "Raute", color: "#6cb8ea", path: "M0-48L38 0 0 48-38 0z" },
  drop: { name: "Tropfen", color: "#8fd19a", path: "M0-48Q38 0 34 16A34 34 0 0 1-34 16Q-38 0 0-48z" },
} as const
export type ShapeName = keyof typeof SHAPES
export const SHAPE_NAMES = Object.keys(SHAPES) as ShapeName[]

export function Shape({ kind, size, fill }: { kind: ShapeName; size: number; fill?: string }) {
  return (
    <svg viewBox="-52 -52 104 104" width={size} aria-hidden="true" style={{ display: "block" }}>
      <path d={SHAPES[kind].path} fill={fill ?? SHAPES[kind].color} strokeLinejoin="round" />
    </svg>
  )
}

/** A regular star with 4, 5 or 6 points */
export function starPath(points: number) {
  const inner = 5 + points * 3
  return Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 ? inner : 41
    const a = (i * Math.PI) / points
    return `${i ? "L" : "M"}${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`
  }).join("") + "z"
}

/** Gem in one ray, so one can see how far a star is turned */
export const StarGem = () => <circle cy="-20" r="8" fill="#e0356f" stroke="#fff" strokeWidth="2.500" />

export function CrownStar({ size, points = 5, gem, glow = true }: { size: number; points?: number; gem?: boolean; glow?: boolean }) {
  return (
    <svg viewBox="-54 -54 108 108" width={size} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      {glow && <circle r="50" fill="#ffe08a" opacity=".3" />}
      <path d={starPath(points)} fill="#ffc93c" stroke="#f0b026" strokeWidth="4" strokeLinejoin="round" />
      {gem && <StarGem />}
    </svg>
  )
}

export function Lantern({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 100 130" width={size} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      <circle cx="50" cy="78" r="62" fill="#ffd23f" opacity=".25" />
      <path d="M30 34q20-44 40 0" fill="none" stroke="#7a4a2b" strokeWidth="7" />
      <path d="M22 34h56l8 16H14zM18 108h64v14H18z" fill="#7a4a2b" />
      <path d="M22 50h56v58H22z" fill="#ffe9a3" />
      <path d="M50 60q18 22 0 40-18-18 0-40z" fill="#ff9d3c" />
      <path d="M22 50h6v58h-6zM72 50h6v58h-6z" fill="#64391f" />
    </svg>
  )
}

export function Shell({ size, color = "#f583ad", dark = "#d9628f" }: { size: number; color?: string; dark?: string }) {
  return (
    <svg viewBox="0 0 100 92" width={size} aria-hidden="true" style={{ display: "block" }}>
      <path d="M36 74h28l8 16H28z" fill={dark} />
      <path d="M50 4C84 4 100 34 96 52L62 80H38L4 52C0 34 16 4 50 4z" fill={color} />
      <path d="M50 10v66M31 13l13 62M69 13L56 75M14 30l26 44M86 30L60 74" stroke={dark} strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function Firefly({ color, lit }: { color: string; lit: boolean }) {
  return (
    <svg viewBox="-60 -60 120 120" width={130} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      {lit && <><circle r="68" fill={color} opacity=".3" /><circle r="48" fill={color} opacity=".45" /></>}
      <path d="M-8-16Q-46-50-44-16q8 18 34 14zM8-16Q46-50 44-16q-8 18-34 14z" fill="#cfd8ff" opacity=".85" />
      <ellipse cy="14" rx="20" ry="27" fill={lit ? color : "#5b5a86"} />
      <path d="M-19 8h38M-19 22h38" stroke={INK} strokeWidth="4" opacity=".25" />
      <circle cy="-18" r="17" fill="#3a3766" />
      <circle cx="-6" cy="-19" r="4" fill="#fff" /><circle cx="6" cy="-19" r="4" fill="#fff" />
      <path d="M-6-34q-4-12-12-13M6-34q4-12 12-13" fill="none" stroke="#3a3766" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function Fish({ color, dark, size }: { color: string; dark: string; size: number }) {
  return (
    <svg viewBox="0 0 100 64" width={size} aria-hidden="true" style={{ display: "block" }}>
      <path d="M70 32L98 8q-6 24 0 48z" fill={dark} />
      <path d="M4 32Q34-10 78 32 34 74 4 32z" fill={color} />
      <path d="M44 13q12 18 0 38" fill="none" stroke={dark} strokeWidth="5" strokeLinecap="round" />
      <circle cx="24" cy="27" r="7" fill="#fff" /><circle cx="22" cy="27" r="4" fill={INK} />
    </svg>
  )
}

export function Bubble({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} aria-hidden="true" style={{ display: "block" }}>
      <circle cx="50" cy="50" r="46" fill="#fff" fillOpacity=".28" stroke="#fff" strokeWidth="4" />
      <path d="M24 42q6-18 22-22" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
    </svg>
  )
}

/** Wings in two colours; `spots` is one of three patterns */
export function Butterfly({ color, spots, size }: { color: string; spots: number; size: number }) {
  return (
    <svg viewBox="-60 -56 120 112" width={size} aria-hidden="true" style={{ display: "block" }}>
      <path d="M-4-4C-20-60-66-48-54-10-50 6-22 8-4 0zM4-4C20-60 66-48 54-10 50 6 22 8 4 0z" fill={color} />
      <path d="M-4 2C-44 0-50 40-26 46-10 48-4 24-4 2zM4 2C44 0 50 40 26 46 10 48 4 24 4 2z" fill={color} opacity=".75" />
      <g fill="#fff">
        {spots === 0 && <><circle cx="-33" cy="-22" r="9" /><circle cx="33" cy="-22" r="9" /><circle cx="-26" cy="26" r="7" /><circle cx="26" cy="26" r="7" /></>}
        {spots === 1 && <path d="M-50-20l34 8v6l-34-6zM50-20l-34 8v6l34-6zM-40 32l26-14v7l-22 14zM40 32L14 18v7l22 14z" />}
        {spots === 2 && [-33, 33].map((x) => <path key={x} d={`M${x} -12l-11-11a7 7 0 0 1 11-9 7 7 0 0 1 11 9zM${x * 0.8} 36l-8-8a5 5 0 0 1 8-7 5 5 0 0 1 8 7z`} />)}
      </g>
      <path d="M0-22v52" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <path d="M-2-26q-4-18-14-20M2-26q4-18 14-20" fill="none" stroke={INK} strokeWidth="3.500" strokeLinecap="round" />
    </svg>
  )
}

/** A handful of drops, or paint in a pot */
export function PaintPot({ color, size }: { color: string; size: number }) {
  return (
    <svg viewBox="0 0 120 120" width={size} aria-hidden="true" style={{ display: "block" }}>
      <path d="M12 34h96l-10 74q-38 14-76 0z" fill="#e4dcef" />
      <path d="M60 34h48l-10 74q-18 7-38 7z" fill="#cfc3e2" />
      <ellipse cx="60" cy="34" rx="48" ry="15" fill="#b9abd2" />
      <ellipse cx="60" cy="35" rx="41" ry="11" fill={color} />
      <path d="M22 38v26a8 8 0 0 0 16 0v-14a7 7 0 0 1 14 0v32a8 8 0 0 0 16 0V46z" fill={color} />
    </svg>
  )
}

export function Arc({ index, scale = 1 }: { index: number; scale?: number }) {
  const r = arcRadius(index)
  return (
    <svg viewBox={`${-r} ${-r} ${2 * r} ${r}`} width={2 * r * scale} height={r * scale} aria-hidden="true" style={{ display: "block" }}>
      <path d={`M${-r} 0A${r} ${r} 0 0 1 ${r} 0h-40A${r - 40} ${r - 40} 0 0 0 ${40 - r} 0z`} fill={RAINBOW[index]} />
    </svg>
  )
}
export const arcRadius = (index: number) => 330 - index * 40

export function Chest({ size, open }: { size: number; open: boolean }) {
  return (
    <svg viewBox="0 -60 220 230" width={size} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      {open && <path d="M22 62h176l40-120H-18z" fill="#ffe9a3" opacity=".55" />}
      <path d={open ? "M14 40q-4-70 46-84h100q50 14 46 84z" : "M10 70q0-66 50-66h100q50 0 50 66z"} fill={open ? "#8a5227" : "#b9753f"} />
      <path d="M10 70h200v84q0 12-12 12H22q-12 0-12-12z" fill="#b9753f" />
      <path d="M110 70h100v84q0 12-12 12h-88z" fill="#a4632f" />
      <path d="M10 70h200v14H10zM34 70h18v96H34zM168 70h18v96h-18z" fill="#ffc93c" />
      {open && [40, 66, 92, 118, 144, 170].map((x, i) => <circle key={x} cx={x + 4} cy={i % 2 ? 58 : 66} r="13" fill={i % 2 ? "#ffe3ef" : "#fff"} />)}
    </svg>
  )
}

export function KeyShape({ kind, size }: { kind: ShapeName; size: number }) {
  return (
    <svg viewBox="-50 -52 200 104" width={size} aria-hidden="true" style={{ display: "block" }}>
      <path d="M36-10h104v20H36zM104 10h14v24h-14zM126 10h14v18h-14z" fill="#f0b026" />
      <path d={SHAPES[kind].path} fill="#ffc93c" stroke="#f0b026" strokeWidth="5" strokeLinejoin="round" />
    </svg>
  )
}

// ── Places of "Die Sternenkrone" ──

const DOTS = [[90, 170], [230, 130], [400, 210], [520, 140], [690, 180], [830, 130], [980, 220], [1100, 160], [300, 280], [760, 290], [1060, 330], [150, 320]]

export function NightSky({ children, dark }: { children?: ReactNode; dark?: boolean }) {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#1d1b4b" />
      <path d="M0 300h1180v520H0z" fill="#2c2a6b" />
      {!dark && DOTS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#fff" opacity=".7" />)}
      {children}
    </Scene>
  )
}

export function NightHills({ children, dark }: { children?: ReactNode; dark?: boolean }) {
  return (
    <NightSky dark={dark}>
      <path d="M0 520q300-90 620-20t560-20v340H0z" fill="#275c58" />
      <path d="M0 640q320-60 640 0t540-20v200H0z" fill="#1f4a4a" />
      {children}
    </NightSky>
  )
}

export function NightForest() {
  return (
    <NightHills>
      {[[60, 560, 1.5], [215, 520, 1.1], [420, 530, 1.3], [640, 510, 1.2], [860, 530, 1.4], [1120, 560, 1.7]].map(([x, y, s]) => (
        <Tree key={x} x={x} y={y} scale={s} light="#1c4f52" dark="#163f45" />
      ))}
    </NightHills>
  )
}

export function Lake() {
  return (
    <NightSky>
      <path d="M0 300q300-60 620-10t560-10v100H0z" fill="#275c58" />
      <path d="M0 350h1180v470H0z" fill="#2f6fa8" />
      <path d="M0 350h1180v90q-300 40-600 0t-580 20z" fill="#3f86c2" />
      {[[330, 500], [720, 520], [520, 740], [880, 730], [230, 720], [1090, 520]].map(([x, y]) => <path key={x} d={`M${x - 40} ${y}q20-14 40 0t40 0`} fill="none" stroke="#8fc8ee" strokeWidth="6" strokeLinecap="round" />)}
      <path d="M0 470q150-10 170 110t-40 240H0zM1180 560q-140 0-150 120t50 140h100z" fill="#1f4a4a" />
    </NightSky>
  )
}

export const DECK_Y = 400
export function Gorge() {
  return (
    <NightSky>
      <path d="M130 820V400h920v420z" fill="#151338" />
      <path d="M130 770q230-30 460 0t460 0v50H130z" fill="#2f6fa8" />
      <path d={`M0 ${DECK_Y}h130l-14 130 22 120-16 170H0zM1180 ${DECK_Y}h-130l12 150-20 110 16 160h122z`} fill="#5d5784" />
      <path d={`M0 ${DECK_Y}h130v22H0zM1050 ${DECK_Y}h130v22h-130z`} fill="#3aa978" />
      <path d={`M130 ${DECK_Y - 86}q460 90 920 0`} fill="none" stroke="#8a5227" strokeWidth="8" />
      <path d={`M122 ${DECK_Y - 100}h18v100h-18zM1040 ${DECK_Y - 100}h18v100h-18z`} fill="#7a4a2b" />
    </NightSky>
  )
}

/** The cave from outside: `open` = something glows in there */
export function CaveMouth({ open }: { open: boolean }) {
  return (
    <NightSky>
      <path d="M0 820V360Q120 130 420 130h340q300 0 420 230v460z" fill="#4e4973" />
      <path d="M760 130q300 0 420 230v460H930q120-420-170-690z" fill="#433e66" />
      <path d="M400 820V640a190 170 0 0 1 380 0v180z" fill={open ? "#ffe9a3" : "#17142f"} />
      {open && <path d="M450 820V660a140 124 0 0 1 280 0v160z" fill="#fff3c9" />}
      <rect x="140" y="150" width="900" height="140" rx="36" fill="#2b2748" />
      <path d="M0 800q300-30 590 0t590 0v20H0z" fill="#1f4a4a" />
    </NightSky>
  )
}

export function Cave() {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#4e4973" />
      <ellipse cx="590" cy="560" rx="560" ry="430" fill="#7d6a8f" />
      <ellipse cx="590" cy="600" rx="380" ry="320" fill="#b08f8a" />
      <path d="M0 0h1180v110l-60 70-50-60-70 110-60-120-90 60-60-60H380l-70 80-50-80-60 130-70-120-60 50L0 110z" fill="#2b2748" />
      <path d="M0 720q300-40 590-10t590-10v120H0z" fill="#5d4f6e" />
      {[[120, 690, "#6cb8ea"], [1040, 690, "#b98ae0"]].map(([x, y, f]) => <path key={x} d={`M${x} ${y}l24-90 26 90zM${Number(x) + 34} ${y}l16-60 22 60z`} fill={f as string} />)}
    </Scene>
  )
}

// ── Places of "Das Regenbogen-Einhorn" ──

const CLOUD = "M0 40a26 26 0 0 1 8-51 40 40 0 0 1 74-8 30 30 0 0 1 46 26 18 18 0 0 1-2 33z"
export const Cloud = ({ x, y, scale = 1, fill = "#fff" }: { x: number; y: number; scale?: number; fill?: string }) => (
  <path d={CLOUD} transform={`translate(${x} ${y}) scale(${scale})`} fill={fill} />
)

/** `grey` while the unicorn has no colours */
export function Meadow({ children }: { children?: ReactNode }) {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#bfe6f7" />
      <Cloud x={120} y={190} scale={1.3} /><Cloud x={880} y={160} scale={1.1} />
      <path d="M0 470q300-90 620-20t560-20v390H0z" fill="#a5dba9" />
      <path d="M0 610q320-60 640 0t540-20v230H0z" fill="#74c78f" />
      {[[70, 560], [330, 760], [540, 640], [830, 770], [1110, 600], [980, 700]].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M0 0v34" stroke="#2c8a63" strokeWidth="5" />
          {[0, 72, 144, 216, 288].map((r) => <circle key={r} cx="0" cy="-12" r="8" transform={`rotate(${r})`} fill={i % 2 ? "#fff" : "#f7a8c4"} />)}
          <circle r="7" fill="#ffc93c" />
        </g>
      ))}
      {children}
    </Scene>
  )
}

export function CloudLand({ children }: { children?: ReactNode }) {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#9fdcf3" />
      <path d="M0 0h1180v360H0z" fill="#8bd0ee" />
      <Cloud x={60} y={250} scale={1.2} fill="#d8f1fb" /><Cloud x={930} y={220} scale={1.4} fill="#d8f1fb" /><Cloud x={500} y={180} fill="#d8f1fb" />
      {children}
      {[-40, 180, 420, 640, 860, 1040].map((x, i) => <Cloud key={x} x={x} y={760 + (i % 2) * 20} scale={2.1} />)}
      <path d="M0 790h1180v30H0z" fill="#fff" />
    </Scene>
  )
}

/** Slide in rainbow colours from top left to bottom right */
export function Slide() {
  return (
    <>
      {RAINBOW.map((c, i) => <path key={c} d={`M130 ${340 + i * 20}Q420 ${350 + i * 20} 640 ${530 + i * 20}T1080 ${650 + i * 20}`} fill="none" stroke={c} strokeWidth="21" />)}
      <Cloud x={20} y={400} scale={1.7} />
    </>
  )
}

// ── Places of "Das Meermädchen" ──

export function SeaTop({ children }: { children?: ReactNode }) {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#a9e2f5" />
      <circle cx="960" cy="180" r="50" fill="#ffc93c" />
      <Cloud x={150} y={170} /><Cloud x={620} y={150} scale={0.8} />
      <path d="M0 560q74-34 148 0t148 0 148 0 148 0 148 0 148 0 148 0 148 0v260H0z" fill="#4fb3dc" />
      <path d="M0 640q74-34 148 0t148 0 148 0 148 0 148 0 148 0 148 0 148 0v180H0z" fill="#3a98c7" />
      {children}
    </Scene>
  )
}

export function Boat({ children }: { children?: ReactNode }) {
  return (
    <>
      {children}
      <svg viewBox="0 0 320 130" width={320} aria-hidden="true" style={{ position: "absolute", left: 0, top: 190, display: "block" }}>
        <path d="M6 20h308q-14 100-70 104H76Q20 120 6 20z" fill="#c9487c" />
        <path d="M160 20h154q-14 100-70 104h-84z" fill="#a3315f" />
        <path d="M0 10h320v18H0z" fill="#fff" />
      </svg>
    </>
  )
}

const WEED = "M0 0q-22-40 0-80t0-80q26 34 8 76t14 84z"
export const Weed = ({ x, y, scale = 1, fill = "#2c8a63" }: { x: number; y: number; scale?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} fill={fill}><path d={WEED} /><path d={WEED} transform="translate(26 6) scale(-.8 .75)" /></g>
)

export function Underwater({ children }: { children?: ReactNode }) {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#2f8fc4" />
      <path d="M0 0h1180v300q-300 60-590 0T0 320z" fill="#4aa9d8" />
      <path d="M160 0h120L120 820H-60zM620 0h90l60 820H560z" fill="#fff" opacity=".08" />
      <path d="M0 680q300-70 620-20t560-30v190H0z" fill="#f0d9a0" />
      <path d="M0 750q320-40 640 0t540-10v80H0z" fill="#e2c27e" />
      {[[330, 200], [350, 170], [820, 260], [838, 226], [1060, 300]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="9" fill="none" stroke="#fff" strokeWidth="3" opacity=".7" />)}
      <Weed x={40} y={720} scale={1.5} /><Weed x={1120} y={700} scale={1.7} />
      {children}
    </Scene>
  )
}

// ── Pictures on the choice cards (400×430) ──

const night = <><path d="M0 0h400v430H0z" fill="#1d1b4b" /><path d="M0 250q200-60 400 0v180H0z" fill="#275c58" /></>
export const PICTURES = {
  friend: <><path d="M0 0h400v430H0z" fill="#2c2a6b" /><circle cx="200" cy="190" r="140" fill="#ffe08a" opacity=".3" /><path d="M0 330q200-50 400 0v100H0z" fill="#275c58" /></>,
  forest: (
    <>
      {night}
      <Tree x={80} y={300} scale={1.6} light="#2f7d6c" dark="#256558" /><Tree x={320} y={320} scale={1.8} light="#2f7d6c" dark="#256558" />
      {[[150, 110, "#ffd23f"], [230, 170, "#8fd19a"], [200, 250, "#f583ad"], [290, 80, "#6cb8ea"]].map(([x, y, f]) => (
        <g key={x} fill={f as string}><circle cx={x} cy={y} r="34" opacity=".3" /><circle cx={x} cy={y} r="13" /></g>
      ))}
    </>
  ),
  lake: (
    <>
      <path d="M0 0h400v430H0z" fill="#1d1b4b" /><circle cx="310" cy="70" r="34" fill="#ffe08a" />
      <path d="M0 150h400v280H0z" fill="#3f86c2" /><path d="M0 150q200-40 400 0v24H0z" fill="#275c58" />
      {[[80, 300, 6], [180, 230, 7], [300, 290, 8]].map(([x, y, n]) => (
        <g key={x}><ellipse cx={x} cy={y} rx="52" ry="28" fill="#8a84a8" /><ellipse cx={x} cy={y - 7} rx="52" ry="26" fill="#c3bfd8" /><text x={x} y={y + 7} textAnchor="middle" fontSize="38" fontWeight="700" fill={INK}>{n}</text></g>
      ))}
    </>
  ),
  ask: (
    <>
      <path d="M0 0h400v430H0z" fill="#ffd9e7" />
      <path d="M70 60h260q30 0 30 30v150q0 30-30 30H190l-60 56v-56H70q-30 0-30-30V90q0-30 30-30z" fill="#fff" />
      <path d={SHAPES.heart.path} transform="translate(200 168) scale(1.700)" fill="#e0356f" />
    </>
  ),
  take: (
    <>
      <path d="M0 0h400v430H0z" fill="#cfe6fb" />
      <path d={SHAPES.star.path} transform="translate(140 130) scale(1.700)" fill="#ffc93c" stroke="#f0b026" strokeWidth="4" strokeLinejoin="round" />
      <path d="M400 250H300q-24-60-60-66-22 0-10 26l14 24h-76q-20 2-18 18 2 14 20 14h-8q-18 4-14 20 4 12 18 12-14 4-8 18 6 10 20 10h110q60 0 112-20z" fill="#fbd9bd" stroke="#eab991" strokeWidth="5" strokeLinejoin="round" />
    </>
  ),
  fly: <><path d="M0 0h400v430H0z" fill="#2c2a6b" /><circle cx="200" cy="170" r="140" fill="#ffe08a" />{[[40, 60], [350, 50], [30, 300], [370, 280]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="#fff" />)}</>,
  castle: <><path d="M0 0h400v430H0z" fill="#4a2a72" /><path d="M0 300h400v130H0z" fill="#c98aa9" />{[60, 200, 340].map((x, i) => <g key={x}><path d={`M${x} 0v40`} stroke="#d9c7ee" strokeWidth="4" /><circle cx={x} cy="60" r="24" fill={["#ffc93c", "#f583ad", "#6cb8ea"][i]} /></g>)}</>,
  meadow: <><path d="M0 0h400v430H0z" fill="#bfe6f7" /><path d="M0 230q200-70 400 0v200H0z" fill="#74c78f" /></>,
  clouds: (
    <>
      <path d="M0 0h400v430H0z" fill="#8bd0ee" />
      <Cloud x={50} y={130} scale={1.7} fill="#d8f1fb" /><Cloud x={130} y={200} scale={1.8} />
      {[[170, 290], [230, 310], [290, 290]].map(([x, y]) => <path key={x} d={`M${x} ${y - 24}q20 24 0 36-20-12 0-36z`} fill="#3f8fd6" />)}
    </>
  ),
  ride: <><path d="M0 0h400v430H0z" fill="#8bd0ee" />{RAINBOW.map((c, i) => <circle key={c} cx="200" cy="330" r={260 - i * 24} fill="none" stroke={c} strokeWidth="24" />)}<path d="M0 330h400v100H0z" fill="#fff" /></>,
  slide: <><path d="M0 0h400v430H0z" fill="#bfe6f7" />{RAINBOW.map((c, i) => <path key={c} d={`M20 ${90 + i * 22}Q190 ${110 + i * 22} 230 ${200 + i * 22}T400 ${270 + i * 22}`} fill="none" stroke={c} strokeWidth="23" />)}</>,
  boat: (
    <>
      <path d="M0 0h400v430H0z" fill="#a9e2f5" /><circle cx="330" cy="70" r="34" fill="#ffc93c" />
      <path d="M192 60h12v170h-12z" fill="#7a4a2b" /><path d="M210 70q90 60 110 140H210z" fill="#fff" /><path d="M186 100q-60 50-76 110h76z" fill="#f583ad" />
      <path d="M60 226h280q-14 80-66 84H126q-52-4-66-84z" fill="#c9487c" />
      <path d="M0 290q50-26 100 0t100 0 100 0 100 0v140H0z" fill="#3a98c7" />
    </>
  ),
  dive: (
    <>
      <path d="M0 0h400v430H0z" fill="#2f8fc4" /><path d="M0 330q200-40 400 0v100H0z" fill="#f0d9a0" />
      <Weed x={50} y={340} scale={1.3} /><Weed x={340} y={345} scale={1.5} />
      {[[250, 90, 16], [280, 50, 10], [120, 80, 12]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="none" stroke="#fff" strokeWidth="4" />)}
      <path d="M120 180Q170 110 240 180 170 250 120 180z" fill="#ff9d3c" /><path d="M226 180l46-36q-8 36 0 72z" fill="#e67a35" /><circle cx="152" cy="172" r="9" fill="#fff" /><circle cx="149" cy="172" r="5" fill={INK} />
    </>
  ),
  music: (
    <>
      <path d="M0 0h400v430H0z" fill="#6c3fa8" />
      <g fill="#ffe9a3" stroke="#ffe9a3" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="120" cy="230" r="17" /><path d="M136 228V120l90-20v104" fill="none" /><circle cx="210" cy="208" r="17" /><circle cx="296" cy="270" r="17" /><path d="M312 268V170q34 12 34 44" fill="none" />
      </g>
    </>
  ),
  splash: <><path d="M0 0h400v430H0z" fill="#4aa9d8" />{[[110, 130, 60], [260, 90, 44], [280, 230, 70], [120, 280, 40]].map(([x, y, r]) => <g key={y}><circle cx={x} cy={y} r={r} fill="#fff" fillOpacity=".3" stroke="#fff" strokeWidth="5" /><path d={`M${x - r * 0.55} ${y - r * 0.15}q${r * 0.12} ${-r * 0.4} ${r * 0.5} ${-r * 0.45}`} fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" /></g>)}</>,
}

// src/app/kids/StoryScenes.tsx
// Scenery and props of the princess adventure, drawn on the 1180×820 stage.
import type { CSSProperties, ReactNode } from "react"
import { INK, Scene, Tree } from "./ui"

// ── Props ──

export function Berry({ size, style }: { size: number; style?: CSSProperties }) {
  return (
    <svg viewBox="-24 -24 48 56" width={size} aria-hidden="true" style={{ display: "block", ...style }}>
      <path d="M-20-8Q0-22 20-8 19 20 0 30-19 20-20-8z" fill="#e0356f" />
      <path d="M-15-12l8 7 7-11 7 11 8-7-15-11z" fill="#2c8a63" />
      {[[-8, 4], [7, 2], [0, 14], [-9, 14], [9, 13]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="2" fill="#ffe08a" />)}
    </svg>
  )
}

export function Bow({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 120 80" width={size} aria-hidden="true" style={{ display: "block" }}>
      <path d="M52 48l-18 30M68 48l18 30" stroke="#b41f54" strokeWidth="11" strokeLinecap="round" />
      <path d="M60 38L6 6v64zM60 38l54-32v64z" fill="#e0356f" />
      <circle cx="60" cy="38" r="15" fill="#b41f54" />
    </svg>
  )
}

export function Milk({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 120 70" width={size} aria-hidden="true" style={{ display: "block" }}>
      <path d="M8 20h104q-4 46-34 46H42Q12 66 8 20z" fill="#6cb8ea" />
      <ellipse cx="60" cy="20" rx="52" ry="14" fill="#4a98d0" />
      <ellipse cx="60" cy="21" rx="44" ry="10" fill="#fff" />
    </svg>
  )
}

export function Cake({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 100 76" width={size} aria-hidden="true" style={{ display: "block" }}>
      <ellipse cx="50" cy="66" rx="48" ry="9" fill="#fff" />
      <path d="M14 34l72-10v38H14z" fill="#f7c98b" />
      <path d="M14 46l72-6v8l-72 6z" fill="#e0356f" />
      <path d="M12 34q40-26 76-10v8q-40 0-76 12z" fill="#f9b3cd" />
      <circle cx="58" cy="16" r="9" fill="#e0356f" />
    </svg>
  )
}

export type Print = "cat" | "bird" | "hoof" | "dog" | "bunny"
export const PRINT_NAMES: Record<Print, string> = { cat: "Kleine, runde Pfote", bird: "Vogelspur", hoof: "Hufspur", dog: "Große Pfote mit Krallen", bunny: "Lange Hasenpfoten" }

export function Track({ kind, size }: { kind: Print; size: number }) {
  return (
    <svg viewBox="-50 -50 100 100" width={size} aria-hidden="true" style={{ display: "block" }} fill="#6b4a35">
      {kind === "cat" && (
        <>
          <ellipse cy="16" rx="27" ry="22" />
          <circle cx="-31" cy="-9" r="11" /><circle cx="-12" cy="-27" r="11" /><circle cx="12" cy="-27" r="11" /><circle cx="31" cy="-9" r="11" />
        </>
      )}
      {kind === "dog" && (
        <>
          <path d="M0-4C18-4 34 16 30 32 26 46 10 38 0 38S-26 46-30 32C-34 16-18-4 0-4z" />
          <ellipse cx="-34" cy="-6" rx="9" ry="14" /><ellipse cx="-13" cy="-22" rx="9" ry="14" /><ellipse cx="13" cy="-22" rx="9" ry="14" /><ellipse cx="34" cy="-6" rx="9" ry="14" />
          <path d="M-36-22l-3-10M-14-38l-1-10M14-38l1-10M36-22l3-10" fill="none" stroke="#6b4a35" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {kind === "bunny" && <><ellipse cx="-19" cy="-14" rx="12" ry="32" /><ellipse cx="19" cy="-14" rx="12" ry="32" /><circle cx="-8" cy="36" r="10" /><circle cx="10" cy="30" r="10" /></>}
      {kind === "bird" && <path d="M0 40V-38M0 10l-30-34M0 10l30-34" fill="none" stroke="#6b4a35" strokeWidth="11" strokeLinecap="round" />}
      {kind === "hoof" && <path d="M-22 38C-48-2-30-40 0-40S48-2 22 38l-14-4C24 2 20-20 0-20S-24 2-8 34z" />}
    </svg>
  )
}

export type Gem = { color: string; shape: "round" | "diamond"; name: string }
export const GEMS: Gem[] = [
  { color: "#e0356f", shape: "round", name: "Roter Stein" },
  { color: "#3f8fd6", shape: "diamond", name: "Blauer Stein" },
  { color: "#ffc93c", shape: "round", name: "Gelber Stein" },
  { color: "#3aa978", shape: "diamond", name: "Grüner Stein" },
]

export function GemStone({ gem, size }: { gem: Gem; size: number }) {
  return (
    <svg viewBox="-50 -50 100 100" width={size} aria-hidden="true" style={{ display: "block" }}>
      {gem.shape === "round" ? <circle r="42" fill={gem.color} /> : <path d="M0-48L44 0 0 48-44 0z" fill={gem.color} />}
      <path d={gem.shape === "round" ? "M-24-14a28 28 0 0 1 22-15" : "M-22-6L-4-26"} fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" opacity=".7" />
    </svg>
  )
}

export function Lamp({ color, lit }: { color: string; lit: boolean }) {
  return (
    <svg viewBox="-50 0 100 170" width={100} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      <path d="M0 0v60" stroke="#d9c7ee" strokeWidth="5" />
      {lit && <circle cy="106" r="78" fill={color} opacity=".22" />}
      <path d="M-14 58h28v14h-28z" fill="#ffc93c" />
      <circle cy="106" r="38" fill={lit ? color : "#7b6a9c"} />
      <path d="M-20 94a24 24 0 0 1 17-14" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity={lit ? 0.9 : 0.35} />
    </svg>
  )
}

export function ChefHat({ width, style }: { width: number; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 120 84" width={width} aria-hidden="true" style={{ display: "block", ...style }}>
      <path d="M26 78V50Q0 46 6 26 12 10 32 16 42-2 60 2q18-4 28 14 20-6 26 10 6 20-20 24v28z" fill="#fff" />
      <path d="M26 64h68v14H26z" fill="#e4dcef" />
    </svg>
  )
}

const Rose = ({ x, y, fill }: { x: number; y: number; fill: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0v46" stroke="#2c8a63" strokeWidth="6" />
    <path d="M0 30q18-14 24 2-14 8-24-2z" fill="#2c8a63" />
    <circle r="19" fill={fill} />
    <circle r="10" fill="#fff" opacity=".35" />
  </g>
)

export function Castle({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-120 0v-150h46V0zM74 0v-150h46V0z" fill="#e9c6dc" />
      <path d="M-130-150l33-66 33 66zM64-150l33-66 33 66z" fill="#a3315f" />
      <path d="M-80 0v-120h160V0z" fill="#f7dcec" />
      <path d="M-80-120v-22h28v12h24v-12h56v12h24v-12h28v22z" fill="#f7dcec" />
      <path d="M-34-140v-90h68v90z" fill="#f7dcec" />
      <path d="M-46-230L0-310l46 80z" fill="#c9487c" />
      <path d="M0-310v-30l30 12-30 12z" fill="#ffc93c" />
      <path d="M-12-170v-22a12 12 0 0 1 24 0v22zM-104-96v-18a8 8 0 0 1 16 0v18zM88-96v-18a8 8 0 0 1 16 0v18z" fill="#6b5a94" />
    </g>
  )
}

// ── Rooms ──

export function DressingRoom() {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#f7dcec" />
      <path d="M0 640h1180v180H0z" fill="#c98aa9" />
      <path d="M0 640h1180v14H0z" fill="#b57295" />
      <path d="M0 0h150q10 260-90 640H0zM1180 0h-150q-10 260 90 640h60z" fill="#a3315f" />
      <path d="M0 0h90q10 260-60 640H0zM1180 0h-90q-10 260 60 640h30z" fill="#8a2450" />
      <path d="M72 400q40 14 52-14l-8 34q-24 14-54 6zM1108 400q-40 14-52-14l8 34q24 14 54 6z" fill="#ffc93c" />
      {[["#e0608f", "#f9b3cd"], ["#4a98d0", "#a9d8f5"], ["#f0b026", "#ffe08a"]].map(([side, top], i) => {
        const x = 250 + i * 340
        return (
          <g key={x}>
            <ellipse cx={x} cy="742" rx="142" ry="34" fill="#a86586" />
            <path d={`M${x - 130} 716h260v22a130 26 0 0 1-260 0z`} fill={side} />
            <ellipse cx={x} cy="716" rx="130" ry="26" fill={top} />
          </g>
        )
      })}
    </Scene>
  )
}

export function Hall() {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#efe0f5" />
      <path d="M0 0h1180v110H0z" fill="#dcc6e8" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${20 + i * 180} 110v500h16V110z`} fill="#e4d2ee" />)}
      <path d="M0 610h1180v210H0z" fill="#9a7bb8" />
      <path d="M0 610h1180v14H0z" fill="#8565a5" />
      <path d="M380 820l70-196h280l70 196z" fill="#a3315f" />
      <path d="M400 820l66-196h12l-60 196zM780 820l-66-196h-12l60 196z" fill="#ffc93c" />
    </Scene>
  )
}

export function Garden({ children }: { children?: ReactNode }) {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#9fdcf3" />
      <circle cx="930" cy="190" r="54" fill="#ffc93c" />
      <path d="M0 330q300-90 620-20t560-20v530H0z" fill="#8fd19a" />
      <path d="M0 470q320-70 640 0t540-20v370H0z" fill="#5dbb83" />
      <Tree x={90} y={400} /><Tree x={1110} y={410} scale={1.2} />
      {[[250, 380, "#e0356f"], [330, 400, "#f58fb4"], [760, 380, "#ffc93c"], [840, 396, "#e0356f"], [930, 384, "#f58fb4"]].map(([x, y, f]) => (
        <Rose key={x} x={x as number} y={y as number} fill={f as string} />
      ))}
      {children}
    </Scene>
  )
}

export function Kitchen() {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#ffe8c4" />
      {Array.from({ length: 60 }, (_, i) => <path key={i} d={`M${(i % 12) * 100 + 5} ${Math.floor(i / 12) * 90 + 125}h90v80h-90z`} fill="#ffdca6" />)}
      <path d="M0 0h1180v112H0z" fill="#b9560b" />
      <path d="M0 112h1180v10H0z" fill="#94430a" />
    </Scene>
  )
}

/** In front of the cook */
export function Counter() {
  return (
    <Scene>
      <path d="M0 560h1180v260H0z" fill="#b9753f" />
      <path d="M0 540h1180v28H0z" fill="#8a5227" />
      <ellipse cx="640" cy="604" rx="220" ry="54" fill="#dfe8f3" />
      <ellipse cx="640" cy="596" rx="220" ry="52" fill="#fff" />
      <ellipse cx="640" cy="598" rx="168" ry="36" fill="#eef3fa" />
      <path d="M70 470h340l-34 190H104z" fill="#d99a5b" />
      <path d="M70 470h340l-6 32H76z" fill="#8a5227" />
      <path d="M96 540h288M104 584h272M110 626h260" stroke="#b9753f" strokeWidth="9" strokeLinecap="round" />
    </Scene>
  )
}

export function Tower({ children }: { children?: ReactNode }) {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#8c86b4" />
      {Array.from({ length: 72 }, (_, i) => {
        const row = Math.floor(i / 8)
        return <rect key={i} x={(i % 8) * 160 - (row % 2) * 80 + 6} y={row * 80 + 6} width="148" height="68" rx="10" fill={(i * 7) % 5 === 0 ? "#9d97c4" : "#958fbc"} />
      })}
      <path d="M0 0h1180v112H0z" fill="#5d5784" />
      <path d="M0 112h1180v10H0z" fill="#4e4973" />
      <path d="M0 690h1180v130H0z" fill="#5d5784" />
      <path d="M0 690h1180v12H0z" fill="#4e4973" />
      {children}
    </Scene>
  )
}

export function TowerDoor({ open }: { open: boolean }) {
  return (
    <>
      <path d="M416 700V470a174 174 0 0 1 348 0v230z" fill="#5d5784" />
      <path d="M440 690V470a150 150 0 0 1 300 0v220z" fill={open ? "#ffe9a3" : "#a8683a"} />
      {open ? (
        <path d="M470 690v-50h50v-50h50v-50h50v-50h50v200z" fill="#8c86b4" />
      ) : (
        <>
          <path d="M514 330v360M590 320v370M666 330v360" stroke="#8a5227" strokeWidth="6" />
          <path d="M440 480h120M440 610h120" stroke="#4e4973" strokeWidth="16" strokeLinecap="round" />
          <circle cx="700" cy="560" r="16" fill="#ffc93c" />
        </>
      )}
      <rect x="196" y="150" width="788" height="140" rx="36" fill="#4e4973" />
    </>
  )
}

export function TowerRoom() {
  return (
    <>
      <path d="M60 330V230a75 75 0 0 1 150 0v100z" fill="#5d5784" />
      <path d="M74 318v-88a61 61 0 0 1 122 0v88z" fill="#ffd9a8" />
      <path d="M74 286q60-30 122 0v32H74z" fill="#8fd19a" />
      <path d="M910 330h250v24H910z" fill="#7a4a2b" />
      <path d="M940 354v44l44-44zM1130 354v44l-44-44z" fill="#64391f" />
    </>
  )
}

export function Ballroom() {
  return (
    <Scene>
      <path d="M0 0h1180v820H0z" fill="#4a2a72" />
      <path d="M0 0h1180v112H0z" fill="#38205a" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${70 + i * 230} 560V330a60 60 0 0 1 120 0v230z`} fill="#5b3788" />)}
      <path d="M0 560h1180v260H0z" fill="#c98aa9" />
      <path d="M0 560h1180v12H0z" fill="#a86586" />
      <ellipse cx="590" cy="700" rx="500" ry="96" fill="#d9a3bf" />
    </Scene>
  )
}

export function Blanket() {
  return (
    <>
      <path d="M150 640h880l110 170H40z" fill="#fff" />
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${194 + i * 176} 640h88l${(i - 2) * 24 + 11} 170h-110z`} fill="#f583ad" opacity=".55" />)}
      <path d="M118 690h944l24 40H94z" fill="#f583ad" opacity=".4" />
    </>
  )
}

// ── Pictures on the choice cards (400×430) ──

export const CARD_PICTURES: Record<"garden" | "kitchen" | "dance" | "picnic", ReactNode> = {
  garden: (
    <>
      <path d="M0 0h400v430H0z" fill="#9fdcf3" />
      <circle cx="320" cy="80" r="38" fill="#ffc93c" />
      <path d="M0 210q200-70 400 0v220H0z" fill="#8fd19a" />
      <path d="M0 300q200-50 400 10v120H0z" fill="#5dbb83" />
      <path d="M160 430q-10-90 40-140t0-90h28q30 50-10 96t30 134z" fill="#f5e3bd" />
      {[[186, 336, 0.42], [206, 290, 0.34], [217, 250, 0.28]].map(([x, y, s]) => (
        <g key={y} transform={`translate(${x} ${y}) scale(${s})`} fill="#6b4a35">
          <ellipse cy="16" rx="27" ry="22" />
          <circle cx="-31" cy="-9" r="11" /><circle cx="-12" cy="-27" r="11" /><circle cx="12" cy="-27" r="11" /><circle cx="31" cy="-9" r="11" />
        </g>
      ))}
      <Rose x={60} y={250} fill="#e0356f" /><Rose x={112} y={280} fill="#f58fb4" /><Rose x={310} y={246} fill="#e0356f" /><Rose x={356} y={284} fill="#ffc93c" />
    </>
  ),
  kitchen: (
    <>
      <path d="M0 0h400v430H0z" fill="#ffe8c4" />
      {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${(i % 6) * 70 + 4} ${Math.floor(i / 6) * 54 + 4}h62v46h-62z`} fill="#ffdca6" />)}
      <path d="M0 250h400v180H0z" fill="#b9753f" />
      <path d="M0 236h400v24H0z" fill="#8a5227" />
      <path d="M50 140h130v96H64q-14 0-14-14z" fill="#8fa3bd" />
      <path d="M134 140h46v82q0 14-14 14h-32z" fill="#7287a5" />
      <path d="M42 130h146v14H42z" fill="#5d7190" />
      <circle cx="115" cy="122" r="9" fill="#5d7190" />
      <path d="M86 100q-10-14 0-26t0-26M124 98q-10-14 0-26t0-26" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" />
      <ellipse cx="290" cy="234" rx="80" ry="14" fill="#fff" />
      {[250, 290, 330].map((x) => (
        <g key={x} transform={`translate(${x} 202)`}>
          <path d="M-19-8Q0-20 19-8 18 20 0 28-18 20-19-8z" fill="#e0356f" />
          <path d="M-15-12l8 6 7-10 7 10 8-6-15-10z" fill="#2c8a63" />
        </g>
      ))}
    </>
  ),
  dance: (
    <>
      <path d="M0 0h400v430H0z" fill="#4a2a72" />
      <path d="M0 290h400v140H0z" fill="#c98aa9" />
      {[["#ffc93c", 70], ["#f583ad", 200], ["#6cb8ea", 330]].map(([f, x]) => (
        <g key={x}>
          <path d={`M${x} 0v52`} stroke="#d9c7ee" strokeWidth="4" />
          <circle cx={x} cy="78" r="54" fill={f as string} opacity=".22" />
          <circle cx={x} cy="78" r="28" fill={f as string} />
        </g>
      ))}
      <g fill="#ffe9a3" stroke="#ffe9a3" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="96" cy="240" r="13" /><path d="M107 238v-66l54-12v62" fill="none" /><circle cx="150" cy="224" r="13" />
        <circle cx="262" cy="262" r="13" /><path d="M273 260v-68q26 8 26 32" fill="none" />
      </g>
    </>
  ),
  picnic: (
    <>
      <path d="M0 0h400v430H0z" fill="#9fdcf3" />
      <circle cx="80" cy="76" r="38" fill="#ffc93c" />
      <path d="M0 200q200-70 400 0v230H0z" fill="#5dbb83" />
      <path d="M60 280h280l50 130H10z" fill="#fff" />
      <path d="M102 280h56l-16 130H64zM242 280h56l38 130h-78z" fill="#f583ad" opacity=".6" />
      <ellipse cx="200" cy="318" rx="96" ry="18" fill="#eadcf5" />
      <path d="M122 220h156v92a78 14 0 0 1-156 0z" fill="#f7c98b" />
      <path d="M122 258h156v14H122z" fill="#e0356f" />
      <path d="M122 220a78 16 0 0 1 156 0v14q-13 14-26 0t-26 0-26 0-26 0-26 0-26 0z" fill="#f9b3cd" />
      {[156, 200, 244].map((x) => <circle key={x} cx={x} cy="208" r="11" fill="#e0356f" />)}
    </>
  ),
}

export const cardShadow = `0 10px 0 ${INK}38`

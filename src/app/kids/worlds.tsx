// src/app/kids/worlds.tsx
// The start screen's gates and the games behind them. A new game = an entry in PLACES.
import type { ReactNode } from "react"
import type { GamesState, KidsAnimal, KidsGame } from "@/lib/kidsTypes"
import { YOGA_TREE } from "@/lib/kidsYoga"
import { Animal } from "./Animals"
import { Crab } from "./SandGame"
import { Princess } from "./StoryFigures"
import { INK, STAR_PATH } from "./ui"
import { YogaMila } from "./YogaFigures"

export const WORLDS = ["learn", "adventure", "art", "sport"] as const
export type World = (typeof WORLDS)[number]
export const WORLD_NAMES: Record<World, { label: string; color: string }> = {
  learn: { label: "Zahlen & Buchstaben", color: "#1c5f86" },
  adventure: { label: "Abenteuer", color: "#8a2450" },
  art: { label: "Malen & Musik", color: "#54267a" },
  sport: { label: "Sport", color: "#1f6b4a" },
}

type Kind = KidsAnimal | "princess" | "crab" | "star" | "yoga"
export const PLACES: Record<KidsGame, { world: World; label: string; color: string; kind: Kind; wears?: "crown" | "bow" }> = {
  numbers: { world: "learn", label: "Würfeln", kind: "seal", color: "#1c5f86" },
  sand: { world: "learn", label: "Zahlen schreiben", kind: "crab", color: "#8b5a1c" },
  sky: { world: "learn", label: "Buchstaben", kind: "star", color: "#3b3279" },
  story: { world: "adventure", label: "Prinzessin Mila", kind: "princess", color: "#8a2450" },
  fox: { world: "adventure", label: "Fuchs im Wald", kind: "fox", color: "#17654b" },
  paint: { world: "art", label: "Malen", kind: "bunny", wears: "crown", color: "#a3315f" },
  band: { world: "art", label: "Musik", kind: "kitten", wears: "bow", color: "#3b1859" },
  yoga: { world: "sport", label: "Yoga", kind: "yoga", color: "#1f6b4a" },
}
const ORDER = Object.keys(PLACES) as KidsGame[]

/** The games behind a gate that the parents have switched on */
export const gamesIn = (world: World, games: GamesState) =>
  ORDER.filter((g) => PLACES[g].world === world && games[g].on)

/** Who waits at a game; `width` = as wide as an animal would be */
export function Figure({ game, width }: { game: KidsGame; width: number }): ReactNode {
  const { kind, wears } = PLACES[game]
  if (kind === "princess") return <Princess dress="pink" width={width * 0.74} />
  if (kind === "yoga") return <YogaMila pose={YOGA_TREE} width={width * 0.8} />
  if (kind === "crab") return <svg viewBox="-100 -84 200 140" width={width * 1.08} aria-hidden="true" style={{ display: "block", overflow: "visible" }}><Crab /></svg>
  if (kind === "star") {
    return (
      <svg viewBox="0 0 24 24" width={width} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
        <path d={STAR_PATH} fill="#ffc93c" stroke="#ffc93c" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="9.600" cy="11" r="1.200" fill={INK} /><circle cx="14.400" cy="11" r="1.200" fill={INK} />
        <circle cx="9.200" cy="10.600" r=".4" fill="#fff" /><circle cx="14" cy="10.600" r=".4" fill="#fff" />
        <path d="M10.200 13.600q1.800 1.700 3.600 0" fill="none" stroke={INK} strokeWidth=".6" strokeLinecap="round" />
        <circle cx="7.800" cy="13.200" r=".9" fill="#ff9d3c" /><circle cx="16.200" cy="13.200" r=".9" fill="#ff9d3c" />
      </svg>
    )
  }
  return <Animal kind={kind} wears={wears} width={width} />
}

/** Letter or number block, 62×62 around its middle */
export function Block({ x, y, color, turn = 0, children }: { x: number; y: number; color: string; turn?: number; children: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <rect x="-31" y="-31" width="62" height="62" rx="16" fill={color} />
      <text y="14" textAnchor="middle" fontSize="40" fontWeight="700" fill="#fff">{children}</text>
    </g>
  )
}

export function Rainbow({ x, y, r }: { x: number; y: number; r: number }) {
  const step = r * 0.13
  return ["#e8465a", "#ff9d3c", "#ffd23f", "#4fb878", "#3f8fd6"].map((c, i) => {
    const q = r - i * step
    return <path key={c} d={`M${x - q} ${y}a${q} ${q} 0 0 1 ${2 * q} 0`} fill="none" stroke={c} strokeWidth={step + 1} />
  })
}

export const Note = ({ x, y, fill, scale = 1 }: { x: number; y: number; fill: string; scale?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} fill={fill}>
    <ellipse cx="0" cy="40" rx="13" ry="10" /><ellipse cx="44" cy="32" rx="13" ry="10" />
    <path d="M6 40V-4l51-10v46h-7V6L13 13v27z" />
  </g>
)

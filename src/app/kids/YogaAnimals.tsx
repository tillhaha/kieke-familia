// src/app/kids/YogaAnimals.tsx
// The animals that do the exercises next to Mila (floor at y = 330 of a 340×340 box).
import type { ReactNode } from "react"
import type { Point } from "@/lib/kidsYoga"
import { back, line, stroke } from "./YogaFigures"
import { INK } from "./ui"

const Box = ({ width, children }: { width: number; children: ReactNode }) => (
  <svg viewBox="0 0 340 340" width={width} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>{children}</svg>
)
const mix = (a: number, b: number, t: number) => a + (b - a) * t

const Eyes = ({ y, apart, shut, color = INK, size = 1 }: { y: number; apart: number; shut: boolean; color?: string; size?: number }) => [100 - apart, 100 + apart].map((x) => (shut
  ? <path key={x} d={`M${x - 11 * size} ${y}q${11 * size} ${11 * size} ${22 * size} 0`} {...stroke(INK, 4.5)} />
  : <g key={x} transform={`translate(${x} ${y}) scale(${size})`}><ellipse rx="12" ry="14" fill={color} /><circle cx="-4" cy="-5" r="4.500" fill="#fff" /><circle cx="4" cy="5" r="2" fill="#fff" /></g>))

/** Arches her back; `round` 0–1 */
export function YogaKitten({ round, breath = 0, width }: { round: number; breath?: number; width: number }) {
  const hip: Point = [104, 248]
  const shoulder: Point = [206, 246 - breath * 2]
  const legs = (dx: number, color: string) => [hip, shoulder].map(([x, y]) => <path key={x} d={line([x + dx, y], [x + dx, 316])} {...stroke(color, 25)} />)
  return (
    <Box width={width}>
      <path d={`M88 244C${40 - round * 6} ${236 - round * 30} ${26 + round * 14} ${200 - round * 40} ${44 + round * 12} ${150 - round * 26 + breath * 5}`} {...stroke("#8d86a8", 19)} />
      {legs(20, "#8d86a8")}<path d={back(hip, shoulder, round * 86 - 8)} {...stroke("#b7b0d1", 62)} />{legs(-4, "#b7b0d1")}
      <g transform={`translate(${246 - round * 6} ${204 + round * 34}) rotate(${round * 26}) scale(.72) translate(-100 -100)`}>
        <path d="M36 84l-2-58 44 22zM164 84l2-58-44 22z" fill="#a9a2c4" /><path d="M46 68l-2-28 22 12zM154 68l2-28-22 12z" fill="#f7a8c4" />
        <ellipse cx="100" cy="100" rx="74" ry="60" fill="#c3bdda" /><path d="M100 42v22M84 44l3 17M116 44l-3 17" {...stroke("#7d759b", 7)} />
        <g transform="translate(10 0)">
          <ellipse cx="100" cy="130" rx="30" ry="20" fill="#f4f0ff" /><Eyes y={102} apart={34} shut={round > 0.5} color="#1f4d4a" />
          <ellipse cx="48" cy="126" rx="11" ry="7" fill="#f7a8c4" /><ellipse cx="148" cy="126" rx="9" ry="7" fill="#f7a8c4" />
          <path d="M93 118h14l-7 8z" fill="#e0356f" /><path d="M88 128q6 8 12 0q6 8 12 0" {...stroke(INK, 3.5)} />
        </g>
      </g>
    </Box>
  )
}

/** Stretches like a dog: `bow` 0 = standing, 1 = bottom up, chest down; `wag` = swing of the tail, -1 to 1 */
export function YogaPuppy({ bow, wag, width }: { bow: number; wag: number; width: number }) {
  const hip: Point = [102, mix(246, 226, bow)]
  const shoulder: Point = [mix(206, 196, bow), mix(246, 290, bow)]
  const legs = (dx: number, color: string) => (
    <><path d={line([hip[0] + dx, hip[1]], [hip[0] + dx, 316])} {...stroke(color, 26)} /><path d={line([shoulder[0] + dx, shoulder[1]], [shoulder[0] + dx + bow * 70, 316])} {...stroke(color, 26)} /></>
  )
  return (
    <Box width={width}>
      <g transform={`rotate(${wag * 24} 86 ${hip[1]})`}><path d={`M86 ${hip[1] - 6}Q44 ${hip[1] - 30} 48 ${hip[1] - 74}`} {...stroke("#c98a4e", 19)} /></g>
      {legs(18, "#c98a4e")}<path d={back(hip, shoulder, -6)} {...stroke("#e8b478", 62)} />{legs(-4, "#e8b478")}
      <g transform={`translate(${mix(246, 254, bow)} ${mix(200, 236, bow)}) scale(.72) translate(-100 -100)`}>
        <ellipse cx="100" cy="100" rx="72" ry="62" fill="#f1c38b" /><path d="M118 40c34 4 54 28 54 58-14 14-42 12-52-6-8-16-10-36-2-52z" fill="#c98a4e" />
        <path d="M46 52C16 50 4 84 14 124c4 16 26 14 32-2 6-20 14-44 0-70zM154 52c30-2 42 32 32 72-4 16-26 14-32-2-6-20-14-44 0-70z" fill="#a86a35" />
        <g transform="translate(6 0)"><ellipse cx="100" cy="128" rx="32" ry="23" fill="#fff3e0" /><Eyes y={98} apart={32} shut={false} /><ellipse cx="100" cy="116" rx="11" ry="8" fill={INK} /><path d="M100 124v6m-14 2q7 8 14 0 7 8 14 0" {...stroke(INK, 3.5)} /><path d="M93 137h14v8a7 7 0 0 1-14 0z" fill="#f27a93" /></g>
      </g>
    </Box>
  )
}

/** Friendly snake; `up` 0 = head on the floor, 1 = raised */
export function YogaSnake({ up, time, width }: { up: number; time: number; width: number }) {
  const sway = Math.sin(time * 1.6) * 6 * up
  const head: Point = [mix(236, 206, up) + sway, mix(286, 142, up)]
  const body = `M20 300q26-30 52 4t54 0c20-30 40 20 ${mix(66, 58, up)} ${mix(10, -4, up)}S${mix(214, 176, up)} ${mix(300, 220, up)} ${head[0]} ${head[1]}`
  const tongue = up > 0.6 && Math.sin(time * 5) > -0.2
  return (
    <Box width={width}>
      <path d={body} {...stroke("#3f9d67", 40)} /><path d={body} {...stroke("#6fcf8f", 32)} /><path d={body} {...stroke("#b7ecb0", 9)} strokeDasharray="2 26" />
      {tongue && <path d={`M${head[0] + 48} ${head[1] + 14}h22m0 0l12-8m-12 8l12 8`} {...stroke("#e8465a", 5)} />}
      <g transform={`translate(${head[0] + 8} ${head[1]}) scale(.62) translate(-100 -100)`}>
        <ellipse cx="100" cy="100" rx="80" ry="58" fill="#6fcf8f" /><ellipse cx="108" cy="126" rx="56" ry="26" fill="#b7ecb0" />
        <g transform="translate(10 -6)"><Eyes y={92} apart={34} shut={false} size={1.15} /><ellipse cx="46" cy="120" rx="11" ry="7" fill="#f7a8a4" /><ellipse cx="154" cy="120" rx="11" ry="7" fill="#f7a8a4" /><path d="M78 124q22 18 44 0" {...stroke(INK, 5)} /></g>
      </g>
    </Box>
  )
}

/** `wings` 0 = open, 1 = folded up */
export function YogaButterfly({ wings, color, dark, width }: { wings: number; color: string; dark: string; width: number }) {
  return (
    <svg viewBox="-100 -90 200 180" width={width} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side * (1 - wings * 0.62)} 1)`}>
          <path d="M4 0C20-70 92-86 90-34 88 4 40 12 4 6z" fill={color} /><path d="M4 6C40 4 74 22 64 54 52 82 14 60 4 16z" fill={dark} /><circle cx="58" cy="-34" r="14" fill="#fff" opacity=".7" /><circle cx="42" cy="38" r="9" fill="#fff" opacity=".7" />
        </g>
      ))}
      <path d="M-4-34q-6-24-20-28M4-34q6-24 20-28" {...stroke(INK, 4)} /><rect x="-8" y="-24" width="16" height="76" rx="8" fill="#5b3a7a" /><circle cy="-30" r="16" fill="#5b3a7a" />
      <circle cx="-6" cy="-32" r="3" fill="#fff" /><circle cx="6" cy="-32" r="3" fill="#fff" /><path d="M-5-24q5 4 10 0" {...stroke("#fff", 2)} />
    </svg>
  )
}

/** `small` 0 = looks up, 1 = curled up asleep */
export function YogaMouse({ small, breath = 0, width }: { small: number; breath?: number; width: number }) {
  return (
    <Box width={width}>
      <path d="M70 316C10 326 0 280 34 268" {...stroke("#e79aa9", 9)} />
      <g transform={`translate(0 ${(1 - 1 - breath * 0.04) * 330}) scale(1 ${1 + breath * 0.04})`}><path d={`M44 330C40 ${mix(230, 246, small)} 90 ${mix(190, 214, small)} 150 ${mix(200, 216, small)}S246 ${mix(270, 280, small)} 240 330z`} fill="#b9b3bf" /></g>
      <ellipse cx={mix(196, 214, small)} cy="324" rx="22" ry="8" fill="#e79aa9" />
      <g transform={`translate(${mix(204, 236, small)} ${mix(196, 278, small)}) rotate(${small * 16}) scale(.74) translate(-100 -100)`}>
        <circle cx="42" cy="42" r="38" fill="#a49dac" /><circle cx="42" cy="42" r="24" fill="#f3b3c0" /><circle cx="152" cy="42" r="38" fill="#a49dac" /><circle cx="152" cy="42" r="24" fill="#f3b3c0" />
        <ellipse cx="100" cy="106" rx="66" ry="56" fill="#cdc7d3" />
        <g transform="translate(8 0)"><Eyes y={100} apart={28} shut={small > 0.5} size={0.95} /><ellipse cx="58" cy="126" rx="10" ry="6.500" fill="#f3b3c0" /><ellipse cx="142" cy="126" rx="10" ry="6.500" fill="#f3b3c0" /><circle cx="100" cy="122" r="7" fill="#e0607f" /><path d="M88 134q6 7 12 0 6 7 12 0" {...stroke(INK, 3.5)} /><path d="M66 118l-30-6M66 126l-30 4M134 118l30-6M134 126l30 4" {...stroke("#8e8797", 2.5)} /></g>
      </g>
    </Box>
  )
}

// src/app/kids/YogaFigures.tsx
// Mila in her yoga clothes, drawn from the poses of src/lib/kidsYoga.ts, so she can move into
// every position (front: box 200×340, side: 340×340, floor at y = 330).
import type { ReactNode } from "react"
import { joint, shoulderOf, wingsAt, type FrontPose, type Point, type SidePose, type SitPose } from "@/lib/kidsYoga"
import { HAIR, HAIR_DARK, SKIN } from "./StoryFigures"
import { INK } from "./ui"

const SKIN_DARK = "#f0c29c"
const TOP = "#f583ad"
const TOP_DARK = "#e0608f"
const PANTS = "#8a6fd6"
const PANTS_DARK = "#7157bd"

export const to = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`
export const line = (...points: Point[]) => `M${points.map(to).join("L")}`
export const stroke = (color: string, width: number) => ({ fill: "none", stroke: color, strokeWidth: width, strokeLinecap: "round", strokeLinejoin: "round" }) as const

// ── Mila's head, drawn in 200×170 around [100, 104]; `turn` 0 = to us, 1 = half to the right ──

const HeadBack = ({ sway }: { sway: number }) => (
  <>
    <g transform={`rotate(${sway} 52 58)`}><path d="M56 40C10 36-14 70-8 116q2 26-12 40 34 4 50-24 12-22 6-44z" fill={HAIR_DARK} /><circle cx="42" cy="54" r="11" fill={TOP_DARK} /></g>
    <path d="M100 26c52 0 80 34 80 74 0 34-32 58-80 58s-80-24-80-58c0-40 28-74 80-74z" fill={HAIR_DARK} />
  </>
)

/** Sits on the head, around [100, 20] */
export const Crown = () => (
  <>
    <path d="M72 38l-5-28 18 12 15-20 15 20 18-12-5 28q-28-8-56 0z" fill="#ffc93c" /><path d="M72 38q28-8 56 0l1-8q-29-8-58 0z" fill="#f2a516" />
    <circle cx="100" cy="20" r="5" fill="#8a6fd6" /><circle cx="67" cy="10" r="4" fill="#ffe08a" /><circle cx="133" cy="10" r="4" fill="#ffe08a" />
  </>
)

function HeadFront({ turn, shut, crown = true }: { turn: number; shut: number; crown?: boolean }) {
  const move = turn * 20
  const eye = (x: number) => (shut > 0.5
    ? <path key={x} d={`M${x - 12} 112q12 11 24 0`} {...stroke(INK, 4)} />
    : <g key={x} transform={`translate(${x} 112) scale(1 ${1 - shut * 1.7})`}><ellipse rx="12" ry="14" fill={INK} /><circle cx="-4" cy="-5" r="4.500" fill="#fff" /><circle cx="4" cy="5" r="2" fill="#fff" /></g>)
  return (
    <>
      <circle cx={32 + turn * 22} cy="114" r="12" fill={turn > 0.5 ? SKIN_DARK : SKIN} />
      {turn < 0.5 && <circle cx="168" cy="114" r="12" fill={SKIN} />}
      <ellipse cx={100 + turn * 6} cy="104" rx="70" ry="58" fill={SKIN} />
      {turn > 0.5 && <><path d="M100 30C52 30 20 62 24 112q4 26 22 40 10-30 8-52z" fill={HAIR} /><circle cx="50" cy="118" r="10" fill={SKIN} /></>}
      <path d={`M100 30c44 0 ${74 + turn * 4} 28 ${74 + turn * 4} 74-20-6-36-20-44-38-18 22-62 34-${104 + turn * 4} 40 0-46 30-76 74-76z`} fill={HAIR} />
      <g transform={`translate(${move} 0)`}>
        {eye(68)}{eye(132)}
        <ellipse cx="50" cy="134" rx="11" ry="7" fill="#f7a8a4" /><ellipse cx={150 - turn * 17} cy="134" rx={11 - turn * 3} ry="7" fill="#f7a8a4" />
        <path d="M97 126q3 3 6 0" {...stroke("#e0a27e", 3)} /><path d="M88 137q12 13 24 0" {...stroke(INK, 3.5)} />
      </g>
      {crown && <Crown />}
    </>
  )
}

// ── From the front ──

const THIGH = 41
const ARM = 42

/** Palm, four fingers and the thumb, pointing down; `spread` 0 = together, 1 = spread */
function Hand({ at: [x, y], turn, side, spread }: { at: Point; turn: number; side: number; spread: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${side} 1)`}>
      <path d={`M-4 2L${-9 - spread * 5} ${11 - spread * 3}`} {...stroke(SKIN, 6)} />
      {[-1.5, -0.5, 0.5, 1.5].map((n) => <path key={n} d="M0 4V17" transform={`translate(${n * 3.6} 0) rotate(${-n * 15 * spread})`} {...stroke(SKIN, 5.2)} />)}
      <ellipse cy="3" rx="8.500" ry="9" fill={SKIN} />
    </g>
  )
}

type Arm = { from: Point; elbow: Point; hand: Point }

/** Upper body around the hips [0, 0]; `children` lies in front of it, behind the arms */
function Body({ at: [x, y], lean = 0, neck, chest, arms, spread = 0, shut, sway, children }: {
  at: Point; lean?: number; neck: number; chest: number; arms: Arm[]; spread?: number; shut: number; sway: number; children?: ReactNode
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${lean})`}>
      <g transform={`translate(-82 ${neck - 134}) scale(.82)`}><HeadBack sway={sway} /></g>
      <path d={`M-9 ${neck + 14}v-22h18v22z`} fill={SKIN_DARK} />
      <path d={`M${-chest - 4} ${neck + 8}q4-7 14-7 ${chest - 10} 14 ${(chest - 10) * 2} 0 10 0 14 7Q${chest + 1} ${neck + 36} 25 4q-25 12-50 0Q${-chest - 1} ${neck + 36} ${-chest - 4} ${neck + 8}z`} fill={TOP} />
      <path d={`M${chest - 10} ${neck + 1}q10 0 14 7Q${chest + 1} ${neck + 36} 25 4q-8 4-17 5 12-30 2-60z`} fill={TOP_DARK} />
      <path d="M-25 2q25 12 50 0l1 9q-26 12-52 0z" fill={PANTS_DARK} />
      <path d="M0 5C-9-2-6-9-1.500-7.500Q0-7 0-5Q0-7 1.500-7.500C6-9 9-2 0 5z" transform={`translate(-3 ${neck + 36}) scale(1.300)`} fill="#ffd9e7" />
      {children}
      {arms.map(({ from, elbow, hand }, i) => (
        <g key={i}>
          <Hand at={hand} side={i ? 1 : -1} spread={spread} turn={(Math.atan2(elbow[0] - hand[0], hand[1] - elbow[1]) * 180) / Math.PI} />
          <path d={line(from, elbow, hand)} {...stroke(SKIN, 14)} />
        </g>
      ))}
      <g transform={`translate(-82 ${neck - 134}) scale(.82)`}><HeadFront turn={0} shut={shut} /></g>
    </g>
  )
}

const Box = ({ size, width, children }: { size: number; width: number; children: ReactNode }) => (
  <svg viewBox={`0 0 ${size} 340`} width={width} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>{children}</svg>
)

/** Standing. `breath` 0 = out, 1 = in; `time` only moves the fingers */
export function YogaMila({ pose, breath = 0, time = 0, width }: { pose: FrontPose; breath?: number; time?: number; width: number }) {
  const { hip: [hipX, hipY], lean, grow, armL, armR, reach, foot, stand, sole, fingers, twinkle, shut } = pose
  const rad = (d: number) => (d * Math.PI) / 180
  const neck = -68 - grow - breath * 2.5
  const chest = 23 + breath * 1.6
  const arm = (side: -1 | 1, angle: number): Arm => {
    const from: Point = [side * chest, neck + 9]
    const lifted = angle + breath * 2
    const hand: Point = [from[0] + side * Math.sin(rad(lifted)) * ARM * 2 * reach, from[1] + Math.cos(rad(lifted)) * ARM * 2 * reach]
    return { from, hand, elbow: joint(from, hand, ARM, ARM, -side) }
  }
  const leg = (hip: Point, ankle: Point, side: number, color: string) => {
    const path = line(hip, joint(hip, ankle, THIGH, THIGH, side), ankle)
    return <><path d={path} {...stroke(SKIN, 15)} /><path d={path} pathLength={100} strokeDasharray="88 100" {...stroke(color, 22)} strokeLinecap="butt" /><circle cx={hip[0]} cy={hip[1]} r="11" fill={color} /></>
  }
  return (
    <Box size={200} width={width}>
      {leg([hipX + 13, hipY], stand, -1, PANTS_DARK)}
      <ellipse cx={stand[0] + 4} cy={stand[1] + 3} rx="15" ry="8.500" fill={SKIN} />
      {leg([hipX - 13, hipY], foot, 1, PANTS)}
      <ellipse cx={foot[0] - 4 + sole * 8} cy={foot[1] + 3 + sole * 4} rx="15" ry={8.5 - sole} fill={SKIN} transform={`rotate(${sole * 66} ${foot[0]} ${foot[1]})`} />
      <Body at={[hipX, hipY]} lean={lean} neck={neck} chest={chest} arms={[arm(-1, armL), arm(1, armR)]} shut={shut} sway={lean * 2 + breath * 3}
        spread={fingers + twinkle * Math.sin(time * 13) * 0.5} />
    </Box>
  )
}

/** Sitting on the floor with the soles of her feet together */
export function YogaMilaSitting({ pose, breath = 0, width }: { pose: SitPose; breath?: number; width: number }) {
  const up = wingsAt(pose)
  const hipY = 300 - up * 2
  const neck = -70 - breath * 2.5
  const chest = 23 + breath * 1.6
  const { knee, foot, hand, shut } = pose
  const arms = ([-1, 1] as const).map((side): Arm => {
    const from: Point = [side * chest, neck + 9]
    const to: Point = [side * hand[0], hand[1] - hipY]
    return { from, hand: to, elbow: joint(from, to, ARM, ARM, -side) }
  })
  return (
    <Box size={200} width={width}>
      <Body at={[100, hipY]} neck={neck} chest={chest} arms={arms} shut={shut} sway={breath * 3 + up * 6}>
        {[-1, 1].map((side) => {
          const path = line([side * 13, 2], [side * (knee[0] - up * 8), knee[1] - up * 30 - hipY], [side * foot[0], foot[1] - hipY])
          return (
            <g key={side}>
              <ellipse cx={side * (foot[0] - 1)} cy={foot[1] - hipY + 1} rx="9" ry="12" fill={side < 0 ? SKIN : SKIN_DARK} transform={`rotate(${side * -14} ${side * foot[0]} ${foot[1] - hipY})`} />
              <path d={path} pathLength={100} strokeDasharray="92 100" {...stroke(side < 0 ? PANTS : PANTS_DARK, 22)} strokeLinecap="butt" /><circle cx={side * 13} cy="2" r="11" fill={side < 0 ? PANTS : PANTS_DARK} />
            </g>
          )
        })}
      </Body>
    </Box>
  )
}

// ── From the side, looking to the right ──

/** Back from the hips to the shoulders, `arch` = how far its middle is pushed out */
export const back = (hip: Point, shoulder: Point, arch: number) => {
  const length = Math.hypot(shoulder[0] - hip[0], shoulder[1] - hip[1])
  const [ux, uy] = [(shoulder[0] - hip[0]) / length, (shoulder[1] - hip[1]) / length]
  const off = (along: number): Point => [hip[0] + ux * along + uy * arch, hip[1] + uy * along - ux * arch]
  return `M${to(hip)}C${to(off(length * 0.28))} ${to(off(length * 0.72))} ${to(shoulder)}`
}

/** `crown` = false: it lies beside the mat */
export function YogaMilaSide({ pose, breath = 0, time = 0, width, crown = true }: { pose: SidePose; breath?: number; time?: number; width: number; crown?: boolean }) {
  const { torso, arch, nod, shut, ankle, toe, hand } = pose
  const wag = Math.sin(time * 9) * pose.wag
  const hip: Point = [pose.hip[0] + wag * 5, pose.hip[1] - Math.abs(wag) * 5]
  const [sx, sy] = shoulderOf({ hip, torso })
  const shoulder: Point = [sx, sy - breath * 1.5]
  const path = back(hip, shoulder, arch + breath * 1.5)
  const bent = Math.max(0, Math.min(1, arch / 60))
  /** The far limbs are drawn a little further right */
  const leg = (dx: number, skin: string, pants: string) => {
    const foot: Point = [ankle[0] + dx, ankle[1]]
    const from: Point = [hip[0] + dx, hip[1]]
    return <><path d={line(foot, [foot[0] + toe[0], foot[1] + toe[1]])} {...stroke(skin, 13)} /><path d={line(from, joint(from, foot, 80, 62, -1), foot)} {...stroke(pants, 24)} /></>
  }
  const arm = (dx: number, skin: string) => {
    const from: Point = [shoulder[0] + dx, shoulder[1]]
    // Never longer than an arm is
    const far = Math.hypot(hand[0] - shoulder[0], hand[1] - shoulder[1])
    const k = Math.min(1, 91 / far)
    const end: Point = [from[0] + (hand[0] - shoulder[0]) * k, from[1] + (hand[1] - shoulder[1]) * k]
    const flat = Math.max(0, Math.min(1, (end[1] - 296) / 20))
    return <><path d={line(from, joint(from, end, 44, 44, 1), end)} {...stroke(skin, 15)} /><ellipse cx={end[0] + 8 * flat} cy={end[1] + 2} rx={9 + 6 * flat} ry={9 - 2 * flat} fill={skin} /></>
  }
  return (
    <Box size={340} width={width}>
      {leg(14, SKIN_DARK, PANTS_DARK)}{arm(14, SKIN_DARK)}
      <path d={path} {...stroke(TOP, 48)} />
      <path d={path} pathLength={100} strokeDasharray={`${24 - bent * 6} 200`} {...stroke(PANTS, 49)} strokeLinecap="butt" /><circle cx={hip[0]} cy={hip[1]} r="24.500" fill={PANTS} />
      {leg(0, SKIN, PANTS)}
      {arm(0, SKIN)}<circle cx={shoulder[0]} cy={shoulder[1]} r="12" fill={SKIN} />
      <g transform={`translate(${shoulder[0] + pose.head[0]} ${shoulder[1] + pose.head[1]}) rotate(${nod}) scale(.7) translate(-100 -104)`}><HeadBack sway={-nod * 0.86 + breath * 2} /><HeadFront turn={1} shut={shut} crown={crown} /></g>
    </Box>
  )
}

// src/app/kids/YogaFigures.tsx
// Mila in her yoga clothes and a kitten that joins in. Drawn from the poses of src/lib/kidsYoga.ts,
// so they can move into every position (front: box 200×340, side: 340×340, floor at y = 330).
import { joint, type FrontPose, type Point, type SidePose } from "@/lib/kidsYoga"
import { HAIR, HAIR_DARK, SKIN } from "./StoryFigures"
import { INK } from "./ui"

const SKIN_DARK = "#f0c29c"
const TOP = "#f583ad"
const TOP_DARK = "#e0608f"
const PANTS = "#8a6fd6"
const PANTS_DARK = "#7157bd"

const to = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`
const line = (...points: Point[]) => `M${points.map(to).join("L")}`
const stroke = (color: string, width: number) => ({ fill: "none", stroke: color, strokeWidth: width, strokeLinecap: "round", strokeLinejoin: "round" }) as const

// ── Mila's head, drawn in 200×170 around [100, 104]; `turn` 0 = to us, 1 = half to the right ──

const HeadBack = ({ sway }: { sway: number }) => (
  <>
    <g transform={`rotate(${sway} 52 58)`}><path d="M56 40C10 36-14 70-8 116q2 26-12 40 34 4 50-24 12-22 6-44z" fill={HAIR_DARK} /><circle cx="42" cy="54" r="11" fill={TOP_DARK} /></g>
    <path d="M100 26c52 0 80 34 80 74 0 34-32 58-80 58s-80-24-80-58c0-40 28-74 80-74z" fill={HAIR_DARK} />
  </>
)

function HeadFront({ turn, shut }: { turn: number; shut: number }) {
  const move = turn * 20
  const eye = (x: number) => (shut > 0.5
    ? <path key={x} d={`M${x - 12} 112q12 11 24 0`} {...stroke(INK, 4)} />
    : <g key={x} transform={`translate(${x} 112) scale(1 ${1 - shut * 1.7})`}><ellipse rx="12" ry="14" fill={INK} /><circle cx="-4" cy="-5" r="4.500" fill="#fff" /><circle cx="4" cy="5" r="2" fill="#fff" /></g>)
  return (
    <>
      <circle cx={30 + turn * 24} cy="114" r="10" fill={turn > 0.5 ? SKIN_DARK : SKIN} />
      {turn < 0.5 && <circle cx="170" cy="114" r="10" fill={SKIN} />}
      <ellipse cx={100 + turn * 6} cy="104" rx="70" ry="58" fill={SKIN} />
      {turn > 0.5 && <><path d="M100 30C52 30 20 62 24 112q4 26 22 40 10-30 8-52z" fill={HAIR} /><circle cx="50" cy="118" r="10" fill={SKIN} /></>}
      <path d={`M100 30c44 0 ${74 + turn * 4} 28 ${74 + turn * 4} 74-20-6-36-20-44-38-18 22-62 34-${104 + turn * 4} 40 0-46 30-76 74-76z`} fill={HAIR} />
      <g transform={`translate(${move} 0)`}>
        {eye(68)}{eye(132)}
        <ellipse cx="50" cy="134" rx="11" ry="7" fill="#f7a8a4" /><ellipse cx={150 - turn * 6} cy="134" rx={11 - turn * 3} ry="7" fill="#f7a8a4" />
        <path d="M97 126q3 3 6 0" {...stroke("#e0a27e", 3)} /><path d="M88 137q12 13 24 0" {...stroke(INK, 3.5)} />
      </g>
      <path d="M72 38l-5-28 18 12 15-20 15 20 18-12-5 28q-28-8-56 0z" fill="#ffc93c" /><path d="M72 38q28-8 56 0l1-8q-29-8-58 0z" fill="#f2a516" />
      <circle cx="100" cy="20" r="5" fill="#8a6fd6" /><circle cx="67" cy="10" r="4" fill="#ffe08a" /><circle cx="133" cy="10" r="4" fill="#ffe08a" />
    </>
  )
}

// ── From the front ──

const THIGH = 41
const ARM = 42
const STAND: Point = [116, 322]

const Leaf = ({ at: [x, y], size, turn }: { at: Point; size: number; turn: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
    {[-52, 0, 52].map((r) => <g key={r} transform={`rotate(${r})`}><path d="M0-8q15-14 0-38-15 24 0 38z" fill={r ? "#5dbb83" : "#3aa978"} /><path d="M0-10v-22" {...stroke("#2c8a63", 2)} /></g>)}
  </g>
)

/** `breath` 0 = out, 1 = in */
export function YogaMila({ pose, breath = 0, width }: { pose: FrontPose; breath?: number; width: number }) {
  const { hipX, hipY, lean, grow, armL, armR, reach, foot, sole, leaves, shut } = pose
  const rad = (d: number) => (d * Math.PI) / 180
  // The upper body turns around the hips; everything on it is drawn upright inside that group
  const neck = -68 - grow - breath * 2.5
  const chest = 23 + breath * 1.6
  const hips: [Point, Point] = [[hipX - 13, hipY], [hipX + 13, hipY]]
  const arm = (side: -1 | 1, angle: number) => {
    const from: Point = [side * chest, neck + 9]
    const lifted = angle + breath * 2
    const hand: Point = [from[0] + side * Math.sin(rad(lifted)) * ARM * 2 * reach, from[1] + Math.cos(rad(lifted)) * ARM * 2 * reach]
    return { from, hand, elbow: joint(from, hand, ARM, ARM, side) }
  }
  const arms = [arm(-1, armL), arm(1, armR)]
  const leg = (hip: Point, ankle: Point, side: number, color: string) => {
    const path = line(hip, joint(hip, ankle, THIGH, THIGH, side), ankle)
    return <><path d={path} {...stroke(SKIN, 15)} /><path d={path} pathLength={100} strokeDasharray="88 100" {...stroke(color, 22)} strokeLinecap="butt" /><circle cx={hip[0]} cy={hip[1]} r="11" fill={color} /></>
  }
  return (
    <svg viewBox="0 0 200 340" width={width} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      <g transform={`translate(${hipX} ${hipY}) rotate(${lean})`}><g transform={`translate(-82 ${neck - 134}) scale(.82)`}><HeadBack sway={lean * 2 + breath * 3} /></g></g>
      {leg(hips[1], STAND, -1, PANTS_DARK)}
      <ellipse cx={STAND[0] + 4} cy={STAND[1] + 3} rx="15" ry="8.500" fill={SKIN} />
      {leg(hips[0], foot, 1, PANTS)}
      <ellipse cx={foot[0] - 4 + sole * 8} cy={foot[1] + 3 + sole * 4} rx="15" ry={8.5 - sole} fill={SKIN} transform={`rotate(${sole * 66} ${foot[0]} ${foot[1]})`} />
      <g transform={`translate(${hipX} ${hipY}) rotate(${lean})`}>
        <path d={`M-9 ${neck + 14}v-22h18v22z`} fill={SKIN_DARK} />
        <path d={`M${-chest - 4} ${neck + 8}q4-7 14-7 ${chest - 10} 14 ${(chest - 10) * 2} 0 10 0 14 7Q${chest + 1} ${neck + 36} 25 4q-25 12-50 0Q${-chest - 1} ${neck + 36} ${-chest - 4} ${neck + 8}z`} fill={TOP} />
        <path d={`M${chest - 10} ${neck + 1}q10 0 14 7Q${chest + 1} ${neck + 36} 25 4q-8 4-17 5 12-30 2-60z`} fill={TOP_DARK} />
        <path d={`M-25 2q25 12 50 0l1 9q-26 12-52 0z`} fill={PANTS_DARK} />
        <path d="M0 5C-9-2-6-9-1.500-7.500Q0-7 0-5Q0-7 1.500-7.500C6-9 9-2 0 5z" transform={`translate(-3 ${neck + 36}) scale(1.300)`} fill="#ffd9e7" />
        {arms.map(({ from, elbow, hand }, i) => (
          <g key={i}>
            <Leaf at={hand} size={leaves} turn={i ? 34 : -34} />
            <path d={line(from, elbow, hand)} {...stroke(SKIN, 14)} /><circle cx={hand[0]} cy={hand[1]} r="9" fill={SKIN} />
          </g>
        ))}
        <g transform={`translate(-82 ${neck - 134}) scale(.82)`}><HeadFront turn={0} shut={shut} /></g>
      </g>
    </svg>
  )
}

// ── From the side, on all fours, looking to the right ──

/** Back from the hips to the shoulders, `arch` = how far its middle is pushed out */
const back = (hip: Point, shoulder: Point, arch: number) => {
  const length = Math.hypot(shoulder[0] - hip[0], shoulder[1] - hip[1])
  const [ux, uy] = [(shoulder[0] - hip[0]) / length, (shoulder[1] - hip[1]) / length]
  const off = (along: number): Point => [hip[0] + ux * along + uy * arch, hip[1] + uy * along - ux * arch]
  return `M${to(hip)}C${to(off(length * 0.28))} ${to(off(length * 0.72))} ${to(shoulder)}`
}
const between = (a: number, b: number, t: number) => a + (b - a) * t

export function YogaMilaSide({ pose: { up, round, shut }, breath = 0, width }: { pose: SidePose; breath?: number; width: number }) {
  const hip: Point = [98, 236 + round * 4]
  const rise = (up * 82 * Math.PI) / 180
  const shoulder: Point = [hip[0] + Math.cos(rise) * 124, 232 - Math.sin(rise) * 112 - breath * 1.5]
  const path = back(hip, shoulder, -8 + up * 6 + round * 70)
  const head: Point = [shoulder[0] + between(52, 12, up) - round * 6, shoulder[1] - between(26, 58, up) + round * 50]
  const limbs = (dx: number, skin: string, pants: string) => {
    const [knee, ankle]: Point[] = [[98 + dx, 316], [38 + dx, 321]]
    const hand: Point = [between(222, 146, up) + dx, between(322, 204, up)]
    return (
      <>
        <path d={`${line(ankle, [ankle[0] - 16, 324])}`} {...stroke(skin, 13)} />
        <path d={line([hip[0] + dx, hip[1]], knee, ankle)} {...stroke(pants, 24)} />
        <path d={line([shoulder[0] + dx * (1 - up), shoulder[1]], joint([shoulder[0] + dx * (1 - up), shoulder[1]], hand, 44, 44, 1), hand)} {...stroke(skin, 15)} />
        <ellipse cx={hand[0] + 8 * (1 - up)} cy={hand[1] + 2} rx={between(15, 9, up)} ry={between(7, 9, up)} fill={skin} />
      </>
    )
  }
  return (
    <svg viewBox="0 0 340 340" width={width} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      {limbs(16, SKIN_DARK, PANTS_DARK)}
      <path d={path} {...stroke(TOP, 48)} />
      <path d={path} pathLength={100} strokeDasharray={`${24 - round * 6} 200`} {...stroke(PANTS, 49)} strokeLinecap="butt" /><circle cx={hip[0]} cy={hip[1]} r="24.500" fill={PANTS} />
      {limbs(0, SKIN, PANTS)}
      <circle cx={shoulder[0]} cy={shoulder[1]} r="12" fill={SKIN} />
      <g transform={`translate(${head[0]} ${head[1]}) rotate(${round * 58}) scale(.7) translate(-100 -104)`}><HeadBack sway={-round * 50 + breath * 2} /><HeadFront turn={1} shut={shut} /></g>
    </svg>
  )
}

const FUR = "#b7b0d1"

/** A kitten doing the same, in the same box */
export function YogaKitten({ pose: { round, shut }, breath = 0, width }: { pose: SidePose; breath?: number; width: number }) {
  const hip: Point = [104, 248]
  const shoulder: Point = [206, 246 - breath * 2]
  const head: Point = [246 - round * 6, 204 + round * 34]
  const eye = (x: number) => (shut > 0.5
    ? <path key={x} d={`M${x - 11} 102q11 11 22 0`} {...stroke(INK, 4.5)} />
    : <g key={x}><ellipse cx={x} cy="102" rx="12" ry="14" fill="#1f4d4a" /><circle cx={x - 4} cy="97" r="4.500" fill="#fff" /><circle cx={x + 4} cy="107" r="2" fill="#fff" /></g>)
  const legs = (dx: number, color: string) => [hip, shoulder].map(([x, y]) => <path key={x} d={line([x + dx, y], [x + dx, 316])} {...stroke(color, 25)} />)
  return (
    <svg viewBox="0 0 340 340" width={width} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      <path d={`M88 244C${40 - round * 6} ${236 - round * 30} ${26 + round * 14} ${200 - round * 40} ${44 + round * 12} ${150 - round * 26 + breath * 5}`} {...stroke("#8d86a8", 19)} />
      {legs(20, "#8d86a8")}
      <path d={back(hip, shoulder, round * 86 - 8)} {...stroke(FUR, 62)} />
      {legs(-4, FUR)}
      <g transform={`translate(${head[0]} ${head[1]}) rotate(${round * 26}) scale(.72) translate(-100 -100)`}>
        <path d="M36 84l-2-58 44 22zM164 84l2-58-44 22z" fill="#a9a2c4" /><path d="M46 68l-2-28 22 12zM154 68l2-28-22 12z" fill="#f7a8c4" />
        <ellipse cx="100" cy="100" rx="74" ry="60" fill="#c3bdda" /><path d="M100 42v22M84 44l3 17M116 44l-3 17" {...stroke("#7d759b", 7)} />
        <g transform="translate(10 0)">
          <ellipse cx="100" cy="130" rx="30" ry="20" fill="#f4f0ff" />{eye(66)}{eye(134)}
          <ellipse cx="48" cy="126" rx="11" ry="7" fill="#f7a8c4" /><ellipse cx="148" cy="126" rx="9" ry="7" fill="#f7a8c4" />
          <path d="M93 118h14l-7 8z" fill="#e0356f" /><path d="M88 128q6 8 12 0q6 8 12 0" {...stroke(INK, 3.5)} />
        </g>
      </g>
    </svg>
  )
}

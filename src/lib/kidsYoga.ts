// src/lib/kidsYoga.ts
// Movements of the yoga exercises: every exercise is a list of poses with a time, `poseAt` gives
// the pose in between. The figures are drawn from these numbers in src/app/kids/YogaFigures.tsx.

export type Point = [number, number]

/** Seen from the front, standing (figure box 200×340, floor at y = 330) */
export type FrontPose = {
  /** Middle of the hips */
  hipX: number
  hipY: number
  /** Whole upper body, in degrees */
  lean: number
  /** Taller (+) or slouching (-) */
  grow: number
  /** Arms in degrees: 0 = hanging down, 90 = straight out, 180 = up; and how far they are stretched (0–1) */
  armL: number
  armR: number
  reach: number
  /** Ankle of the foot that moves; the other one stands at [116, 322] */
  foot: Point
  /** That foot: 0 = flat on the floor, 1 = sole against the other leg */
  sole: number
  /** Leaves growing on the hands (tree) */
  leaves: number
  /** Eyes: 0 = open, 1 = closed */
  shut: number
}
/** Seen from the side, on hands and knees (figure box 340×340, floor at y = 330) */
export type SidePose = {
  /** 1 = upright on the knees, 0 = hands on the floor */
  up: number
  /** Back: 0 = flat like a table, 1 = as round as a cat's */
  round: number
  shut: number
}

export type Step = { at: number; say: string }
type Key<P> = { at: number; pose: P }
type Move<P> = {
  name: string
  seconds: number
  /** What the voice says, and when */
  steps: Step[]
  keys: Key<P>[]
  /** From/to while the child holds the pose and breathes; one breath takes BREATH seconds */
  hold: [number, number]
}

export const BREATH = 4

const smooth = (t: number) => t * t * (3 - 2 * t)
const mix = <T,>(a: T, b: T, t: number): T => (
  Array.isArray(a) ? a.map((v, i) => mix(v, (b as unknown[])[i], t)) : (a as number) + ((b as number) - (a as number)) * t
) as T

/** Pose at `time`, moving softly from one key to the next */
export function poseAt<P extends object>({ keys }: Pick<Move<P>, "keys">, time: number): P {
  const next = keys.findIndex((k) => k.at > time)
  if (next === 0) return keys[0].pose
  if (next < 0) return keys[keys.length - 1].pose
  const [a, b] = [keys[next - 1], keys[next]]
  const t = smooth((time - a.at) / (b.at - a.at))
  return Object.fromEntries(Object.entries(a.pose).map(([name, v]) => [name, mix(v, (b.pose as Record<string, unknown>)[name], t)])) as P
}

/** Breath at `time`: 0 = out, 1 = in */
export const breathAt = ({ hold: [from] }: Pick<Move<object>, "hold">, time: number) => (1 - Math.cos(((time - from) / BREATH) * 2 * Math.PI)) / 2

/** Joint between two bones of these lengths, `side` = which way it bends (1 or -1) */
export function joint([ax, ay]: Point, [bx, by]: Point, first: number, second: number, side: number): Point {
  const d = Math.max(Math.hypot(bx - ax, by - ay), 0.001)
  const along = Math.min(first, (first ** 2 - second ** 2 + d ** 2) / (2 * d))
  const out = Math.sqrt(Math.max(0, first ** 2 - along ** 2)) * side
  // Stretched further than the bones reach: straight
  const k = d >= first + second ? (d * first) / (first + second) : along
  return [ax + ((bx - ax) * k - (by - ay) * out) / d, ay + ((by - ay) * k + (bx - ax) * out) / d]
}

const LOOSE: FrontPose = { hipX: 97, hipY: 241, lean: -2, grow: -5, armL: 20, armR: 9, reach: 0.96, foot: [76, 322], sole: 0, leaves: 0, shut: 0 }
const TALL: FrontPose = { hipX: 100, hipY: 239, lean: 0, grow: 3, armL: 17, armR: 17, reach: 1, foot: [84, 322], sole: 0, leaves: 0, shut: 0 }
const ONE_LEG: FrontPose = { ...TALL, hipX: 109, lean: 1, armL: 48, armR: 48, foot: [96, 296], sole: 1 }
const TREE: FrontPose = { ...ONE_LEG, armL: 130, armR: 130, leaves: 1 }

export const MOUNTAIN: Move<FrontPose> = {
  name: "Der Berg", seconds: 20, hold: [6, 18],
  steps: [
    { at: 0, say: "Wir sind jetzt ein großer, starker Berg." },
    { at: 2.5, say: "Stell dich ganz gerade hin." },
    { at: 6, say: "Atme tief ein. Und wieder aus." },
    { at: 14, say: "Nichts kann den Berg umwerfen!" },
  ],
  keys: [
    { at: 0, pose: LOOSE }, { at: 2.5, pose: LOOSE }, { at: 5, pose: TALL }, { at: 8, pose: TALL }, { at: 9, pose: { ...TALL, shut: 1 } },
    { at: 13.5, pose: { ...TALL, shut: 1 } }, { at: 14.3, pose: TALL }, { at: 18, pose: TALL }, { at: 20, pose: LOOSE },
  ],
}

export const TREE_MOVE: Move<FrontPose> = {
  name: "Der Baum", seconds: 24, hold: [13, 21],
  steps: [
    { at: 0, say: "Jetzt sind wir ein Baum." },
    { at: 2, say: "Stell einen Fuß an dein anderes Bein." },
    { at: 7, say: "Heb die Arme hoch. Das sind deine Äste." },
    { at: 12, say: "Und jetzt halten: eins, zwei, drei, vier, fünf." },
    { at: 21, say: "Super! Stell den Fuß wieder hin." },
  ],
  keys: [
    { at: 0, pose: TALL }, { at: 2.5, pose: TALL }, { at: 3.6, pose: { ...TALL, hipX: 109, armL: 32, armR: 32 } }, { at: 4.6, pose: { ...ONE_LEG, foot: [70, 300], sole: 0.5 } },
    { at: 5.8, pose: ONE_LEG }, { at: 7.5, pose: ONE_LEG }, { at: 10.5, pose: TREE }, { at: 21, pose: TREE }, { at: 22.4, pose: { ...ONE_LEG, armL: 60, armR: 60, foot: [76, 304], sole: 0.4 } },
    { at: 23.4, pose: TALL },
  ],
}

const TABLE: SidePose = { up: 0, round: 0, shut: 0 }
const CAT: SidePose = { up: 0, round: 1, shut: 1 }
export const CAT_MOVE: Move<SidePose> = {
  name: "Die Katze", seconds: 22, hold: [5, 21],
  steps: [
    { at: 0, say: "Jetzt sind wir eine Katze." },
    { at: 2, say: "Geh auf deine Hände und Knie." },
    { at: 5, say: "Mach den Rücken ganz rund. Schau auf deinen Bauch." },
    { at: 10, say: "Und mach den Rücken wieder flach." },
    { at: 13.5, say: "Noch mal: rund wie eine Katze. Miau!" },
    { at: 18, say: "Und wieder flach." },
  ],
  keys: [
    { at: 0, pose: { ...TABLE, up: 1 } }, { at: 2.4, pose: { ...TABLE, up: 1 } }, { at: 4.4, pose: TABLE }, { at: 5.5, pose: TABLE }, { at: 7.8, pose: CAT }, { at: 10, pose: CAT }, { at: 12, pose: TABLE },
    { at: 13.8, pose: TABLE }, { at: 16, pose: CAT }, { at: 18, pose: CAT }, { at: 20, pose: TABLE },
  ],
}

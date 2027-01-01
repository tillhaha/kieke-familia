// src/lib/kidsYoga.ts
// Movements of the yoga exercises: every exercise is a list of poses with a time, `poseAt` gives
// the pose in between. The figures are drawn from these numbers in src/app/kids/YogaFigures.tsx.
// Every exercise lasts WORK seconds once Mila is in position; LESSON strings all of them together
// with a rest before each one.

export type Point = [number, number]

/** Seen from the front, standing (figure box 200×340, floor at y = 330) */
export type FrontPose = {
  /** Middle of the hips */
  hip: Point
  /** Whole upper body, in degrees */
  lean: number
  /** Taller (+) or slouching (-) */
  grow: number
  /** Arms in degrees: 0 = hanging down, 90 = straight out, 180 = up; and how far they are stretched (0–1) */
  armL: number
  armR: number
  reach: number
  /** Ankles; `foot` can be lifted, `stand` stays on the floor */
  foot: Point
  stand: Point
  /** Lifted foot: 0 = flat on the floor, 1 = sole against the other leg */
  sole: number
  /** 0 = fingers together, 1 = spread */
  fingers: number
  /** How much the fingers wiggle */
  twinkle: number
  /** Eyes: 0 = open, 1 = closed */
  shut: number
}
/** Sitting, seen from the front, both sides the same: [distance from the middle, height] in the same box */
export type SitPose = {
  knee: Point
  foot: Point
  hand: Point
  /** Knees as wings: how far they go up, and the number of beats so far */
  flap: number
  beats: number
  shut: number
}
/** Seen from the side, looking to the right (figure box 340×340, floor at y = 330) */
export type SidePose = {
  hip: Point
  /** Direction from the hips to the shoulders in degrees: 0 = level, 90 = upright, below 0 = head down */
  torso: number
  /** How far the middle of the back is pushed out */
  arch: number
  /** Middle of the head as seen from the shoulders, and how far it nods */
  head: Point
  nod: number
  hand: Point
  ankle: Point
  /** Tip of the foot as seen from the ankle */
  toe: Point
  /** How much the bottom wags */
  wag: number
  shut: number
}

/** `clip` = file in public/kids-audio */
export type Step = { at: number; clip: string; say: string }
export type Move<P = object> = {
  name: string
  seconds: number
  steps: Step[]
  keys: { at: number; pose: P }[]
  /** When Mila is in position and the WORK seconds begin */
  work: number
  /** From/to while the child holds the pose and breathes; one breath takes BREATH seconds */
  hold: [number, number]
  /** When Katja starts counting to HOLD */
  count?: number
  /** Moment that shows the exercise best, for its picture */
  still: number
}

/** Seconds of every exercise, without getting into position and back */
export const WORK = 15
export const BREATH = 4
export const HOLD = 5
/** Seconds per number */
export const COUNT = 1.4
export const TORSO = 124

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
export const breathAt = ({ hold: [from] }: Pick<Move, "hold">, time: number) => (1 - Math.cos(((time - from) / BREATH) * 2 * Math.PI)) / 2

/** Number being counted at `time`, 0 = none */
export function countAt({ count }: Pick<Move, "count">, time: number): number {
  const n = count === undefined ? 0 : Math.floor((time - count) / COUNT) + 1
  return n >= 1 && n <= HOLD ? n : 0
}

/** Everything that is said, in order */
export const speech = ({ steps, count }: Pick<Move, "steps" | "count">): { at: number; clip: string }[] => [
  ...steps.map(({ at, clip }) => ({ at, clip })),
  ...(count === undefined ? [] : Array.from({ length: HOLD }, (_, i) => ({ at: count + i * COUNT, clip: `n${i + 1}` }))),
].sort((a, b) => a.at - b.at)

/** Joint between two bones of these lengths, `side` = which way it bends (1 or -1) */
export function joint([ax, ay]: Point, [bx, by]: Point, first: number, second: number, side: number): Point {
  const d = Math.max(Math.hypot(bx - ax, by - ay), 0.001)
  const along = Math.min(first, (first ** 2 - second ** 2 + d ** 2) / (2 * d))
  const out = Math.sqrt(Math.max(0, first ** 2 - along ** 2)) * side
  // Stretched further than the bones reach: straight
  const k = d >= first + second ? (d * first) / (first + second) : along
  return [ax + ((bx - ax) * k - (by - ay) * out) / d, ay + ((by - ay) * k + (bx - ax) * out) / d]
}

export const shoulderOf = ({ hip: [x, y], torso }: Pick<SidePose, "hip" | "torso">): Point => {
  const r = (torso * Math.PI) / 180
  return [x + Math.cos(r) * TORSO, y - Math.sin(r) * TORSO]
}

const says = (at: number, clip: string, say: string): Step => ({ at, clip: `yoga-${clip}`, say })
/** `[time, pose]…`; a pose that is given twice in a row is held */
const keys = <P,>(...list: [number, P][]) => list.map(([at, pose]) => ({ at, pose }))

// ── Standing ──

const TALL: FrontPose = { hip: [100, 239], lean: 0, grow: 3, armL: 17, armR: 17, reach: 1, foot: [84, 322], stand: [116, 322], sole: 0, fingers: 0, twinkle: 0, shut: 0 }
const LOOSE: FrontPose = { ...TALL, hip: [97, 241], lean: -2, grow: -5, armL: 20, armR: 9, reach: 0.96 }

const MOUNTAIN: Move<FrontPose> = {
  name: "Der Berg", seconds: 22, work: 6, hold: [6, 21], still: 8,
  steps: [
    says(0, "mountain", "Jetzt sind wir ein großer, starker Berg."),
    says(3.2, "mountain-tall", "Stell dich ganz gerade hin."),
    says(6, "in", "Atme tief ein."), says(8, "out", "Und wieder aus."), says(10, "in", "Atme tief ein."), says(12, "out", "Und wieder aus."),
    says(14.4, "mountain-strong", "Nichts kann den Berg umwerfen!"), says(18, "in", "Atme tief ein."), says(20, "out", "Und wieder aus."),
  ],
  keys: keys([0, LOOSE], [3, LOOSE], [5.2, TALL], [8, TALL], [9, { ...TALL, shut: 1 }], [13.6, { ...TALL, shut: 1 }], [14.4, TALL], [17.6, TALL], [18.4, { ...TALL, shut: 1 }], [20.6, { ...TALL, shut: 1 }], [21.4, TALL]),
}

const WIDE: FrontPose = { ...TALL, hip: [100, 248], foot: [50, 322], stand: [150, 322], armL: 30, armR: 30 }
const STAR: FrontPose = { ...WIDE, armL: 116, armR: 116, fingers: 1 }
const STAR_MOVE: Move<FrontPose> = {
  name: "Der Stern", seconds: 27, work: 9, hold: [9, 24], count: 11.4, still: 13,
  steps: [
    says(0, "star", "Jetzt sind wir ein Stern."), says(2.4, "star-feet", "Stell die Füße weit auseinander."),
    says(6, "star-arms", "Streck die Arme weit nach außen."), says(9.4, "hold", "Und jetzt halten!"),
    says(18.8, "star-twinkle", "Funkel wie ein Stern! Wackel mit den Fingern!"), says(24, "star-back", "Super! Komm wieder in die Mitte."),
  ],
  keys: keys(
    [0, TALL], [2.8, TALL], [3.5, { ...TALL, hip: [109, 241], foot: [70, 314] }], [4.2, { ...TALL, hip: [94, 246], foot: [50, 322] }], [4.9, { ...WIDE, hip: [92, 248], stand: [136, 314] }],
    [5.5, WIDE], [6.4, WIDE], [8.6, STAR], [18.8, STAR], [19.8, { ...STAR, twinkle: 1, lean: -5 }], [21.4, { ...STAR, twinkle: 1, lean: 5 }], [23, { ...STAR, twinkle: 1, lean: -4 }],
    [24, STAR], [25.4, { ...WIDE, armL: 40, armR: 40 }], [26.4, TALL],
  ),
}

const ONE_LEG: FrontPose = { ...TALL, hip: [109, 239], lean: 1, armL: 48, armR: 48, foot: [96, 296], sole: 1 }
const TREE: FrontPose = { ...ONE_LEG, armL: 134, armR: 134, fingers: 1 }
const TREE_MOVE: Move<FrontPose> = {
  name: "Der Baum", seconds: 30, work: 11, hold: [12.4, 26], count: 13, still: 15,
  steps: [
    says(0, "tree", "Jetzt sind wir ein Baum."), says(2.4, "tree-foot", "Stell einen Fuß an dein anderes Bein."),
    says(7, "tree-arms", "Heb die Arme hoch. Das sind deine Äste."), says(11, "hold", "Und jetzt halten!"),
    says(20.4, "in", "Atme tief ein."), says(22.4, "out", "Und wieder aus."), says(26.2, "tree-back", "Super! Stell den Fuß wieder hin."),
  ],
  keys: keys(
    [0, TALL], [2.8, TALL], [3.8, { ...TALL, hip: [109, 239], armL: 32, armR: 32 }], [4.8, { ...ONE_LEG, foot: [70, 300], sole: 0.5 }], [6, ONE_LEG], [7.4, ONE_LEG],
    [10.4, TREE], [26.2, TREE], [27.6, { ...ONE_LEG, armL: 60, armR: 60, foot: [76, 304], sole: 0.4 }], [28.6, TALL],
  ),
}

// ── On the floor, from the side ──

const FOUR: SidePose = { hip: [98, 236], torso: 2, arch: -8, head: [52, -26], nod: 0, hand: [222, 322], ankle: [38, 321], toe: [-16, 3], wag: 0, shut: 0 }
const KNEEL: SidePose = { ...FOUR, torso: 80, arch: -2, head: [12, -58], hand: [146, 204] }
const CAT: SidePose = { ...FOUR, hip: [98, 240], arch: 62, head: [46, 24], nod: 58, shut: 1 }
const CAT_MOVE: Move<SidePose> = {
  name: "Die Katze", seconds: 22, work: 5.4, hold: [5, 21], still: 9.4,
  steps: [
    says(0, "cat", "Jetzt sind wir eine Katze."), says(2.4, "four", "Geh auf deine Hände und Knie."),
    says(5.4, "cat-round", "Mach den Rücken ganz rund. Schau auf deinen Bauch."), says(10.4, "cat-flat", "Und mach den Rücken wieder flach."),
    says(13.8, "cat-again", "Noch mal: rund wie eine Katze. Miau!"), says(18.4, "cat-end", "Und wieder flach. Super!"),
  ],
  keys: keys([0, KNEEL], [2.6, KNEEL], [4.6, FOUR], [5.8, FOUR], [8, CAT], [10.4, CAT], [12.4, FOUR], [14, FOUR], [16.2, CAT], [18.4, CAT], [20.4, FOUR]),
}

const REACH: SidePose = { ...FOUR, hand: [236, 322], ankle: [30, 314], toe: [10, 13] }
const DOG: SidePose = { ...REACH, hip: [80, 185], torso: -39, arch: -6, head: [4, 18], nod: 124, ankle: [8, 309], toe: [18, 14] }
const DOG_MOVE: Move<SidePose> = {
  name: "Der Hund", seconds: 27, work: 8.2, hold: [8, 23.2], count: 10.6, still: 12,
  steps: [
    says(0, "dog", "Jetzt sind wir ein Hund."), says(2.4, "four", "Geh auf deine Hände und Knie."), says(5.6, "dog-up", "Streck den Po ganz hoch in die Luft!"),
    says(8.8, "hold", "Und jetzt halten!"), says(18, "dog-wag", "Wackel mit dem Po, wie ein Hund mit dem Schwanz!"), says(23.4, "dog-down", "Super! Geh wieder auf die Knie."),
  ],
  keys: keys([0, KNEEL], [2.6, KNEEL], [4.6, FOUR], [5.6, REACH], [8.2, DOG], [18, DOG], [18.8, { ...DOG, wag: 1 }], [22.8, { ...DOG, wag: 1 }], [23.4, DOG], [25.6, REACH], [26.4, FOUR]),
}

const LYING: SidePose = { hip: [150, 306], torso: 0, arch: -2, head: [46, -22], nod: 22, hand: [196, 322], ankle: [10, 319], toe: [-18, 5], wag: 0, shut: 1 }
const HANDS_UP: SidePose = { ...LYING, head: [48, -26], nod: 8, hand: [262, 322], shut: 0 }
const COBRA: SidePose = { ...HANDS_UP, torso: 33, arch: -24, head: [22, -54], nod: -14, hand: [266, 322] }
const COBRA_MOVE: Move<SidePose> = {
  name: "Die Kobra", seconds: 28.4, work: 9.6, hold: [11, 24.4], still: 13,
  steps: [
    says(0, "cobra", "Jetzt sind wir eine Kobra. Das ist eine Schlange."), says(4, "cobra-lie", "Leg dich auf den Bauch."), says(6.4, "cobra-hands", "Stell die Hände neben deine Schultern."),
    says(9.6, "cobra-up", "Heb den Kopf und die Brust hoch!"), says(13, "cobra-hiss", "Zisch wie eine Schlange: Ssssss!"), says(17, "cobra-down", "Leg dich wieder hin."),
    says(19.4, "cobra-again", "Und noch mal hoch! Ssssss!"), says(24.6, "cobra-end", "Super! Leg dich hin, und ruh dich aus."),
  ],
  keys: keys([0, LYING], [6.6, LYING], [8.6, HANDS_UP], [9.8, HANDS_UP], [12, COBRA], [17, COBRA], [18.8, HANDS_UP], [19.6, HANDS_UP], [21.4, COBRA], [24.6, COBRA], [26.8, { ...HANDS_UP, nod: 22 }], [27.8, LYING]),
}

const HEELS: SidePose = { hip: [68, 266], torso: 82, arch: 4, head: [12, -58], nod: 0, hand: [116, 228], ankle: [62, 320], toe: [-16, 4], wag: 0, shut: 0 }
const MOUSE: SidePose = { ...HEELS, torso: -9, arch: 26, head: [44, -8], nod: 62, hand: [108, 322], shut: 1 }
const MOUSE_MOVE: Move<SidePose> = {
  name: "Die Maus", seconds: 31, work: 11, hold: [14, 26], still: 15,
  steps: [
    says(0, "mouse", "Jetzt sind wir eine kleine Maus."), says(2.8, "mouse-sit", "Setz dich auf deine Füße."), says(5.4, "mouse-head", "Leg den Kopf auf den Boden."),
    says(8.4, "mouse-arms", "Leg die Arme nach hinten."), says(11, "mouse-quiet", "Psst! Die Maus ist ganz leise."),
    says(14, "in", "Atme tief ein."), says(16, "out", "Und wieder aus."), says(18, "in", "Atme tief ein."), says(20, "out", "Und wieder aus."),
    says(22, "in", "Atme tief ein."), says(24, "out", "Und wieder aus."), says(26.4, "mouse-end", "Guten Morgen, kleine Maus!"),
  ],
  keys: keys(
    [0, { ...HEELS, hip: [98, 236], ankle: [38, 321], hand: [142, 198] }], [2.8, { ...HEELS, hip: [98, 236], ankle: [38, 321], hand: [142, 198] }], [4.6, HEELS], [5.6, HEELS],
    [8.2, { ...MOUSE, hand: [236, 322], shut: 0 }], [8.6, { ...MOUSE, hand: [236, 322], shut: 0 }], [10.6, { ...MOUSE, shut: 0 }], [11.6, MOUSE], [26.4, MOUSE], [27, { ...MOUSE, shut: 0 }], [29.6, HEELS],
  ),
}

// ── Sitting ──

const SITTING: SitPose = { knee: [30, 268], foot: [20, 321], hand: [34, 290], flap: 0, beats: 0, shut: 0 }
const SOLES: SitPose = { knee: [60, 304], foot: [9, 319], hand: [11, 308], flap: 0, beats: 0, shut: 0 }
const BUTTERFLY_MOVE: Move<SitPose> = {
  name: "Der Schmetterling", seconds: 29, work: 9.2, hold: [24.4, 28.2], still: 11.1,
  steps: [
    says(0, "butterfly", "Jetzt sind wir ein Schmetterling."), says(2.6, "butterfly-feet", "Setz dich hin. Deine Füße geben sich einen Kuss!"),
    says(6.6, "butterfly-hold", "Halt deine Füße gut fest."), says(9.2, "butterfly-fly", "Deine Knie sind die Flügel. Flieg los!"),
    says(15, "butterfly-fast", "Und jetzt ganz schnell!"), says(20, "butterfly-land", "Flieg langsam, und lande auf einer Blume."), says(24.4, "in", "Atme tief ein."), says(26.4, "out", "Und wieder aus."),
  ],
  keys: keys(
    [0, SITTING], [3.4, SITTING], [5.8, { ...SOLES, hand: [34, 296] }], [6.6, { ...SOLES, hand: [34, 296] }], [8, SOLES], [9.8, { ...SOLES, flap: 1 }], [15, { ...SOLES, flap: 1, beats: 4 }],
    [20, { ...SOLES, flap: 1, beats: 13 }], [23.4, { ...SOLES, flap: 1, beats: 15 }], [24, { ...SOLES, beats: 15, shut: 1 }], [28, { ...SOLES, beats: 15, shut: 1 }], [28.6, { ...SOLES, beats: 15 }],
  ),
}
/** 0 = knees down, 1 = up */
export const wingsAt = ({ flap, beats }: SitPose) => (flap * (1 - Math.cos(beats * 2 * Math.PI))) / 2

/** One per level: first standing, then on the floor, at the end resting */
export const YOGA = {
  mountain: MOUNTAIN, star: STAR_MOVE, tree: TREE_MOVE, cat: CAT_MOVE, dog: DOG_MOVE, cobra: COBRA_MOVE, butterfly: BUTTERFLY_MOVE, mouse: MOUSE_MOVE,
}
type Key = keyof typeof YOGA
export const YOGA_ORDER = Object.keys(YOGA) as Key[]

// ── The whole lesson ──

export const REST = 11
export const REST_HOLD: [number, number] = [5.4, 9.4]
/** Mila while resting: standing she lifts her arms with the breath, sitting she closes her eyes */
export const REST_KEYS = {
  stand: keys<FrontPose>([0, TALL], [1.4, LOOSE], [3.4, { ...LOOSE, hip: [103, 241], lean: 2, armL: 9, armR: 20 }], [5.2, TALL], [7.3, { ...TALL, armL: 142, armR: 142 }], [9.4, TALL]),
  sit: keys<SitPose>([0, SITTING], [5, SITTING], [5.6, { ...SITTING, shut: 1 }], [9, { ...SITTING, shut: 1 }], [9.6, SITTING]),
}
/** An exercise, or the rest before it (`rest` = how Mila spends it) */
export type Part = { at: number; key: Key; rest?: keyof typeof REST_KEYS; move: Pick<Move, "name" | "seconds" | "steps" | "count" | "work"> }

/** What is said at the beginning of each rest. After the first exercise on the floor she stays down there */
const RESTS: Record<Key, [rest: keyof typeof REST_KEYS, clip: string, say: string]> = {
  mountain: ["stand", "all", "Jetzt machen wir alle Übungen zusammen. Stell dich auf deine Matte!"],
  star: ["stand", "pause", "Kurze Pause! Wir atmen zusammen."],
  tree: ["stand", "rest", "Das machst du toll! Ruh dich kurz aus."],
  cat: ["stand", "pause", "Kurze Pause! Wir atmen zusammen."],
  dog: ["sit", "half", "Die Hälfte hast du schon geschafft! Setz dich kurz hin."],
  cobra: ["sit", "sit", "Setz dich kurz hin. Wir atmen zusammen."],
  butterfly: ["sit", "rest", "Das machst du toll! Ruh dich kurz aus."],
  mouse: ["sit", "last", "Gleich kommt die letzte Übung. Setz dich bequem hin!"],
}

/** All exercises, each after a rest */
export const LESSON: Part[] = []
for (const key of YOGA_ORDER) {
  const [rest, clip, say] = RESTS[key]
  const at = lessonEnd(LESSON)
  const steps = [says(0.6, clip, say), says(5.4, "in", "Atme tief ein."), says(7.4, "out", "Und wieder aus."), says(9.4, "go", "Und weiter geht's!")]
  LESSON.push({ at, key, rest, move: { name: LESSON.length ? "Pause" : "Gleich geht es los", seconds: REST, work: REST, steps } }, { at: at + REST, key, move: YOGA[key] })
}

export function lessonEnd(parts: Part[]): number {
  const last = parts.at(-1)
  return last ? last.at + last.move.seconds : 0
}

/** Which part it is at `time`; after the end the last one */
export const partAt = (parts: Part[], time: number): number => Math.max(0, parts.findLastIndex((p) => p.at <= time))

/** How much of the WORK seconds is left: 1–0, null while there is nothing to hold */
export function workLeft({ at, rest, move }: Part, time: number): number | null {
  const left = 1 - (time - at - move.work) / WORK
  return rest || left > 1 || left <= 0 ? null : left
}

/** Picture of the whole game */
export const YOGA_TREE = TREE

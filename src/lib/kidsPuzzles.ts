// src/lib/kidsPuzzles.ts
// Tasks of the harder princess stories (kids area), made up anew every time. Pure, no browser
// or server imports. `round` counts from 0, each round is harder than the one before.

export const ROUNDS = 3

export function shuffled<T>(list: readonly T[]): T[] {
  const mixed = [...list]
  for (let i = mixed.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1))
    ;[mixed[i], mixed[k]] = [mixed[k], mixed[i]]
  }
  return mixed
}

const between = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))

/** The right number and two close to it, all different and at least 1 */
export function nearAnswers(right: number): number[] {
  const near = shuffled([-2, -1, 1, 2].filter((d) => right + d > 0)).slice(0, 2)
  return shuffled([right, ...near.map((d) => right + d)])
}

// ── What is missing from the table? ──

/** `shown` lay on the table, `gone` is one of them; the other two answers were never there */
export function missingThing(round: number, things: number): { shown: number[]; gone: number; answers: number[] } {
  const mixed = shuffled(Array.from({ length: things }, (_, i) => i))
  const shown = mixed.slice(0, 3 + round)
  const gone = shuffled(shown)[0]
  return { shown, gone, answers: shuffled([gone, ...mixed.slice(3 + round, 5 + round)]) }
}

// ── Cookies: the first take-away sums ──

/** In the last round the cookies are covered, so it has to be worked out */
export function takeAway(round: number): { all: number; eaten: number; answers: number[]; covered: boolean } {
  const [all, eaten] = [[between(4, 6), between(1, 2)], [between(7, 9), between(2, 4)], [between(6, 9), between(2, 4)]][round]
  return { all, eaten, answers: nearAnswers(all - eaten), covered: round === ROUNDS - 1 }
}

// ── Magic book: every animal once in each row and column ──

export type PictureGrid = { size: number; cells: number[]; /** Cells to fill in, in an order in which each one can be worked out */ gaps: number[] }

const GRIDS = [{ size: 3, gaps: 3 }, { size: 3, gaps: 5 }, { size: 4, gaps: 6 }]

/** Which animals can still go into the cell, judging by its row and column only */
export function candidates(size: number, cells: readonly (number | null)[], cell: number): number[] {
  const seen = new Set(cells.filter((_, i) => i !== cell && (Math.floor(i / size) === Math.floor(cell / size) || i % size === cell % size)))
  return Array.from({ length: size }, (_, n) => n).filter((n) => !seen.has(n))
}

export function pictureGrid(round: number): PictureGrid {
  const { size, gaps } = GRIDS[round]
  const line = Array.from({ length: size }, (_, i) => i)
  for (;;) {
    const [rows, cols, names] = [shuffled(line), shuffled(line), shuffled(line)]
    const cells = rows.flatMap((r) => cols.map((c) => names[(r + c) % size]))
    const open = shuffled(cells.map((_, i) => i)).slice(0, gaps)
    const seen: (number | null)[] = cells.map((n, i) => (open.includes(i) ? null : n))
    const order: number[] = []
    while (order.length < gaps) {
      const next = open.find((i) => seen[i] === null && candidates(size, seen, i).length === 1)
      if (next === undefined) break
      seen[next] = cells[next]
      order.push(next)
    }
    if (order.length === gaps) return { size, cells, gaps: order }
  }
}

// ── Who was it? Rule out everyone a clue doesn't fit ──

export type Suspect = { kind: "bunny" | "fox" | "kitten" | "seal" | "chick"; hat: boolean; glasses: boolean }
export type Clue = { about: "ears" | "hat" | "glasses"; yes: boolean }

const SUSPECTS: Suspect[] = [
  { kind: "bunny", hat: false, glasses: false }, { kind: "bunny", hat: true, glasses: false }, { kind: "bunny", hat: false, glasses: true }, { kind: "bunny", hat: true, glasses: true },
  { kind: "fox", hat: true, glasses: false }, { kind: "kitten", hat: false, glasses: true }, { kind: "seal", hat: false, glasses: false }, { kind: "chick", hat: true, glasses: true },
]

export const fits = (s: Suspect, { about, yes }: Clue) => (about === "ears" ? s.kind === "bunny" : s[about]) === yes

/** One of the bunnies did it; the three clues together leave only that one */
export function detectiveCase(): { suspects: Suspect[]; culprit: number; clues: Clue[] } {
  const suspects = shuffled(SUSPECTS)
  const culprit = shuffled(suspects.map((_, i) => i).filter((i) => suspects[i].kind === "bunny"))[0]
  const { hat, glasses } = suspects[culprit]
  return { suspects, culprit, clues: shuffled<Clue>([{ about: "ears", yes: true }, { about: "hat", yes: hat }, { about: "glasses", yes: glasses }]) }
}

// ── Ice lake: Mila slides on until something stops her ──

/** Cells are numbered row by row; `blocks` are snowballs */
export type Ice = { w: number; h: number; start: number; goal: number; blocks: number[] }
/** Up, right, down, left */
export const DIRECTIONS = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const

/** Where she comes to a stop: before a snowball or the edge, or at the goal */
export function slide({ w, h, goal, blocks }: Ice, from: number, direction: number): number {
  const [dx, dy] = DIRECTIONS[direction]
  let [x, y] = [from % w, Math.floor(from / w)]
  while (y * w + x !== goal || from === goal) {
    const [nx, ny] = [x + dx, y + dy]
    if (nx < 0 || ny < 0 || nx >= w || ny >= h || blocks.includes(ny * w + nx)) break
    ;[x, y] = [nx, ny]
  }
  return y * w + x
}

/** The shortest way to the goal as directions; null = there is none */
export function slideWay(ice: Ice, from: number): number[] | null {
  const ways = new Map<number, number[]>([[from, []]])
  for (const [cell, way] of ways) {
    if (cell === ice.goal) return way
    for (let d = 0; d < DIRECTIONS.length; d++) {
      const to = slide(ice, cell, d)
      if (!ways.has(to)) ways.set(to, [...way, d])
    }
  }
  return null
}

/** Every place she can come to, the goal left out */
export function slideStops(ice: Ice): number[] {
  const seen = new Set([ice.start])
  for (const cell of seen) for (let d = 0; d < DIRECTIONS.length; d++) {
    const to = slide(ice, cell, d)
    if (to !== ice.goal) seen.add(to)
  }
  return [...seen]
}

/** The last one is only for the second time through the story */
const LAKES = [{ w: 5, h: 4, balls: 3, min: 2, max: 2 }, { w: 6, h: 4, balls: 5, min: 3, max: 4 }, { w: 7, h: 5, balls: 7, min: 4, max: 5 }, { w: 7, h: 5, balls: 8, min: 6, max: 7 }]

/** There is always a way, and no place from which she can't get there any more */
export function iceLake(level: number): Ice {
  const { w, h, balls, min, max } = LAKES[level]
  for (;;) {
    const [start, goal, ...blocks] = shuffled(Array.from({ length: w * h }, (_, i) => i)).slice(0, balls + 2)
    const ice = { w, h, start, goal, blocks }
    const steps = slideWay(ice, start)?.length ?? 0
    if (steps >= min && steps <= max && slideStops(ice).every((cell) => slideWay(ice, cell))) return ice
  }
}

// ── Broken snowflakes: which half belongs to it? ──

/** How the four arms of a half look, from top to bottom */
export type Flake = number[]
export const ARMS = 4
const sameFlake = (a: Flake, b: Flake) => a.every((arm, i) => arm === b[i])

/** The wrong halves look more and more like the right one: 3, 2 and in the end only 1 arm is different */
export function brokenFlake(level: number): { flake: Flake; answers: Flake[] } {
  const flake = Array.from({ length: ARMS }, () => between(0, ARMS - 1))
  const answers = [flake]
  while (answers.length < (level > 2 ? 4 : 3)) {
    const others = shuffled(flake.map((_, i) => i)).slice(0, Math.max(1, 3 - level))
    const wrong = flake.map((arm, i) => (others.includes(i) ? (arm + between(1, ARMS - 1)) % ARMS : arm))
    if (!answers.some((a) => sameFlake(a, wrong))) answers.push(wrong)
  }
  return { flake, answers: shuffled(answers) }
}

// ── Ice bells: a tune that gets longer ──

export const BELLS = 4
/** Never the same bell twice in a row: that is hard to see */
export function bellTune(length: number): number[] {
  const tune = [between(0, BELLS - 1)]
  while (tune.length < length) tune.push((tune[tune.length - 1] + between(1, BELLS - 1)) % BELLS)
  return tune
}

// ── Magic scales: every penguin weighs so many fish ──

/** [fish for one penguin, penguins] */
const WEIGHTS = [[[2, 2]], [[2, 3], [3, 2]], [[2, 4], [4, 2], [3, 3]], [[2, 5], [5, 2]]]

export function scalesTask(level: number): { each: number; penguins: number; fish: number; answers: number[] } {
  const [each, penguins] = shuffled(WEIGHTS[level])[0]
  return { each, penguins, fish: each * penguins, answers: nearAnswers(each * penguins) }
}

// ── Pairs: two cards for every value, face down ──

export type PairCard<T> = { value: T; side: 0 | 1 }
export const pairCards = <T>(values: readonly T[], count: number): PairCard<T>[] =>
  shuffled(shuffled(values).slice(0, count).flatMap((value) => [{ value, side: 0 as const }, { value, side: 1 as const }]))

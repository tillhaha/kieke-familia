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

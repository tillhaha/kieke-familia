// src/lib/kidsFox.ts
// "Fox in the forest" (kids area): boards, arrow programs and a generator that only returns
// boards solvable with the arrow slots available. Pure, no browser or server imports.

export type Arrow = "U" | "D" | "L" | "R"
export type Cell = readonly [x: number, y: number]
export type FoxBoard = { walls: Cell[]; pond: Cell | null; apple: Cell | null; start: Cell; goal: Cell }

export const FOX_COLS = 5
export const FOX_ROWS = 4
export const FOX_SLOTS = 8

const MOVES: Record<Arrow, Cell> = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }

/** Shortest solution must be this long; `turns` = at least this many changes of direction */
const LEVELS = [
  { min: 2, max: 3, turns: 0, walls: 3, apple: false },
  { min: 3, max: 4, turns: 1, walls: 3, apple: false },
  { min: 5, max: 6, turns: 2, walls: 4, apple: false },
  { min: 5, max: 6, turns: 2, walls: 3, apple: true },
  { min: 7, max: FOX_SLOTS, turns: 3, walls: 5, apple: true },
]

export const sameCell = (a: Cell | null, b: Cell | null) => !!a && !!b && a[0] === b[0] && a[1] === b[1]

const blocked = (b: FoxBoard, c: Cell) =>
  c[0] < 0 || c[0] >= FOX_COLS || c[1] < 0 || c[1] >= FOX_ROWS || sameCell(b.pond, c) || b.walls.some((w) => sameCell(w, c))

export type FoxStep = { at: Cell; hit: boolean; hasApple: boolean }

/** Walks the program; a blocked arrow leaves the fox where it is. Stops once it is home. */
export function runFox(board: FoxBoard, program: Arrow[]): { steps: FoxStep[]; solved: boolean; hasApple: boolean } {
  const steps: FoxStep[] = []
  let at = board.start
  let hasApple = !board.apple
  for (const arrow of program) {
    const next: Cell = [at[0] + MOVES[arrow][0], at[1] + MOVES[arrow][1]]
    const hit = blocked(board, next)
    if (!hit) at = next
    if (sameCell(board.apple, at)) hasApple = true
    steps.push({ at, hit, hasApple })
    if (hasApple && sameCell(at, board.goal)) return { steps, solved: true, hasApple }
  }
  return { steps, solved: false, hasApple }
}

/** Shortest program that solves the board, or null */
export function solveFox(board: FoxBoard): Arrow[] | null {
  const queue: { at: Cell; hasApple: boolean; path: Arrow[] }[] = [{ at: board.start, hasApple: !board.apple, path: [] }]
  const seen = new Set<string>()
  for (let i = 0; i < queue.length; i++) {
    const { at, hasApple, path } = queue[i]
    if (hasApple && sameCell(at, board.goal)) return path
    for (const arrow of Object.keys(MOVES) as Arrow[]) {
      const next: Cell = [at[0] + MOVES[arrow][0], at[1] + MOVES[arrow][1]]
      if (blocked(board, next)) continue
      const apple = hasApple || sameCell(board.apple, next)
      const key = `${next}|${apple}`
      if (seen.has(key)) continue
      seen.add(key)
      queue.push({ at: next, hasApple: apple, path: [...path, arrow] })
    }
  }
  return null
}

const FALLBACK: FoxBoard = { walls: [[0, 1], [1, 1], [3, 1]], pond: null, apple: null, start: [0, 2], goal: [3, 2] }

/** A random board for a level (0-based) */
export function newFoxBoard(level: number, random: () => number = Math.random): FoxBoard {
  const want = LEVELS[Math.min(Math.max(level, 0), LEVELS.length - 1)]
  for (let tries = 0; tries < 5000; tries++) {
    const cells: Cell[] = []
    for (let x = 0; x < FOX_COLS; x++) for (let y = 0; y < FOX_ROWS; y++) cells.push([x, y])
    const take = () => cells.splice(Math.floor(random() * cells.length), 1)[0]
    const start = take()
    const goal = take()
    const apple = want.apple ? take() : null
    const pond = level >= 2 ? take() : null
    const walls = Array.from({ length: want.walls }, take)
    const board = { walls, pond, apple, start, goal }
    const path = solveFox(board)
    if (!path || path.length < want.min || path.length > want.max) continue
    if (path.filter((a, i) => i > 0 && a !== path[i - 1]).length < want.turns) continue
    return board
  }
  return FALLBACK
}

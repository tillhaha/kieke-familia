// src/lib/kidsTypes.ts
// Kids area: games, levels and play time. Pure helpers shared by server and browser.

export const KIDS_GAMES = ["numbers", "paint", "fox", "band", "story", "sand", "sky", "yoga"] as const
export type KidsGame = (typeof KIDS_GAMES)[number]

/** Number of levels per game; levels are 0-based everywhere in code */
export const KIDS_LEVELS: Record<KidsGame, number> = { numbers: 5, paint: 20, fox: 5, band: 4, story: 6, sand: 3, sky: 2, yoga: 8 }

/** localStorage: letters already written on the A–Z board of "sky" (per device) */
export const KIDS_LETTERS_KEY = "kieke-kids-letters"

/** localStorage: up to which approval the child was told about new wish pictures (per device) */
export const KIDS_WISHES_KEY = "kieke-kids-wishes"

export const KIDS_ANIMALS = ["bunny", "fox", "seal", "kitten", "fawn", "chick"] as const
export type KidsAnimal = (typeof KIDS_ANIMALS)[number]

/** Minutes per day a parent can choose; 0 = no limit */
export const KIDS_MINUTES = [15, 20, 30, 45, 60, 0] as const
export const KIDS_BONUS_MINUTES = 15

export type GameState = { on: boolean; level: number; stars: number[] }
export type GamesState = Record<KidsGame, GameState>

/** What /kids and Settings → Kids area work with (never contains the PIN) */
export type KidsState = {
  childName: string
  animal: KidsAnimal
  minutesPerDay: number
  autoLevel: boolean
  games: GamesState
  /** Seconds left today; null = no limit */
  secondsLeft: number | null
  /** Today's full allowance in seconds; null = no limit */
  secondsTotal: number | null
}

const int = (v: unknown, max: number) =>
  typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= max ? v : null

/** Stored JSON → complete, valid state (unknown games and impossible levels are dropped) */
export function readGames(raw: unknown): GamesState {
  const src = (raw && typeof raw === "object" ? raw : {}) as Record<string, Partial<GameState> | undefined>
  return Object.fromEntries(
    KIDS_GAMES.map((game) => {
      const max = KIDS_LEVELS[game] - 1
      const g = src[game]
      const stars = Array.isArray(g?.stars) ? g.stars.filter((s) => int(s, max) !== null) : []
      return [game, { on: g?.on !== false, level: int(g?.level, max) ?? 0, stars: [...new Set(stars)].sort((a, b) => a - b) }]
    }),
  ) as GamesState
}

/** A level was finished: give the star and, with `auto`, move the game on (never back) */
export function finishLevel(games: GamesState, game: KidsGame, level: number, auto: boolean): GamesState {
  const g = games[game]
  const stars = [...new Set([...g.stars, level])].sort((a, b) => a - b)
  const next = auto && level >= g.level ? Math.min(level + 1, KIDS_LEVELS[game] - 1) : g.level
  return { ...games, [game]: { ...g, stars, level: next } }
}

/** Back to the start: first level, no stars; which games are switched on stays */
export function resetGames(games: GamesState): GamesState {
  return Object.fromEntries(KIDS_GAMES.map((game) => [game, { ...games[game], level: 0, stars: [] }])) as unknown as GamesState
}

export function playTime(
  area: { minutesPerDay: number; playDate: string | null; playSeconds: number; bonusMinutes: number },
  today: string,
): { secondsLeft: number | null; secondsTotal: number | null } {
  if (area.minutesPerDay === 0) return { secondsLeft: null, secondsTotal: null }
  const sameDay = area.playDate === today
  const total = (area.minutesPerDay + (sameDay ? area.bonusMinutes : 0)) * 60
  return { secondsLeft: Math.max(0, total - (sameDay ? area.playSeconds : 0)), secondsTotal: total }
}

import { describe, expect, it } from "vitest"
import { inKidsMode, isKidsPath } from "@/lib/kidsMode"
import { KIDS_GAMES, finishLevel, playTime, readGames, resetGames } from "@/lib/kidsTypes"
import { FOX_SLOTS, newFoxBoard, runFox, solveFox, type FoxBoard } from "@/lib/kidsFox"
import { withFamily } from "@/lib/api"

describe("kids mode", () => {
  it("reads the cookie", () => {
    expect(inKidsMode("a=1; kieke-kids=1")).toBe(true)
    expect(inKidsMode("not-kieke-kids=1")).toBe(false)
    expect(inKidsMode(null)).toBe(false)
  })

  it("allows only the kids area itself", () => {
    expect(isKidsPath("/kids")).toBe(true)
    expect(isKidsPath("/kids-audio/n1.mp3")).toBe(true)
    for (const p of ["/", "/week", "/settings", "/guides", "/kidsx"]) expect(isKidsPath(p)).toBe(false)
  })

  it("refuses normal API routes before looking at the session", async () => {
    const GET = withFamily(() => new Response("secret"))
    const res = await GET(new Request("http://x/api/tasks", { headers: { cookie: "kieke-kids=1" } }), { params: Promise.resolve({}) })
    expect(res.status).toBe(403)
  })
})

describe("games state", () => {
  it("fills in defaults and drops nonsense", () => {
    const g = readGames({ numbers: { on: false, level: 99, stars: [3, 1, 1, 42, "x"] }, other: {} })
    expect(g.numbers).toEqual({ on: false, level: 0, stars: [1, 3] })
    expect(g.fox).toEqual({ on: true, level: 0, stars: [] })
    expect(Object.keys(g)).toEqual([...KIDS_GAMES])
    expect(readGames(null).band.on).toBe(true)
  })

  it("gives a star and moves on, never back and never past the last level", () => {
    const start = readGames({ numbers: { on: true, level: 2, stars: [] } })
    expect(finishLevel(start, "numbers", 2, true).numbers).toMatchObject({ level: 3, stars: [2] })
    expect(finishLevel(start, "numbers", 0, true).numbers).toMatchObject({ level: 2, stars: [0] })
    expect(finishLevel(start, "numbers", 4, true).numbers.level).toBe(4)
    expect(finishLevel(start, "numbers", 2, false).numbers).toMatchObject({ level: 2, stars: [2] })
  })
})

describe("playTime", () => {
  const area = { minutesPerDay: 20, playDate: "2026-12-24", playSeconds: 300, bonusMinutes: 15 }
  it("counts today's seconds and bonus", () => {
    expect(playTime(area, "2026-12-24")).toEqual({ secondsLeft: 30 * 60, secondsTotal: 35 * 60 })
  })
  it("starts fresh on another day", () => {
    expect(playTime(area, "2026-12-25")).toEqual({ secondsLeft: 1200, secondsTotal: 1200 })
  })
  it("never goes below zero, 0 minutes = no limit", () => {
    expect(playTime({ ...area, playSeconds: 99999 }, "2026-12-24").secondsLeft).toBe(0)
    expect(playTime({ ...area, minutesPerDay: 0 }, "2026-12-24").secondsLeft).toBeNull()
  })
})

describe("fox boards", () => {
  const board: FoxBoard = { walls: [[1, 0]], pond: null, apple: [0, 1], start: [0, 0], goal: [2, 0] }

  it("needs the apple before going home", () => {
    expect(solveFox(board)).toHaveLength(4)
    expect(runFox(board, ["D", "R", "R", "U"])).toMatchObject({ solved: true, hasApple: true })
    expect(runFox({ ...board, apple: [4, 3] }, ["D", "R", "R", "U"])).toMatchObject({ solved: false, hasApple: false })
  })

  it("stays put at trees and the edge", () => {
    const { steps, solved } = runFox(board, ["R", "U", "D"])
    expect(steps.map((s) => s.hit)).toEqual([true, true, false])
    expect(steps[2].at).toEqual([0, 1])
    expect(solved).toBe(false)
  })

  it("every generated board can be solved with the slots on screen", () => {
    for (let level = 0; level < 5; level++) {
      for (let i = 0; i < 60; i++) {
        const b = newFoxBoard(level)
        const path = solveFox(b)
        expect(path).not.toBeNull()
        expect(path!.length).toBeLessThanOrEqual(FOX_SLOTS)
        expect(runFox(b, path!).solved).toBe(true)
        expect(!!b.apple).toBe(level >= 3)
      }
    }
  })
})

describe("resetGames", () => {
  it("clears levels and stars but keeps which games are on", () => {
    const games = resetGames(readGames({ numbers: { on: false, level: 3, stars: [0, 2] }, fox: { on: true, level: 1, stars: [0] } }))
    expect(games.numbers).toEqual({ on: false, level: 0, stars: [] })
    expect(games.fox).toEqual({ on: true, level: 0, stars: [] })
  })
})

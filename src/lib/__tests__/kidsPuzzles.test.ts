import { describe, expect, it } from "vitest"
import { BELLS, ROUNDS, bellTune, brokenFlake, candidates, detectiveCase, fits, iceLake, missingThing, nearAnswers, pairCards, pictureGrid, scalesTask, slide, slideStops, slideWay, takeAway } from "../kidsPuzzles"

const often = (check: () => void) => { for (let i = 0; i < 300; i++) check() }
const rounds = Array.from({ length: ROUNDS }, (_, i) => i)

describe("kids puzzles", () => {
  it("offers three different answers around the right one", () => {
    for (let n = 1; n < 12; n++) {
      often(() => {
        const answers = nearAnswers(n)
        expect(answers).toContain(n)
        expect(new Set(answers).size).toBe(3)
        expect(Math.min(...answers)).toBeGreaterThan(0)
      })
    }
  })

  it("asks for a thing that was on the table, next to two that never were", () => {
    for (const round of rounds) {
      often(() => {
        const { shown, gone, answers } = missingThing(round, 9)
        expect(new Set(shown).size).toBe(3 + round)
        expect(new Set(answers).size).toBe(3)
        expect(answers.filter((a) => shown.includes(a))).toEqual([gone])
      })
    }
  })

  it("always leaves some cookies and stays below ten", () => {
    for (const round of rounds) {
      often(() => {
        const { all, eaten, answers, covered } = takeAway(round)
        expect(all).toBeLessThan(10)
        expect(all - eaten).toBeGreaterThan(0)
        expect(answers).toContain(all - eaten)
        expect(covered).toBe(round === ROUNDS - 1)
      })
    }
  })

  it("makes picture grids in which every gap can be worked out when its turn comes", () => {
    for (const round of rounds) {
      often(() => {
        const { size, cells, gaps } = pictureGrid(round)
        for (let i = 0; i < size; i++) {
          expect(new Set(cells.slice(i * size, (i + 1) * size)).size).toBe(size)
          expect(new Set(cells.filter((_, c) => c % size === i)).size).toBe(size)
        }
        const seen: (number | null)[] = cells.map((n, i) => (gaps.includes(i) ? null : n))
        for (const gap of gaps) {
          expect(candidates(size, seen, gap)).toEqual([cells[gap]])
          seen[gap] = cells[gap]
        }
      })
    }
  })

  it("gives clues that rule out someone each and leave only the culprit", () => {
    often(() => {
      const { suspects, culprit, clues } = detectiveCase()
      let left = suspects
      for (const clue of clues) {
        const next = left.filter((s) => fits(s, clue))
        expect(next.length).toBeLessThan(left.length)
        left = next
      }
      expect(left).toEqual([suspects[culprit]])
      expect(suspects[culprit].kind).toBe("bunny")
    })
  })

  /** The three rounds, plus the harder start of the second time */
  const levels = [0, 1, 2, 3]

  it("lets Mila slide until a snowball, the edge or the seal stops her", () => {
    // S . . o      S = 0, seal at 9, snowballs at 3 and 6
    // . . o .
    // . G . .
    const ice = { w: 4, h: 3, start: 0, goal: 9, blocks: [3, 6] }
    expect(slide(ice, 0, 1)).toBe(2)
    expect(slide(ice, 0, 2)).toBe(8)
    expect(slide(ice, 0, 0)).toBe(0)
    expect(slide(ice, 8, 1)).toBe(9)
    expect(slideWay(ice, 0)).toEqual([2, 1])
  })

  it("makes ice lakes that can be solved from everywhere, with longer ways every round", () => {
    const steps = levels.map((level) => {
      const lengths: number[] = []
      for (let i = 0; i < 40; i++) {
        const ice = iceLake(level)
        for (const cell of slideStops(ice)) expect(slideWay(ice, cell)).not.toBeNull()
        const way = slideWay(ice, ice.start)!
        expect(way.reduce((cell, d) => slide(ice, cell, d), ice.start)).toBe(ice.goal)
        lengths.push(way.length)
      }
      return [Math.min(...lengths), Math.max(...lengths)]
    })
    expect(steps[0]).toEqual([2, 2])
    for (let i = 1; i < steps.length; i++) expect(steps[i][0]).toBeGreaterThan(steps[i - 1][0])
  })

  it("has exactly one half that fits the broken snowflake", () => {
    for (const level of levels) {
      often(() => {
        const { flake, answers } = brokenFlake(level)
        expect(new Set(answers.map((a) => a.join())).size).toBe(level > 2 ? 4 : 3)
        expect(answers.filter((a) => a.join() === flake.join())).toHaveLength(1)
      })
    }
  })

  it("never rings the same bell twice in a row", () => {
    often(() => {
      const tune = bellTune(6)
      expect(tune).toHaveLength(6)
      tune.forEach((b, i) => {
        expect(b).toBeLessThan(BELLS)
        expect(b).not.toBe(tune[i - 1])
      })
    })
  })

  it("asks for up to ten fish on the scales", () => {
    for (const level of levels) {
      often(() => {
        const { each, penguins, fish, answers } = scalesTask(level)
        expect(fish).toBe(each * penguins)
        expect(fish).toBeLessThanOrEqual(10)
        expect(answers).toContain(fish)
      })
    }
  })

  it("deals two cards for every value", () => {
    const cards = pairCards(["A", "B", "C", "D", "E"], 4)
    expect(cards).toHaveLength(8)
    for (const { value } of cards) expect(cards.filter((c) => c.value === value).map((c) => c.side).sort()).toEqual([0, 1])
  })
})

import { describe, expect, it } from "vitest"
import { ROUNDS, candidates, detectiveCase, fits, missingThing, nearAnswers, pictureGrid, takeAway } from "../kidsPuzzles"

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
})

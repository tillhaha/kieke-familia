import { describe, expect, it } from "vitest"
import { KIDS_LEVELS } from "../kidsTypes"
import { COUNT, LESSON, REST, REST_KEYS, WORK, YOGA, YOGA_ORDER, countAt, joint, lessonEnd, partAt, poseAt, shoulderOf, speech, workLeft, type Move, type Point } from "../kidsYoga"

const length = ([ax, ay]: Point, [bx, by]: Point) => Math.hypot(bx - ax, by - ay)
const moves: Move[] = Object.values(YOGA)
const rests = LESSON.filter((p) => p.rest)

describe("joint", () => {
  it("keeps both bones at their length and bends to the chosen side", () => {
    const [a, b]: Point[] = [[0, 0], [0, 60]]
    for (const side of [1, -1]) {
      const knee = joint(a, b, 41, 41, side)
      expect(length(a, knee)).toBeCloseTo(41)
      expect(length(knee, b)).toBeCloseTo(41)
      expect(Math.sign(knee[0])).toBe(-side)
    }
  })
  it("is straight when the target is out of reach", () => {
    expect(joint([0, 0], [0, 100], 41, 41, 1)).toEqual([0, 50])
  })
})

describe("exercises", () => {
  it("are one per level", () => expect(YOGA_ORDER).toHaveLength(KIDS_LEVELS.yoga))

  it("start and end with their first and last pose and never jump", () => {
    const values = (pose: object) => Object.values(pose).flat() as number[]
    for (const move of [...moves, ...rests.map((p) => ({ ...p.move, keys: REST_KEYS[p.rest!] }))]) {
      expect(poseAt(move, -1)).toEqual(move.keys[0].pose)
      expect(poseAt(move, 99)).toEqual(move.keys.at(-1)?.pose)
      const at = (time: number) => values(poseAt(move, time))
      for (let time = 0; time < move.seconds; time += 0.04) at(time + 0.04).forEach((v, i) => expect(Math.abs(v - at(time)[i]), `${move.name} ${time}`).toBeLessThan(4.5))
    }
  })

  it("have poses and sentences in order; every sentence has time to be spoken", () => {
    for (const { keys, seconds, name } of moves) {
      keys.forEach(({ at }, i) => expect(at, name).toBeGreaterThan(i ? keys[i - 1].at : -1))
      expect(keys.at(-1)!.at).toBeLessThanOrEqual(seconds)
    }
    for (const { seconds, ...move } of [...moves, ...rests.map((p) => p.move)]) {
      const lines = speech(move)
      const text = (clip: string) => move.steps.find((s) => s.clip === clip)?.say
      lines.forEach(({ at, clip }, i) => {
        // Katja speaks about 14 letters a second
        const needs = text(clip) ? text(clip)!.length / 14 : 0.9
        expect((lines[i + 1]?.at ?? seconds) - at, `${move.name}: ${clip}`).toBeGreaterThanOrEqual(needs)
      })
    }
  })

  it("say the same sentence for the same clip", () => {
    const said = new Map<string, string>()
    for (const { clip, say } of [...moves, ...rests.map((p) => p.move)].flatMap((m) => m.steps)) {
      expect(said.get(clip) ?? say).toBe(say)
      said.set(clip, say)
    }
  })

  it("last 15 seconds: in position at the start, on the way back only afterwards", () => {
    const { mountain, star, tree, dog, mouse } = YOGA
    for (const move of [mountain, star, tree, dog, mouse]) {
      const still = (time: number) => Object.entries(poseAt<object>(move, time)).filter(([k]) => ["hip", "armL", "foot", "torso", "hand"].includes(k))
      expect(still(move.work + WORK), move.name).toEqual(still(move.work + 0.01))
    }
    for (const move of moves) {
      expect(move.work + WORK, move.name).toBeLessThanOrEqual(move.seconds)
      if (move.count) expect(move.count + 5 * COUNT, move.name).toBeLessThanOrEqual(move.work + WORK)
    }
  })

  it("count to five while the pose is held", () => {
    const { tree } = YOGA
    expect([-0.1, 0, 1, 4, 5].map((n) => countAt(tree, tree.count! + n * COUNT + 0.01))).toEqual([0, 1, 2, 5, 0])
    for (const move of moves) if (move.count) for (let n = 0; n <= 5; n++) expect(poseAt(move, move.count + n * COUNT - 0.05), move.name).toEqual(poseAt(move, move.count))
    expect(poseAt(tree, tree.count!)).toMatchObject({ sole: 1, foot: [96, 296] })
  })

  it("keep hands and knees within reach", () => {
    for (const move of [YOGA.cat, YOGA.dog, YOGA.cobra, YOGA.mouse]) for (const { pose, at } of move.keys) {
      expect(length(shoulderOf(pose), pose.hand), `${move.name} arm ${at}`).toBeLessThan(94)
      expect(length(pose.hip, pose.ankle), `${move.name} leg ${at}`).toBeLessThan(144)
    }
  })
})

describe("lesson", () => {
  it("has every exercise once, each after a rest, without gaps", () => {
    expect(LESSON.filter((p) => !p.rest).map((p) => p.key)).toEqual(YOGA_ORDER)
    LESSON.forEach((p, i) => {
      expect(!!p.rest).toBe(i % 2 === 0)
      expect(p.at).toBeCloseTo(i ? LESSON[i - 1].at + LESSON[i - 1].move.seconds : 0)
    })
    // About five minutes
    expect(lessonEnd(LESSON) / 60).toBeGreaterThan(4)
    expect(lessonEnd(LESSON) / 60).toBeLessThan(5.5)
  })

  it("finds the part and what is left of the 15 seconds", () => {
    const [, mountain, rest] = LESSON
    expect([0, REST - 0.1, REST, rest.at, 9999].map((t) => partAt(LESSON, t))).toEqual([0, 0, 1, 2, LESSON.length - 1])
    const start = mountain.at + YOGA.mountain.work
    expect(workLeft(mountain, start - 0.1)).toBeNull()
    expect(workLeft(mountain, start)).toBeCloseTo(1)
    expect(workLeft(mountain, start + 7.5)).toBeCloseTo(0.5)
    expect(workLeft(mountain, start + WORK)).toBeNull()
    expect(workLeft(rest, rest.at + 5)).toBeNull()
  })
})

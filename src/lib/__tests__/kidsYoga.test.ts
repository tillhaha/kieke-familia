import { describe, expect, it } from "vitest"
import { CAT_MOVE, MOUNTAIN, TREE_MOVE, joint, poseAt, type Point } from "../kidsYoga"

const length = ([ax, ay]: Point, [bx, by]: Point) => Math.hypot(bx - ax, by - ay)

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

describe("poseAt", () => {
  it("starts and ends with the first and last pose", () => {
    expect(poseAt(TREE_MOVE, -1)).toEqual(TREE_MOVE.keys[0].pose)
    expect(poseAt(TREE_MOVE, 99)).toEqual(TREE_MOVE.keys.at(-1)?.pose)
  })
  it("stands on one leg with raised arms while holding the tree", () => {
    for (const time of TREE_MOVE.hold) expect(poseAt(TREE_MOVE, time)).toMatchObject({ sole: 1, leaves: 1, foot: [96, 296] })
  })
  it("never jumps", () => {
    const values = (pose: object) => Object.values(pose).flat() as number[]
    for (const move of [MOUNTAIN, TREE_MOVE, CAT_MOVE]) {
      const at = (time: number) => values(poseAt<object>(move, time))
      for (let time = 0; time < move.seconds; time += 0.04) at(time + 0.04).forEach((v, i) => expect(Math.abs(v - at(time)[i])).toBeLessThan(3.5))
    }
  })
})

it("has all sentences and poses in order and within the exercise", () => {
  for (const { steps, keys, seconds } of [MOUNTAIN, TREE_MOVE, CAT_MOVE])
    for (const list of [steps, keys]) list.forEach(({ at }, i) => {
      expect(at).toBeGreaterThan(i ? list[i - 1].at : -1)
      expect(at).toBeLessThanOrEqual(seconds)
    })
})

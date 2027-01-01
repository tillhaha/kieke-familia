import { describe, expect, it } from "vitest"
import { findAreas, hollow, insideFrame } from "../kidsAreas"
import { wishPrompt, withoutName } from "../kidsWishes"

describe("withoutName", () => {
  it("keeps the child's name out of what is sent", () => {
    expect(withoutName("Emilia auf einem Pferd", "Emilia")).toBe("ein Kind auf einem Pferd")
    expect(withoutName("Hund mit EMILIA und emilias Katze", "Emilia ")).toBe("Hund mit ein Kind und ein Kind Katze")
  })
  it("leaves other words alone", () => {
    expect(withoutName("Annanas und Änni", "Anna")).toBe("Annanas und Änni")
    expect(withoutName("ein Hund (groß)", "")).toBe("ein Hund (groß)")
  })
})

it("the prompt starts with the scene, without quotation marks that end up as a title", () => {
  expect(wishPrompt(' A "happy"\ndog ')).toMatch(/^A happy dog\n\nLine drawing/)
})

describe("findAreas", () => {
  const W = 80, H = 60
  /** White paper with a black frame of 3 px from 20/10 to 60/50 */
  const paper = (...white: [number, number][]) => {
    const light = new Uint8Array(W * H).fill(255)
    for (let y = 10; y < 50; y++) for (let x = 20; x < 60; x++) {
      if (x < 23 || x >= 57 || y < 13 || y >= 47) light[y * W + x] = 0
    }
    for (const [x, y] of white) light[y * W + x] = 255
    return light
  }
  const at = (labels: Uint16Array, x: number, y: number) => labels[y * W + x]

  it("separates inside and outside and shares the line between them", () => {
    const { labels, boxes } = findAreas(paper(), W, H)
    expect(boxes).toHaveLength(2)
    const [out, inside] = [at(labels, 2, 2), at(labels, 40, 30)]
    expect(inside).not.toBe(out)
    expect(at(labels, 20, 30)).toBe(out)
    expect(at(labels, 22, 30)).toBe(inside)
    expect(boxes[inside]).toEqual({ left: expect.any(Number), top: expect.any(Number), right: expect.any(Number), bottom: expect.any(Number) })
    expect(boxes[inside].left).toBeGreaterThan(19)
    expect(boxes[inside].right).toBeLessThan(61)
  })

  it("closes a gap in a line, but not a wide opening", () => {
    const gap = (size: number) => paper(...[20, 21, 22].flatMap((x) => Array.from({ length: size }, (_, i) => [x, 20 + i] as [number, number])))
    expect(findAreas(gap(2), W, H).boxes).toHaveLength(2)
    expect(findAreas(gap(8), W, H).boxes).toHaveLength(2)
    expect(findAreas(gap(24), W, H).boxes).toHaveLength(1)
  })

  it("doesn't divide a face between its eyes", () => {
    // Three eyes across, with 8 px to pass between them
    const light = paper()
    for (const [from, to] of [[13, 16], [24, 28], [36, 39], [44, 47]]) for (let y = from; y < to; y++) for (let x = 38; x < 41; x++) light[y * W + x] = 0
    expect(findAreas(light, W, H).boxes).toHaveLength(2)
  })

  it("keeps narrow places with lines all around as areas of their own", () => {
    const light = new Uint8Array(W * H).fill(255)
    for (const x of [30, 31, 32, 41, 42, 43]) for (let y = 0; y < H; y++) light[y * W + x] = 0
    const { labels, boxes } = findAreas(light, W, H)
    expect(boxes).toHaveLength(3)
    expect(new Set([at(labels, 10, 9), at(labels, 36, 9), at(labels, 60, 9)]).size).toBe(3)
  })

  it("gives tiny patches to the area beside them, and copes with a black picture", () => {
    const light = new Uint8Array(W * H).fill(255)
    for (let y = 20; y < 32; y++) for (let x = 20; x < 32; x++) if (x < 22 || x > 29 || y < 22 || y > 29) light[y * W + x] = 0
    expect(findAreas(light, W, H).boxes).toHaveLength(1)
    expect(findAreas(new Uint8Array(W * H), W, H).boxes).toHaveLength(1)
  })
})

describe("hollow", () => {
  const W = 100, H = 80
  const patch = (left: number, top: number, right: number, bottom: number) =>
    Uint8Array.from({ length: W * H }, (_, i) => (i % W >= left && i % W < right && i >= top * W && i < bottom * W ? 0 : 255))

  it("turns a big black patch into an outlined white one", () => {
    const light = hollow(patch(20, 20, 70, 65), W, H)
    expect(light[40 * W + 45]).toBe(255)
    expect(light[40 * W + 22]).toBe(0)
    expect(findAreas(light, W, H).boxes).toHaveLength(2)
  })
  it("leaves eyes and lines black", () => {
    for (const light of [patch(20, 20, 44, 44), patch(0, 30, W, 38)]) expect([...hollow(light, W, H)]).toEqual([...light])
  })
})

describe("insideFrame", () => {
  const W = 100, H = 80
  const picture = (dark: (x: number, y: number) => boolean) => Uint8Array.from({ length: W * H }, (_, i) => (dark(i % W, Math.floor(i / W)) ? 0 : 255))

  it("cuts off a black edge and a thin frame with paper around it", () => {
    expect(insideFrame(picture((x, y) => x < 3 || x >= 98 || y < 4 || y >= 77), W, H)).toEqual({ left: 4, top: 5, right: 97, bottom: 76 })
    expect(insideFrame(picture((x, y) => (x === 2 || x === 97) && y > 2 && y < 77), W, H)).toEqual({ left: 4, top: 0, right: 96, bottom: H })
  })
  it("leaves pictures without a frame as they are", () => {
    expect(insideFrame(picture((x, y) => y === 40 || (y === 3 && x < 50)), W, H)).toEqual({ left: 0, top: 0, right: W, bottom: H })
  })
})

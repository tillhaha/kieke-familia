// src/app/kids/paintUndo.ts
// "Rückgängig" in the painting game: takes back one step after the other (stroke, stamp, filled or
// erased area). Remembers only the part of the ink canvas a step has changed, as plain pixels,
// because Safari limits the memory for canvases.

import { useCallback, useRef, useState, type RefObject } from "react"
import { H, RES, W, type Fills } from "./paintBoard"

const MAX_STEPS = 30
/** Together the steps may hold as much as about six strokes across the whole sheet */
const MAX_BYTES = 60_000_000

type Step = { fills: Fills; ink?: { left: number; top: number; pixels: ImageData } }
const bytes = (step: Step) => step.ink?.pixels.data.length ?? 0

/** `ink` = the canvas with strokes and stamps */
export function useUndo(ink: RefObject<HTMLCanvasElement | null>) {
  const steps = useRef<Step[]>([])
  /** The ink as it was after the last step */
  const before = useRef<CanvasRenderingContext2D>(undefined)
  /** What has changed since then, in stage pixels */
  const changed = useRef<[left: number, top: number, right: number, bottom: number]>(undefined)
  const [count, setCount] = useState(0)

  const copy = () => {
    if (!before.current) {
      const canvas = document.createElement("canvas")
      canvas.width = W * RES
      canvas.height = H * RES
      before.current = canvas.getContext("2d", { willReadFrequently: true })!
    }
    return before.current
  }

  /** Something was drawn or erased in this part of the sheet */
  const mark = (left: number, top: number, right: number, bottom: number) => {
    const c = changed.current
    changed.current = c ? [Math.min(c[0], left), Math.min(c[1], top), Math.max(c[2], right), Math.max(c[3], bottom)] : [left, top, right, bottom]
  }

  /** Ends a step; `fills` = the filled areas before it, `filled` = whether they have changed */
  const commit = (fills: Fills, filled: boolean) => {
    const step: Step = { fills }
    const g = copy()
    const box = changed.current
    changed.current = undefined
    if (box) {
      const [left, top] = [Math.max(Math.floor(box[0]), 0) * RES, Math.max(Math.floor(box[1]), 0) * RES]
      const [w, h] = [Math.min(Math.ceil(box[2]), W) * RES - left, Math.min(Math.ceil(box[3]), H) * RES - top]
      if (w > 0 && h > 0) {
        const pixels = g.getImageData(left, top, w, h)
        g.clearRect(left, top, w, h)
        g.drawImage(ink.current!, left, top, w, h, left, top, w, h)
        // Erasing where nothing is isn't a step: taking it back would seem to do nothing
        const now = g.getImageData(left, top, w, h).data
        if (pixels.data.some((v, i) => v !== now[i])) step.ink = { left, top, pixels }
      }
    }
    if (!step.ink && !filled) return
    steps.current.push(step)
    while (steps.current.length > MAX_STEPS || (steps.current.length > 1 && steps.current.reduce((sum, s) => sum + bytes(s), 0) > MAX_BYTES)) steps.current.shift()
    setCount(steps.current.length)
  }

  /** Takes the last step back on the ink canvas; returns the filled areas from before it */
  const undo = (): Fills | undefined => {
    const step = steps.current.pop()
    if (!step) return undefined
    if (step.ink) {
      const { left, top, pixels } = step.ink
      copy().putImageData(pixels, left, top)
      ink.current!.getContext("2d")!.putImageData(pixels, left, top)
    }
    setCount(steps.current.length)
    return step.fills
  }

  /** A new sheet, where nothing can be taken back yet */
  const clear = useCallback(() => {
    steps.current = []
    changed.current = undefined
    before.current?.clearRect(0, 0, W * RES, H * RES)
    setCount(0)
  }, [])

  return { canUndo: count > 0, mark, commit, undo, clear }
}

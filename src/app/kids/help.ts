// src/app/kids/help.ts
// When Katja explains something: help after a while without a touch, and sentences that are
// only useful the first few times.
"use client"

import { useEffect, useRef } from "react"
import { explain, lastTouch, quietFor } from "./sound"

/** So long nothing must have been touched or said before Katja helps */
const IDLE_MS = 8000
/** How often in a row, i.e. without a touch in between */
const TIMES = 2

/**
 * Says `clips` when the child doesn't know how to go on (null = nothing to help with right now).
 * `atMost` = how often the same help may come in total, for games where pausing is normal.
 */
export function useHelp(clips: string[] | null, atMost = Infinity) {
  const now = useRef(clips)
  useEffect(() => { now.current = clips })
  useEffect(() => {
    const total = new Map<string, number>()
    let touch = lastTouch()
    let inARow = 0
    const timer = setInterval(() => {
      if (touch !== lastTouch()) {
        touch = lastTouch()
        inARow = 0
      }
      const help = now.current
      // No sound before the first touch (iOS), nor while the tablet is asleep
      if (!help || !touch || inARow >= TIMES || quietFor() < IDLE_MS || document.visibilityState !== "visible") return
      const said = total.get(help[0]) ?? 0
      if (said >= atMost) return
      total.set(help[0], said + 1)
      inARow++
      explain(...help)
    }, 500)
    return () => clearInterval(timer)
  }, [atMost])
}

const heard = new Map<string, number>()
/** True the first two times since the game was opened: after that the child knows it */
export function isNew(clip: string) {
  const times = heard.get(clip) ?? 0
  heard.set(clip, times + 1)
  return times < 2
}
export const forgetHeard = () => heard.clear()

/** "You got a star!", unless the level had one already */
export const starClip = (stars: number[], level: number) => (stars.includes(level) ? [] : ["star"])

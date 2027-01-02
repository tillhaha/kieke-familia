// src/app/kids/touch.ts
// Small fingers slide while they tap. The browser then sees a swipe and leaves the click out, also
// for a tap right after a swipe. Here a finger that goes down and up on the same button counts, as
// long as it hasn't slid far. What keeps the page from moving and zooming is `touch-action` in kids.module.css.

import { useEffect } from "react"

/** The browser's own click comes right after the finger is up; after this long it won't come */
const OWN_CLICK_MS = 60
/** More than this (in screen pixels) is a swipe or a pinch on a big button, not a tap */
const MAX_SLIDE = 80

const buttonAt = (el: Element | null) => el?.closest<HTMLButtonElement>("button:not(:disabled)") ?? null

export function useTouchRules() {
  useEffect(() => {
    const fingers = new Map<number, { button: HTMLButtonElement; x: number; y: number }>()
    const waiting = new Map<HTMLButtonElement, ReturnType<typeof setTimeout>>()
    /** We have clicked for the last touch, so a late click of the browser would be a second one */
    let clicked = false

    const down = (e: PointerEvent) => {
      clicked = false
      const button = buttonAt(e.target as Element)
      if (e.pointerType === "touch" && button) fingers.set(e.pointerId, { button, x: e.clientX, y: e.clientY })
    }
    const up = (e: PointerEvent) => {
      const finger = fingers.get(e.pointerId)
      fingers.delete(e.pointerId)
      if (!finger || Math.hypot(e.clientX - finger.x, e.clientY - finger.y) > MAX_SLIDE) return
      const { button } = finger
      const target = document.elementFromPoint(e.clientX, e.clientY)
      if (!target || buttonAt(target) !== button || waiting.has(button)) return
      const { clientX, clientY } = e
      waiting.set(button, setTimeout(() => {
        waiting.delete(button)
        if (!target.isConnected) return
        // Like a real one, with the place and `detail`: some games read where they were tapped
        target.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window, detail: 1, clientX, clientY }))
        clicked = true
      }, OWN_CLICK_MS))
    }
    // The browser took over to scroll
    const cancel = (e: PointerEvent) => fingers.delete(e.pointerId)
    const click = (e: MouseEvent) => {
      if (!e.isTrusted || !e.detail) return
      if (clicked) {
        e.preventDefault()
        e.stopPropagation()
        return
      }
      const button = buttonAt(e.target as Element)
      if (!button) return
      clearTimeout(waiting.get(button))
      waiting.delete(button)
    }
    // Safari's own event for two fingers: no zoom, on top of touch-action
    const gesture = (e: Event) => e.preventDefault()

    document.addEventListener("pointerdown", down, true)
    document.addEventListener("pointerup", up, true)
    document.addEventListener("pointercancel", cancel, true)
    document.addEventListener("click", click, true)
    document.addEventListener("gesturestart", gesture)
    return () => {
      document.removeEventListener("pointerdown", down, true)
      document.removeEventListener("pointerup", up, true)
      document.removeEventListener("pointercancel", cancel, true)
      document.removeEventListener("click", click, true)
      document.removeEventListener("gesturestart", gesture)
      waiting.forEach((timer) => clearTimeout(timer))
    }
  }, [])
}

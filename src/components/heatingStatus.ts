// Whether the Homematic IP Access Point is connected, for the status dot next to "Heating" in the menu.
// Refreshes on mount, when the tab regains focus, every few minutes, and whenever
// some page dispatches HEATING_STATUS_EVENT (after connecting, disconnecting or loading rooms).
"use client"

import { useEffect, useState } from "react"

export const HEATING_STATUS_EVENT = "heating-status-changed"

const REFRESH_MS = 5 * 60_000

export type HeatingStatus = "online" | "offline" | "error" | "pairing" | "disconnected"

/** null = not known (yet), or `enabled` is false */
export function useHeatingStatus(enabled: boolean): HeatingStatus | null {
  const [status, setStatus] = useState<HeatingStatus | null>(null)

  useEffect(() => {
    if (!enabled) return
    const load = async () => {
      try {
        const res = await fetch("/api/heating/status")
        if (!res.ok) return
        const d = (await res.json()) as { status: string; online?: boolean | null }
        setStatus(
          d.status === "connected"
            ? d.online === true ? "online" : d.online === false ? "offline" : "error"
            : d.status === "pairing" ? "pairing" : "disconnected"
        )
      } catch {
        // Keep the last known status when offline
      }
    }
    load()
    const onFocus = () => document.visibilityState === "visible" && load()
    const id = setInterval(onFocus, REFRESH_MS)
    window.addEventListener(HEATING_STATUS_EVENT, load)
    document.addEventListener("visibilitychange", onFocus)
    return () => {
      clearInterval(id)
      window.removeEventListener(HEATING_STATUS_EVENT, load)
      document.removeEventListener("visibilitychange", onFocus)
    }
  }, [enabled])

  return enabled ? status : null
}

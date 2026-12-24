// src/app/kids/PinDialog.tsx
// Parents only: PIN pad, then "leave the kids area" or "15 more minutes".
"use client"

import { useState } from "react"
import { KIDS_BONUS_MINUTES, type KidsState } from "@/lib/kidsTypes"
import styles from "./kids.module.css"
import { Icon, INK, RoundButton, Stage } from "./ui"

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"]

export async function sendPin(pin: string, action: "check" | "exit" | "extend"): Promise<{ kids?: KidsState }> {
  const res = await fetch("/api/kids/pin", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin, action }),
  })
  const data = await res.json().catch(() => ({}))
  if (res.ok) return data
  throw new Error(
    data.reason === "WRONG_PIN" ? "Die PIN stimmt nicht."
      : data.reason === "LOCKED" ? "Zu viele Versuche. Bitte eine Minute warten."
        : "Das hat nicht geklappt. Gibt es Internet?",
  )
}

export function PinDialog({ limited, onClose, onLeave, onExtended }: {
  /** There is a daily limit, so more time can be given */
  limited: boolean
  onClose: () => void
  onLeave: () => void
  onExtended: (kids: KidsState) => void
}) {
  const [pin, setPin] = useState("")
  const [ok, setOk] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const attempt = async (work: () => Promise<void>) => {
    setBusy(true)
    setError("")
    try {
      await work()
    } catch (err) {
      setError((err as Error).message)
      setPin("")
      setOk(false)
    }
    setBusy(false)
  }

  const press = (key: string) => {
    if (busy) return
    if (key === "⌫") return setPin(pin.slice(0, -1))
    if (pin.length >= 4) return
    const next = pin + key
    setPin(next)
    setError("")
    if (next.length === 4) void attempt(async () => {
      await sendPin(next, "check")
      setOk(true)
    })
  }

  return (
    <Stage background="transparent" backdrop="rgba(43, 26, 61, 0.78)">
      <div className={styles.overlay} style={{ background: "none" }}>
        <div className={styles.dialog} role="dialog" aria-label="Elternbereich">
          <div className={styles.dialogHead}>
            <h2 style={{ fontSize: 30 }}>{ok ? "Für Eltern" : "Eltern-PIN"}</h2>
            <RoundButton label="Schließen" onClick={onClose} background="#eee6f5" style={{ width: 64, height: 64 }}>
              <Icon size={30}><path d="M6 6l12 12M18 6L6 18" /></Icon>
            </RoundButton>
          </div>
          {ok ? (
            <>
              <button type="button" className={styles.dialogButton} disabled={busy}
                onClick={() => attempt(async () => { await sendPin(pin, "exit"); onLeave() })}>Kinderbereich verlassen</button>
              {limited && (
                <button type="button" className={styles.dialogButton} disabled={busy} style={{ background: "#eee6f5", color: INK }}
                  onClick={() => attempt(async () => { const { kids } = await sendPin(pin, "extend"); if (kids) onExtended(kids) })}>
                  {KIDS_BONUS_MINUTES} Minuten mehr
                </button>
              )}
            </>
          ) : (
            <>
              <div style={{ display: "flex", justifyContent: "center", gap: 20 }} role="img" aria-label={`${pin.length} von 4 Ziffern`}>
                {[0, 1, 2, 3].map((i) => <span key={i} style={{ width: 26, height: 26, borderRadius: "50%", background: i < pin.length ? "#1f7a5c" : "#d9cde3" }} />)}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
                {KEYS.map((k, i) => k ? (
                  <button key={k} type="button" className={styles.key} aria-label={k === "⌫" ? "Löschen" : k} onClick={() => press(k)}>{k}</button>
                ) : <span key={i} />)}
              </div>
            </>
          )}
          {error && <p role="alert" style={{ color: "#b3261e", fontSize: 20, textAlign: "center" }}>{error}</p>}
        </div>
      </div>
    </Stage>
  )
}

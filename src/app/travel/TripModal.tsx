// src/app/travel/TripModal.tsx
// Create / edit a business trip (destination, dates, purpose, client, notes).
"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { Button } from "@/components/ui/Button"
import type { TripSummary } from "@/lib/travelTypes"
import styles from "./travel.module.css"

export type TripFormData = {
  destination: string
  startDate: string
  endDate: string
  purpose: string
  client: string
  notes: string
}

type Props = {
  trip?: TripSummary | null
  onSave: (data: TripFormData) => Promise<void>
  onDelete?: () => Promise<void>
  onClose: () => void
}

export function TripModal({ trip, onSave, onDelete, onClose }: Props) {
  const { t } = useTranslation()
  const tr = t.travel
  const [form, setForm] = useState<TripFormData>({
    destination: trip?.destination ?? "",
    startDate: trip?.startDate ?? "",
    endDate: trip?.endDate ?? "",
    purpose: trip?.purpose ?? "",
    client: trip?.client ?? "",
    notes: trip?.notes ?? "",
  })
  const [busy, setBusy] = useState<"save" | "delete" | null>(null)
  const [error, setError] = useState("")
  const set = (k: keyof TripFormData) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }))

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  async function save() {
    if (!form.destination.trim()) return setError(tr.destinationRequired)
    if (!form.startDate || !form.endDate) return setError(tr.datesRequired)
    if (form.endDate < form.startDate) return setError(tr.endBeforeStart)
    setBusy("save")
    setError("")
    try {
      await onSave(form)
    } catch (e) {
      setError(e instanceof Error ? e.message : tr.failedSave)
      setBusy(null)
    }
  }

  async function remove() {
    if (!onDelete || !confirm(tr.deleteTripConfirm)) return
    setBusy("delete")
    try {
      await onDelete()
    } catch (e) {
      setError(e instanceof Error ? e.message : tr.failedSave)
      setBusy(null)
    }
  }

  return (
    <div className={styles.modalOverlay} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="trip-modal-title">
        <h2 id="trip-modal-title" className={styles.modalTitle}>{trip ? tr.editTrip : tr.newTrip}</h2>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="trip-destination">{tr.destination}</label>
          <input id="trip-destination" className={styles.input} value={form.destination} onChange={set("destination")}
            placeholder={tr.destinationPlaceholder} autoFocus />
        </div>
        <div className={styles.fieldRow}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="trip-start">{tr.start}</label>
            <input id="trip-start" type="date" className={styles.input} value={form.startDate}
              onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value, endDate: f.endDate && f.endDate >= e.target.value ? f.endDate : e.target.value }))} />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="trip-end">{tr.end}</label>
            <input id="trip-end" type="date" className={styles.input} value={form.endDate} min={form.startDate || undefined} onChange={set("endDate")} />
          </div>
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="trip-purpose">{tr.purpose}</label>
          <input id="trip-purpose" className={styles.input} value={form.purpose} onChange={set("purpose")} placeholder={tr.purposePlaceholder} />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="trip-client">{tr.client}</label>
          <input id="trip-client" className={styles.input} value={form.client} onChange={set("client")} />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="trip-notes">{tr.notes}</label>
          <textarea id="trip-notes" className={styles.textarea} value={form.notes} onChange={set("notes")} />
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.modalFooter}>
          {trip && onDelete && (
            <Button variant="danger" className={styles.pushLeft} onClick={remove} disabled={busy !== null}>
              {busy === "delete" ? tr.deleting : tr.delete}
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>{tr.cancel}</Button>
          <Button variant="primary" onClick={save} disabled={busy !== null}>{busy === "save" ? tr.saving : tr.save}</Button>
        </div>
      </div>
    </div>
  )
}

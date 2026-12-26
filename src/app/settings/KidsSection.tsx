// src/app/settings/KidsSection.tsx
// Settings → Kids area: child, play time, parent PIN, games with their level, painted pictures.
"use client"

import { useCallback, useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { RotateCcw, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { useFamilyFeatures } from "@/components/FamilyFeatures"
import {
  KIDS_ANIMALS, KIDS_GAMES, KIDS_LETTERS_KEY, KIDS_LEVELS, KIDS_MINUTES, readGames, resetGames, type GamesState, type KidsAnimal, type KidsGame, type KidsState,
} from "@/lib/kidsTypes"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import styles from "./settings.module.css"

type Form = { childName: string; animal: KidsAnimal; minutesPerDay: number; autoLevel: boolean; games: GamesState }
type Picture = { id: string; createdAt: string; updatedAt: string }

const NEW: Form = { childName: "", animal: "bunny", minutesPerDay: 20, autoLevel: true, games: readGames(null) }

export function KidsSection() {
  const { t, lang } = useTranslation()
  const tk = t.kids
  const { data: session } = useSession()
  const { reload: reloadFeatures } = useFamilyFeatures()
  const canEdit = session?.user?.role === "ADMIN" || session?.user?.role === "PARENT"

  const [form, setForm] = useState<Form | null>(null)
  const [exists, setExists] = useState(false)
  const [pin, setPin] = useState("")
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null)
  const [pictures, setPictures] = useState<Picture[]>([])
  const [resetting, setResetting] = useState<"confirm" | "busy" | null>(null)
  const [confirming, setConfirming] = useState<string | null>(null)

  const show = useCallback((kids: KidsState | null) => {
    setExists(!!kids)
    setForm(kids ?? NEW)
  }, [])

  useEffect(() => {
    fetch("/api/kids")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d) => show(d.kids))
      .catch(() => setMessage({ text: tk.loadFailed, error: true }))
    fetch("/api/kids/pictures")
      .then((r) => (r.ok ? r.json() : { pictures: [] }))
      .then((d) => setPictures(d.pictures))
      .catch(() => {})
  }, [show, tk.loadFailed])

  const change = (patch: Partial<Form>) => {
    setForm((f) => f && { ...f, ...patch })
    setMessage(null)
  }
  const changeGame = (game: KidsGame, patch: { on?: boolean; level?: number }) =>
    form && change({ games: { ...form.games, [game]: { ...form.games[game], ...patch } } })

  const save = async () => {
    if (!form) return
    setSaving(true)
    setMessage(null)
    try {
      const { childName, animal, minutesPerDay, autoLevel, games } = form
      const res = await fetch("/api/kids", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          childName, animal, minutesPerDay, autoLevel, pin: pin || undefined,
          games: Object.fromEntries(KIDS_GAMES.map((g) => [g, { on: games[g].on, level: games[g].level }])),
        }),
      })
      if (!res.ok) throw new Error()
      show((await res.json()).kids)
      setPin("")
      reloadFeatures()
      setMessage({ text: tk.saved })
    } catch {
      setMessage({ text: tk.saveFailed, error: true })
    }
    setSaving(false)
  }

  const reset = async () => {
    if (resetting !== "confirm") return setResetting("confirm")
    setResetting("busy")
    setMessage(null)
    const res = await fetch("/api/kids/reset", { method: "POST" }).catch(() => null)
    // Only levels and stars change; other edits not saved yet stay in the form
    if (res?.ok) {
      setForm((f) => f && { ...f, games: resetGames(f.games) })
      try {
        localStorage.removeItem(KIDS_LETTERS_KEY)
      } catch {}
    }
    setMessage(res?.ok ? { text: tk.resetDone } : { text: tk.saveFailed, error: true })
    setResetting(null)
  }

  const removePicture = async (id: string) => {
    if (confirming !== id) return setConfirming(id)
    setConfirming(null)
    const res = await fetch(`/api/kids/pictures/${id}`, { method: "DELETE" }).catch(() => null)
    if (res?.ok) setPictures((list) => list.filter((p) => p.id !== id))
  }

  const dateOf = (p: Picture) => tk.picture.replace("{date}", new Date(p.createdAt).toLocaleDateString(lang, { dateStyle: "medium" }))
  const pinOk = pin ? /^\d{4}$/.test(pin) : exists

  return (
    <>
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>{tk.section}</h2>
        <p className={styles.sectionDesc}>{canEdit ? tk.desc : tk.onlyParents}</p>

        {form && (
          <>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="kids-name">{tk.childName}</label>
              <input id="kids-name" className={styles.fieldInput} value={form.childName} maxLength={40} disabled={!canEdit}
                onChange={(e) => change({ childName: e.target.value })} />
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="kids-animal">{tk.animal}</label>
              <select id="kids-animal" className={styles.fieldInput} value={form.animal} disabled={!canEdit}
                onChange={(e) => change({ animal: e.target.value as KidsAnimal })}>
                {KIDS_ANIMALS.map((a) => <option key={a} value={a}>{tk.animals[a]}</option>)}
              </select>
            </div>
            <div className={styles.fieldGroup}>
              <label className={styles.fieldLabel} htmlFor="kids-minutes">{tk.minutes}</label>
              <span className={styles.fieldHint}>{tk.minutesHint}</span>
              <select id="kids-minutes" className={styles.fieldInput} value={form.minutesPerDay} disabled={!canEdit}
                onChange={(e) => change({ minutesPerDay: Number(e.target.value) })}>
                {KIDS_MINUTES.map((n) => <option key={n} value={n}>{n ? tk.minutesValue.replace("{n}", String(n)) : tk.unlimited}</option>)}
              </select>
            </div>
            {canEdit && (
              <div className={styles.fieldGroup}>
                <label className={styles.fieldLabel} htmlFor="kids-pin">{tk.pin}</label>
                <span className={styles.fieldHint}>{tk.pinHint} {exists && tk.pinChangeHint}</span>
                <input id="kids-pin" className={styles.fieldInput} value={pin} inputMode="numeric" autoComplete="off" maxLength={4}
                  placeholder={exists ? "••••" : ""}
                  onChange={(e) => {
                    setPin(e.target.value.replace(/\D/g, ""))
                    setMessage(null)
                  }} />
              </div>
            )}

            <h3 className={styles.subTitle}>{tk.games}</h3>
            {KIDS_GAMES.map((g) => (
              <div key={g} className={styles.kidsGame}>
                <label className={styles.featureRow}>
                  <input type="checkbox" className={styles.checkbox} checked={form.games[g].on} disabled={!canEdit}
                    onChange={(e) => changeGame(g, { on: e.target.checked })} />
                  <span>
                    <span className={styles.featureLabel}>{tk.gameNames[g]}</span>
                    <span className={styles.memberUsername}>
                      {tk.stars.replace("{n}", String(form.games[g].stars.length)).replace("{max}", String(KIDS_LEVELS[g]))}
                    </span>
                  </span>
                </label>
                <select className={styles.fieldInput} aria-label={tk.levelOf.replace("{game}", tk.gameNames[g])} value={form.games[g].level}
                  disabled={!canEdit || !form.games[g].on} onChange={(e) => changeGame(g, { level: Number(e.target.value) })}>
                  {tk.levelNames[g].map((name, i) => <option key={name} value={i}>{name}</option>)}
                </select>
              </div>
            ))}
            <label className={styles.featureRow} style={{ marginTop: "var(--space-3)" }}>
              <input type="checkbox" className={styles.checkbox} checked={form.autoLevel} disabled={!canEdit}
                onChange={(e) => change({ autoLevel: e.target.checked })} />
              <span>
                <span className={styles.featureLabel}>{tk.autoLevel}</span>
                <span className={styles.fieldHint}>{tk.autoLevelHint}</span>
              </span>
            </label>

            <div className={styles.memberActions}>
              {canEdit && (
                <Button variant="primary" disabled={saving || !form.childName.trim() || !pinOk} onClick={save}>{saving ? tk.saving : tk.save}</Button>
              )}
              {exists && <Button href="/kids">{tk.open}</Button>}
              {exists && canEdit && (
                <Button variant="danger" icon={<RotateCcw size={15} />} disabled={resetting === "busy"} onClick={reset}
                  onBlur={() => setResetting((r) => (r === "confirm" ? null : r))}>
                  {resetting === "confirm" ? tk.confirmReset : tk.reset}
                </Button>
              )}
            </div>
            {exists && canEdit && <p className={styles.fieldHint}>{tk.resetHint}</p>}
          </>
        )}
        {message && <p className={message.error ? styles.saveError : styles.fieldHint}>{message.text}</p>}
        {exists && <p className={styles.fieldHint} style={{ marginTop: "var(--space-4)" }}>{tk.homeIcon}</p>}
        {exists && <p className={styles.fieldHint} style={{ marginTop: "var(--space-3)" }}>{tk.guidedAccess}</p>}
      </div>

      {exists && (
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>{tk.pictures}</h2>
          {pictures.length === 0 && <p className={styles.sectionDesc}>{tk.noPictures}</p>}
          <div className={styles.kidsPictures}>
            {pictures.map((p) => {
              const src = `/api/kids/pictures/${p.id}?v=${encodeURIComponent(p.updatedAt)}`
              return (
                <div key={p.id} className={styles.kidsPicture}>
                  <a href={src} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element -- private file behind a session check */}
                    <img src={src} alt={dateOf(p)} loading="lazy" />
                  </a>
                  {canEdit && (
                    <Button iconOnly size="sm" variant="danger" active={confirming === p.id} icon={<Trash2 size={15} />}
                      aria-label={confirming === p.id ? tk.confirmDelete : tk.deletePicture}
                      title={confirming === p.id ? tk.confirmDelete : tk.deletePicture} onClick={() => removePicture(p.id)} />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </>
  )
}

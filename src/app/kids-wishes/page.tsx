// src/app/kids-wishes/page.tsx
// "Wunschbilder": a parent writes what a colouring picture should show, an AI draws it, the parent
// approves it — only then it appears in the painting game of the kids area.
"use client"

import { useEffect, useState, type FormEvent } from "react"
import { useSession } from "next-auth/react"
import { Check, RefreshCw, Trash2, WandSparkles } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { EmptyState } from "@/components/ui/EmptyState"
import { Page } from "@/components/ui/Page"
import { PageHeader } from "@/components/ui/PageHeader"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import styles from "./kidsWishes.module.css"

type Wish = { id: string; wish: string; approvedAt: string | null; createdAt: string }

export default function KidsWishesPage() {
  const { t } = useTranslation()
  const tk = t.kids
  const tw = tk.wishes
  const { data: session } = useSession()
  const canEdit = session?.user?.role === "ADMIN" || session?.user?.role === "PARENT"
  const [wishes, setWishes] = useState<Wish[] | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [text, setText] = useState("")
  /** The wish being drawn right now */
  const [drawing, setDrawing] = useState<string | null>(null)
  const [error, setError] = useState<{ text: string; detail?: string } | null>(null)
  const [confirming, setConfirming] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/kids/wishes")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d) => setWishes(d.wishes))
      .catch(() => setLoadFailed(true))
  }, [])

  const draw = async (wish: string) => {
    setError(null)
    setDrawing(wish)
    try {
      const res = await fetch("/api/kids/wishes", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ wish }),
      })
      const body = await res.json().catch(() => null)
      if (res.ok && body) {
        setWishes((list) => [body.wish, ...(list ?? [])])
        setText((now) => (now.trim() === wish ? "" : now))
        return
      }
      const known: Record<string, string> = { NOT_CONFIGURED: tw.notConfigured, NO_CREDITS: tw.noCredits, TOO_MANY: tw.tooMany }
      const reason = known[body?.reason]
      setError({ text: reason ?? tw.failed, detail: reason ? undefined : body?.error })
    } catch {
      setError({ text: tw.failed })
    } finally {
      setDrawing(null)
    }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (text.trim() && !drawing) void draw(text.trim())
  }

  const approve = async (id: string, approved: boolean) => {
    setError(null)
    const res = await fetch(`/api/kids/wishes/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ approved }),
    }).catch(() => null)
    if (!res?.ok) return setError({ text: tw.actionFailed })
    const { wish } = await res.json()
    setWishes((list) => list && list.map((w) => (w.id === id ? wish : w)))
  }

  const remove = async (id: string) => {
    if (confirming !== id) return setConfirming(id)
    setConfirming(null)
    setError(null)
    const res = await fetch(`/api/kids/wishes/${id}`, { method: "DELETE" }).catch(() => null)
    if (!res?.ok) return setError({ text: tw.actionFailed })
    setWishes((list) => list && list.filter((w) => w.id !== id))
  }

  const card = (w: Wish) => {
    const deleteLabel = confirming === w.id ? tk.confirmDelete : tk.deletePicture
    const src = `/api/kids/wishes/${w.id}`
    return (
      <li key={w.id} className={styles.card}>
        <a href={src} target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element -- private file behind a session check */}
          <img src={src} alt={w.wish} loading="lazy" />
        </a>
        <p className={styles.wish}>{w.wish}</p>
        {canEdit && (
          <div className={styles.actions}>
            {w.approvedAt
              ? <Button size="sm" variant="ghost" onClick={() => approve(w.id, false)}>{tw.withdraw}</Button>
              : (
                <>
                  <Button size="sm" variant="primary" icon={<Check size={15} />} onClick={() => approve(w.id, true)}>{tw.approve}</Button>
                  <Button size="sm" icon={<RefreshCw size={14} />} disabled={!!drawing} onClick={() => draw(w.wish)}>{tw.again}</Button>
                </>
              )}
            <Button iconOnly size="sm" variant={confirming === w.id ? "danger" : "ghost"} active={confirming === w.id} icon={<Trash2 size={15} />}
              className={styles.delete} aria-label={deleteLabel} title={deleteLabel} onClick={() => remove(w.id)}
              onBlur={() => setConfirming((c) => (c === w.id ? null : c))} />
          </div>
        )}
      </li>
    )
  }

  const open = wishes?.filter((w) => !w.approvedAt) ?? []
  const approved = wishes?.filter((w) => w.approvedAt) ?? []
  return (
    <Page width="wide">
      <div>
        <PageHeader title={tw.title} />
        <p className={styles.intro}>{tw.intro}</p>
      </div>

      {canEdit && (
        <form className={styles.form} onSubmit={submit}>
          <label htmlFor="wish" className={styles.label}>{tw.label}</label>
          <div className={styles.row}>
            <input id="wish" className={styles.input} value={text} maxLength={200} placeholder={tw.placeholder} autoComplete="off"
              aria-describedby="wish-hint" onChange={(e) => setText(e.target.value)} />
            <Button type="submit" variant="primary" icon={<WandSparkles size={15} />} disabled={!text.trim() || !!drawing}>{drawing ? tw.drawing : tw.draw}</Button>
          </div>
          <p id="wish-hint" className={styles.hint}>{tw.privacy}</p>
        </form>
      )}
      {error && (
        <div role="alert" className={styles.error}>
          <p>{error.text}</p>
          {error.detail && <p className={styles.detail}>{error.detail}</p>}
        </div>
      )}

      {(drawing || open.length > 0) && (
        <section>
          <h2 className={styles.title}>{tw.toCheck}</h2>
          <ul className={styles.grid}>
            {drawing && (
              <li className={styles.card} role="status">
                <div className={styles.waiting}><WandSparkles size={28} strokeWidth={1.5} aria-hidden="true" /><span>{tw.wait}</span></div>
                <p className={styles.wish}>{drawing}</p>
              </li>
            )}
            {open.map(card)}
          </ul>
        </section>
      )}
      {approved.length > 0 && (
        <section>
          <h2 className={styles.title}>{tw.approved}</h2>
          <ul className={styles.grid}>{approved.map(card)}</ul>
        </section>
      )}
      {!drawing && (loadFailed || wishes?.length === 0) && (
        <EmptyState icon={<WandSparkles size={22} strokeWidth={1.75} />}>{loadFailed ? tk.loadFailed : tw.none}</EmptyState>
      )}
    </Page>
  )
}

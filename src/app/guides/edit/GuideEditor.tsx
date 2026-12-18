// src/app/guides/edit/GuideEditor.tsx
// Markdown editor for public guides (GUIDE_EDITORS only; the API enforces it).
// Write / preview / side-by-side, Cmd/Ctrl+S saves, warns before leaving with unsaved changes.
"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ExternalLink, Trash2 } from "lucide-react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { Page } from "@/components/ui/Page"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { FilterPill } from "@/components/ui/FilterPill"
import { GuideMarkdown } from "../GuideMarkdown"
import styles from "../guides.module.css"

type Draft = { title: string; slug: string; summary: string; markdown: string; published: boolean }
type View = "write" | "preview" | "split"

const EMPTY: Draft = { title: "", slug: "", summary: "", markdown: "", published: false }

export function GuideEditor({ id }: { id?: string }) {
  const { t } = useTranslation()
  const tg = t.guides
  const router = useRouter()
  const [loaded, setLoaded] = useState(!id)
  const [saved, setSaved] = useState<Draft>(EMPTY)
  const [draft, setDraft] = useState<Draft>(EMPTY)
  const [view, setView] = useState<View>("split")
  const [saving, setSaving] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const [error, setError] = useState("")
  const [forbidden, setForbidden] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    fetch(id ? `/api/guides/${id}` : "/api/guides")
      .then(async (r) => {
        if (r.status === 401 || r.status === 403) return setForbidden(true)
        if (!r.ok) throw new Error()
        if (!id) return
        const { guide } = await r.json()
        const d: Draft = {
          title: guide.title,
          slug: guide.slug,
          summary: guide.summary ?? "",
          markdown: guide.markdown,
          published: guide.published,
        }
        setSaved(d)
        setDraft(d)
      })
      .catch(() => setError(tg.loadFailed))
      .finally(() => setLoaded(true))
  }, [id, tg.loadFailed])

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)

  useEffect(() => {
    if (!dirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [dirty])

  const save = useCallback(async () => {
    if (saving || !draft.title.trim()) return
    setSaving(true)
    setError("")
    try {
      const body = { ...draft, slug: draft.slug.trim() || undefined }
      const r = await fetch(id ? `/api/guides/${id}` : "/api/guides", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(data.error || tg.failed)
      const g = data.guide
      const d: Draft = { title: g.title, slug: g.slug, summary: g.summary ?? "", markdown: g.markdown, published: g.published }
      setSaved(d)
      setDraft(d)
      setJustSaved(true)
      setTimeout(() => setJustSaved(false), 2000)
      if (!id) router.replace(`/guides/edit/${g.id}`)
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : tg.failed)
    } finally {
      setSaving(false)
    }
  }, [draft, id, router, saving, tg.failed])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "s" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        save()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [save])

  async function remove() {
    if (!id) return
    if (!confirmDelete) {
      setConfirmDelete(true)
      setTimeout(() => setConfirmDelete(false), 3000)
      return
    }
    const r = await fetch(`/api/guides/${id}`, { method: "DELETE" })
    if (r.ok) {
      setSaved(draft) // no unsaved-changes warning while leaving
      router.push("/guides")
    } else setError(tg.failed)
  }

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }))
    setJustSaved(false)
  }

  if (!loaded) return null

  if (forbidden) {
    return (
      <Page width="narrow">
        <PageHeader title={tg.editGuide} />
        <p className={styles.lead}>{tg.notAllowed}</p>
        <Link href="/guides" className={styles.back}>← {tg.allGuides}</Link>
      </Page>
    )
  }

  const textarea = (
    <textarea
      className={styles.textarea}
      value={draft.markdown}
      onChange={(e) => set("markdown", e.target.value)}
      spellCheck
      aria-label={tg.markdown}
    />
  )
  const preview = (
    <div className={styles.previewPane}>
      <GuideMarkdown markdown={draft.markdown} />
    </div>
  )

  return (
    <Page width={view === "split" ? "wide" : "narrow"}>
      <Link href="/guides" className={styles.back}>← {tg.allGuides}</Link>
      <PageHeader
        title={id ? tg.editGuide : tg.newGuide}
        actions={
          id && saved.slug ? (
            <Button href={`/guides/${saved.slug}`} size="sm" variant="ghost" icon={<ExternalLink size={14} />}>
              {tg.view}
            </Button>
          ) : undefined
        }
      />

      <div className={styles.form}>
        <label className={styles.field}>
          <span className={styles.label}>{tg.title}</span>
          <input className={styles.input} value={draft.title} maxLength={200} onChange={(e) => set("title", e.target.value)} />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>{tg.slug}</span>
          <span className={styles.slugRow}>
            <span className={styles.slugPrefix}>/guides/</span>
            <input
              className={styles.input}
              value={draft.slug}
              maxLength={80}
              onChange={(e) => set("slug", e.target.value.toLowerCase())}
            />
          </span>
          <span className={styles.hint}>{tg.slugHint}</span>
        </label>

        <label className={styles.field}>
          <span className={styles.label}>{tg.summary}</span>
          <input className={styles.input} value={draft.summary} maxLength={500} onChange={(e) => set("summary", e.target.value)} />
          <span className={styles.hint}>{tg.summaryHint}</span>
        </label>

        <label className={styles.checkRow}>
          <input type="checkbox" checked={draft.published} onChange={(e) => set("published", e.target.checked)} />
          {tg.published}
        </label>

        <div className={styles.field}>
          <span className={styles.label}>{tg.markdown}</span>
          <span className={styles.hint}>{tg.markdownHint}</span>
          <div className={styles.tabs}>
            {(["write", "preview", "split"] as const).map((v) => (
              <FilterPill key={v} active={view === v} onClick={() => setView(v)}>
                {tg[v]}
              </FilterPill>
            ))}
          </div>
        </div>

        {view === "write" && textarea}
        {view === "preview" && preview}
        {view === "split" && (
          <div className={styles.split}>
            {textarea}
            {preview}
          </div>
        )}

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.footer}>
          {id && (
            <Button
              variant="danger"
              active={confirmDelete}
              icon={<Trash2 size={14} />}
              className={styles.deleteBtn}
              onClick={remove}
            >
              {confirmDelete ? tg.confirmDelete : tg.delete}
            </Button>
          )}
          <span className={styles.status}>{justSaved ? tg.saved : dirty ? tg.unsaved : ""}</span>
          <Button variant="primary" onClick={save} disabled={saving || !draft.title.trim() || (!dirty && !!id)}>
            {saving ? tg.saving : tg.save}
          </Button>
        </div>
      </div>
    </Page>
  )
}

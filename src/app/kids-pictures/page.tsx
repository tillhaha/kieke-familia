// src/app/kids-pictures/page.tsx
// Everything the child painted in the kids area, newest first. Parents can delete pictures.
"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Image as ImageIcon, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { EmptyState } from "@/components/ui/EmptyState"
import { Page } from "@/components/ui/Page"
import { PageHeader } from "@/components/ui/PageHeader"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import styles from "./kidsPictures.module.css"

type Picture = { id: string; createdAt: string; updatedAt: string }

export default function KidsPicturesPage() {
  const { t, lang } = useTranslation()
  const tk = t.kids
  const { data: session } = useSession()
  const canDelete = session?.user?.role === "ADMIN" || session?.user?.role === "PARENT"
  const [pictures, setPictures] = useState<Picture[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [confirming, setConfirming] = useState<string | null>(null)

  useEffect(() => {
    fetch("/api/kids/pictures")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d) => setPictures(d.pictures))
      .catch(() => setFailed(true))
  }, [])

  const remove = async (id: string) => {
    if (confirming !== id) return setConfirming(id)
    setConfirming(null)
    const res = await fetch(`/api/kids/pictures/${id}`, { method: "DELETE" }).catch(() => null)
    if (res?.ok) setPictures((list) => list && list.filter((p) => p.id !== id))
  }

  return (
    <Page width="wide">
      <PageHeader title={tk.pictures} />
      {(failed || pictures?.length === 0) && (
        <EmptyState icon={<ImageIcon size={22} strokeWidth={1.75} />}>{failed ? tk.loadFailed : tk.noPictures}</EmptyState>
      )}
      {pictures && pictures.length > 0 && (
        <ul className={styles.grid}>
          {pictures.map((p) => {
            const src = `/api/kids/pictures/${p.id}?v=${encodeURIComponent(p.updatedAt)}`
            const date = new Date(p.createdAt).toLocaleDateString(lang, { dateStyle: "medium" })
            const deleteLabel = confirming === p.id ? tk.confirmDelete : tk.deletePicture
            return (
              <li key={p.id} className={styles.picture}>
                <a href={src} target="_blank" rel="noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element -- private file behind a session check */}
                  <img src={src} alt={tk.picture.replace("{date}", date)} loading="lazy" />
                </a>
                <div className={styles.caption}>
                  <span>{date}</span>
                  {canDelete && (
                    <Button iconOnly size="sm" variant={confirming === p.id ? "danger" : "ghost"} active={confirming === p.id} icon={<Trash2 size={15} />}
                      aria-label={deleteLabel} title={deleteLabel} onClick={() => remove(p.id)}
                      onBlur={() => setConfirming((c) => (c === p.id ? null : c))} />
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Page>
  )
}

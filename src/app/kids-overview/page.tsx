// src/app/kids-overview/page.tsx
// The parents' side of the kids area: stars, today's play time, newest pictures. The games
// themselves are on /kids, which locks the device — so that only happens with the start button.
"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Play, Rabbit, Settings, Star } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { EmptyState } from "@/components/ui/EmptyState"
import { Page } from "@/components/ui/Page"
import { PageHeader } from "@/components/ui/PageHeader"
import { KIDS_GAMES, KIDS_LEVELS, type KidsState } from "@/lib/kidsTypes"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import styles from "./kidsOverview.module.css"

type Picture = { id: string; createdAt: string; updatedAt: string }

const SETTINGS = "/settings?section=kids"
const NEWEST = 3

export default function KidsOverviewPage() {
  const { t, lang } = useTranslation()
  const tk = t.kids
  const to = tk.overview
  /** null = not set up, undefined = not loaded yet */
  const [kids, setKids] = useState<KidsState | null | undefined>(undefined)
  const [pictures, setPictures] = useState<Picture[]>([])
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const load = async <T,>(url: string): Promise<T> => {
      const res = await fetch(url)
      if (!res.ok) throw new Error()
      return res.json()
    }
    load<{ kids: KidsState | null }>("/api/kids").then((d) => setKids(d.kids)).catch(() => setFailed(true))
    load<{ pictures: Picture[] }>("/api/kids/pictures").then((d) => setPictures(d.pictures)).catch(() => {})
  }, [])

  if (failed) return <Page width="wide"><EmptyState icon={<Rabbit size={22} strokeWidth={1.75} />}>{tk.loadFailed}</EmptyState></Page>
  if (kids === undefined) return <Page width="wide"><PageHeader title={tk.section} /></Page>
  if (!kids) {
    return (
      <Page width="wide">
        <PageHeader title={tk.section} />
        <EmptyState icon={<Rabbit size={22} strokeWidth={1.75} />} action={<Button variant="primary" size="sm" href={SETTINGS}>{to.setUp}</Button>}>
          {to.notSetUp}
        </EmptyState>
      </Page>
    )
  }

  const { secondsTotal, secondsLeft } = kids
  const played = secondsTotal === null || secondsLeft === null
    ? null
    : to.played.replace("{n}", String(Math.round((secondsTotal - secondsLeft) / 60))).replace("{max}", String(secondsTotal / 60))

  return (
    <Page width="wide">
      <div>
        <PageHeader
          title={kids.childName}
          actions={
            <>
              <Button href={SETTINGS} icon={<Settings size={15} />}>{to.edit}</Button>
              <Button variant="primary" href="/kids" icon={<Play size={15} />}>{to.start.replace("{name}", kids.childName)}</Button>
            </>
          }
        />
        <p className={styles.hint}>{to.startHint}</p>
      </div>

      <div className={styles.columns}>
        <section className={styles.card}>
          <h2 className={styles.title}>{to.stars}</h2>
          <ul className={styles.games}>
            {KIDS_GAMES.filter((g) => kids.games[g].on).map((g) => (
              <li key={g} className={styles.game}>
                <span>{tk.gameNames[g]}</span>
                <span className={styles.stars} role="img"
                  aria-label={tk.stars.replace("{n}", String(kids.games[g].stars.length)).replace("{max}", String(KIDS_LEVELS[g]))}>
                  {Array.from({ length: KIDS_LEVELS[g] }, (_, level) => (
                    <Star key={level} size={14} className={kids.games[g].stars.includes(level) ? styles.earned : styles.open} />
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className={styles.side}>
          <section className={styles.card}>
            <h2 className={styles.title}>{to.today}</h2>
            {played ? <p className={styles.played}>{played}</p> : <p className={styles.quiet}>{to.noLimit}</p>}
          </section>

          <section className={styles.card}>
            <div className={styles.titleRow}>
              <h2 className={styles.title}>{tk.pictures}</h2>
              {pictures.length > 0 && <Link href="/kids-pictures" className={styles.more}>{to.allPictures}</Link>}
            </div>
            {pictures.length === 0 && <p className={styles.quiet}>{tk.noPictures}</p>}
            <div className={styles.pictures}>
              {pictures.slice(0, NEWEST).map((p) => {
                const src = `/api/kids/pictures/${p.id}?v=${encodeURIComponent(p.updatedAt)}`
                return (
                  <a key={p.id} href={src} target="_blank" rel="noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element -- private file behind a session check */}
                    <img src={src} alt={tk.picture.replace("{date}", new Date(p.createdAt).toLocaleDateString(lang, { dateStyle: "medium" }))} />
                  </a>
                )
              })}
            </div>
          </section>
        </div>
      </div>
    </Page>
  )
}

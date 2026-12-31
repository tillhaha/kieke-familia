// src/app/week/page.tsx
// Week planner: starts at the current week, scrolling down loads the coming weeks. Earlier weeks
// are behind the button at the top; once opened, scrolling up loads more of them.
"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react"
import Link from "next/link"
import { ArrowDown, ArrowUp, Calendar, ChevronUp, RotateCw } from "lucide-react"
import { WeekBlock, DayWeather, FamilyMember } from "./WeekBlock"
import { KeepPosition } from "./KeepPosition"
import { usePlannerWeeks } from "./usePlannerWeeks"
import { todayDateStr } from "./weekTypes"
import { ISO_DATE, addDays } from "@/lib/localDate"
import { sundayOf } from "@/lib/weeks"
import { useFamilyFeatures } from "@/components/FamilyFeatures"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import styles from "./week.module.css"
import { Page } from "@/components/ui/Page"
import { Button } from "@/components/ui/Button"
import { PageHeader } from "@/components/ui/PageHeader"

/** Weeks loaded at a time */
const STEP = 4
/** The list ends a year ahead (a week linked to directly may be later) */
const WEEKS_AHEAD = 52

type Direction = "earlier" | "later"

/** The week of a link like /week#week-2027-01-03, if it is within two years of today */
function linkedWeek(current: string): string | null {
  const date = window.location.hash.replace("#week-", "")
  if (!ISO_DATE.test(date) || isNaN(Date.parse(date))) return null
  const week = sundayOf(date)
  return week >= addDays(current, -100 * 7) && week <= addDays(current, 100 * 7) ? week : null
}

export default function WeekPage() {
  const { status } = useSession()
  const router = useRouter()
  const { t } = useTranslation()
  const { features } = useFamilyFeatures()
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([])
  const [weather, setWeather] = useState<Record<string, DayWeather> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [failed, setFailed] = useState<Direction | "start" | null>(null)
  const [currentWeek] = useState(() => sundayOf(todayDateStr()))
  const [earlierOpen, setEarlierOpen] = useState(false)

  /** Week to scroll to as soon as it is there; otherwise KeepPosition keeps the view still */
  const jumpTo = useRef<string | null>(null)
  useLayoutEffect(() => {
    const target = jumpTo.current && document.getElementById(`week-${jumpTo.current}`)
    if (!target) return
    target.scrollIntoView()
    jumpTo.current = null
  })

  const { weeks, firstDate, calendarEvents, custodyEntries, workLocations, load, updateDay, updateWorkLocation } = usePlannerWeeks()

  const start = useCallback(() => {
    const linked = linkedWeek(currentWeek)
    const from = linked && linked < currentWeek ? linked : currentWeek
    const last = linked && linked > currentWeek ? linked : currentWeek
    jumpTo.current = linked
    return load(from, Math.round((Date.parse(last) - Date.parse(from)) / 86_400_000 / 7) + STEP).then(
      () => setFailed(null),
      () => setFailed("start"),
    )
  }, [currentWeek, load])

  useEffect(() => {
    if (status !== "authenticated") return
    void start()
    fetch("/api/family/members")
      .then((r) => r.ok ? r.json() : { members: [] })
      .then((d) => setFamilyMembers(d.members ?? []))
      .catch(() => {})
    fetch("/api/weather")
      .then((r) => r.ok ? r.json() : null)
      .then((d) => setWeather(d?.weather ?? null))
      .catch(() => {})
  }, [status, start])

  const first = weeks[0]?.startDate
  const last = weeks.at(-1)?.startDate
  const hasEarlier = !!first && !!firstDate && sundayOf(firstDate) < first
  const hasLater = !!last && last < addDays(currentWeek, WEEKS_AHEAD * 7)

  const loadMore = useCallback((direction: Direction) => {
    if (!first || !last) return
    setFailed(null)
    load(direction === "later" ? addDays(last, 7) : addDays(first, -7 * STEP), STEP).catch(() => {
      jumpTo.current = null
      setFailed(direction)
    })
  }, [first, last, load])

  const openEarlier = () => {
    if (!first) return
    setEarlierOpen(true)
    jumpTo.current = addDays(first, -7) // show that something was added above
    loadMore("earlier")
  }

  // Where the current week is while it is off screen (for the button back to it)
  const [currentIs, setCurrentIs] = useState<"above" | "below" | null>(null)
  const loaded = !!first
  useEffect(() => {
    const el = loaded && document.getElementById(`week-${currentWeek}`)
    if (!el) return
    const observer = new IntersectionObserver((entries) => {
      const e = entries[entries.length - 1]
      setCurrentIs(e.isIntersecting ? null : e.boundingClientRect.top < 0 ? "above" : "below")
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [loaded, currentWeek])

  // At once, not smoothly: weeks loading on the way would stop the movement
  const backToCurrent = () => {
    if (first === currentWeek) document.body.scrollTop = 0
    else document.getElementById(`week-${currentWeek}`)?.scrollIntoView()
  }

  const handleGenerateShopping = async (weekStartDate: string) => {
    const res = await fetch("/api/shopping/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weekStartDate }),
    })
    if (res.ok) {
      router.push("/shopping")
    } else {
      // Show why (step + real error) so problems can be told apart, e.g. AI vs. database
      const data = await res.json().catch(() => null)
      const reason = data?.detail ? ` (${data.stage}): ${data.detail}` : ` (HTTP ${res.status})`
      setError(`Failed to generate shopping list${reason}`)
    }
  }

  const retry = (direction: Direction | "start") => (
    <div className={styles.moreWeeks} role="alert">
      <span>{t.week.loadFailed}</span>
      <Button size="sm" icon={<RotateCw size={14} />} onClick={() => (direction === "start" ? void start() : loadMore(direction))}>{t.week.retry}</Button>
    </div>
  )

  if (status === "loading" || (!first && !failed)) return null

  return (
    <Page width="wide">
      <PageHeader
        title={t.week.title}
        actions={
          <Link href="/calendar" className={styles.calendarLink}>
            <Calendar size={15} strokeWidth={2} />
            {features?.calendarTitle || t.week.calendarLink}
          </Link>
        }
      />

      {error && <p className={styles.pageError}>{error}</p>}
      {failed === "start" && retry("start")}

      <KeepPosition className={styles.weeksList}>
        {failed === "earlier" ? retry("earlier")
          : hasEarlier && !earlierOpen ? (
            <Button size="sm" className={styles.earlierBtn} icon={<ChevronUp size={14} strokeWidth={2.5} />} onClick={openEarlier}>
              {t.week.earlierWeeks}
            </Button>
          )
          : hasEarlier && <LoadZone key={`e${first}`} edge="top" onReached={() => loadMore("earlier")} />}

        {weeks.map((week, i) => {
          const nextWeek = weeks[i + 1]
          const end = nextWeek?.endDate ?? week.endDate
          return (
            <WeekBlock
              key={week.startDate}
              id={`week-${week.startDate}`}
              week={week}
              nextWeek={nextWeek}
              onDayUpdate={updateDay}
              weather={weather ?? undefined}
              onGenerateShopping={handleGenerateShopping}
              calendarEvents={calendarEvents.filter(
                (e) => e.date <= end && e.endDate > week.startDate
              )}
              custodyEntries={features?.custody ? custodyEntries.filter(
                (c) => c.date >= week.startDate && c.date <= end
              ) : undefined}
              workLocations={workLocations.filter(
                (w) => w.date >= week.startDate && w.date <= end
              )}
              familyMembers={familyMembers}
              onWorkLocationUpdate={updateWorkLocation}
            />
          )
        })}

        {failed === "later" ? retry("later")
          : hasLater && <LoadZone key={`l${last}`} edge="bottom" onReached={() => loadMore("later")} />}
      </KeepPosition>

      {currentIs && (
        <button type="button" className={styles.backToCurrent} onClick={backToCurrent}>
          {currentIs === "above" ? <ArrowUp size={15} strokeWidth={2.25} /> : <ArrowDown size={15} strokeWidth={2.25} />}
          {t.week.thisWeek}
        </button>
      )}
    </Page>
  )
}

/** Invisible strip at one end of the list; loads the next weeks before the end comes into view.
    Its key changes with every load, so it reports again if it is still in view. */
function LoadZone({ edge, onReached }: { edge: "top" | "bottom"; onReached: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const reached = useRef(onReached)
  useEffect(() => { reached.current = onReached })
  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      observer.disconnect()
      reached.current()
    })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return <div ref={ref} aria-hidden className={`${styles.loadZone} ${edge === "top" ? styles.loadZoneTop : styles.loadZoneBottom}`} />
}

// src/app/week/page.tsx
"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import Link from "next/link"
import { Plus, CalendarDays, Calendar } from "lucide-react"
import { WeekBlock, WeekData, DayWeather, CalendarEvent, CustodyEntry, WorkLocationEntry, WorkLocationValue, FamilyMember } from "./WeekBlock"
import { toWeekEvents } from "./calendarEvents"
import { useFamilyFeatures } from "@/components/FamilyFeatures"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import styles from "./week.module.css"
import { EmptyState } from "@/components/ui/EmptyState"
import { Page } from "@/components/ui/Page"
import { Button } from "@/components/ui/Button"
import { PageHeader } from "@/components/ui/PageHeader"

export default function WeekPage() {
  const { status } = useSession()
  const router = useRouter()
  const { t } = useTranslation()
  const { features } = useFamilyFeatures()
  const [weeks, setWeeks] = useState<WeekData[]>([])
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([])
  const [custodyEntries, setCustodyEntries] = useState<CustodyEntry[]>([])
  const [workLocations, setWorkLocations] = useState<WorkLocationEntry[]>([])
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([])
  const [weather, setWeather] = useState<Record<string, DayWeather> | null>(null)
  const [loading, setLoading] = useState(true)
  const [planning, setPlanning] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status !== "authenticated") return
    fetch("/api/family/members")
      .then((r) => r.ok ? r.json() : { members: [] })
      .then((d) => setFamilyMembers(d.members ?? []))
      .catch(() => {})
    fetch("/api/weather")
      .then((r) => r.ok ? r.json() : null)
      .then((d) => setWeather(d?.weather ?? null))
      .catch(() => {})
    fetch("/api/weeks")
      .then((r) => {
        if (!r.ok) throw new Error()
        return r.json()
      })
      .then((data) => {
        const loaded: WeekData[] = data.weeks ?? []
        setWeeks(loaded)
        if (loaded.length === 0) return
        const timeMin = `${loaded[loaded.length - 1].startDate}T00:00:00Z`
        const timeMax = `${loaded[0].endDate}T23:59:59Z`
        fetch(`/api/calendar/events?timeMin=${timeMin}&timeMax=${timeMax}`)
          .then((r) => r.json())
          .then((d) => {
            setCustodyEntries(d.custodyEntries ?? [])
            setWorkLocations(d.workLocations ?? [])
            setCalendarEvents(toWeekEvents(d))
          })
          .catch(() => {})
      })
      .catch(() => setError("Failed to load weeks."))
      .finally(() => setLoading(false))
  }, [status])

  useEffect(() => {
    if (loading) return
    const hash = window.location.hash
    if (!hash) return
    const el = document.getElementById(hash.slice(1))
    if (el) el.scrollIntoView({ behavior: "smooth" })
  }, [loading])

  const handlePlanNextWeek = async () => {
    setPlanning(true)
    setError(null)
    try {
      const res = await fetch("/api/weeks", { method: "POST" })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? "Failed to create week.")
        return
      }
      setWeeks((prev) => [data.week, ...prev])
    } catch {
      setError("Failed to create week.")
    } finally {
      setPlanning(false)
    }
  }

  // By date, not by week: a day can also be edited from the previous week's mobile Days view
  const handleDayUpdate = (date: string, field: string, value: string | null) => {
    setWeeks((prev) =>
      prev.map((w) =>
        w.startDate <= date && date <= w.endDate
          ? {
              ...w,
              days: w.days.map((d) =>
                d.date === date ? { ...d, [field]: value } : d
              ),
            }
          : w
      )
    )
  }

  const handleWorkLocationUpdate = (date: string, userId: string, location: WorkLocationValue | null) => {
    setWorkLocations((prev) => {
      const filtered = prev.filter((w) => !(w.date === date && w.userId === userId))
      return location ? [...filtered, { date, userId, location }] : filtered
    })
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

  if (status === "loading" || loading) return null

  return (
    <Page width="wide">
      <PageHeader
        title={t.week.title}
        addon={
          <Button variant="primary" size="sm" icon={<Plus size={14} strokeWidth={2.5} />} onClick={handlePlanNextWeek} disabled={planning}>
            {planning ? t.week.planning : t.week.planNextWeek}
          </Button>
        }
        actions={
          <Link href="/calendar" className={styles.calendarLink}>
            <Calendar size={15} strokeWidth={2} />
            {features?.calendarTitle || t.week.calendarLink}
          </Link>
        }
      />

      {error && <p className={styles.pageError}>{error}</p>}

      {weeks.length === 0 ? (
        <EmptyState icon={<CalendarDays size={22} strokeWidth={1.75} />}>{t.week.noWeeksYet}</EmptyState>
      ) : (
        <div className={styles.weeksList}>
          {weeks.map((week, i) => {
            // Weeks are newest first, so the following week is the one before in the list
            const nextWeek = weeks[i - 1]?.startDate > week.endDate ? weeks[i - 1] : undefined
            const end = nextWeek?.endDate ?? week.endDate
            return (
            <WeekBlock
              key={week.startDate}
              id={`week-${week.startDate}`}
              week={week}
              nextWeek={nextWeek}
              onDayUpdate={handleDayUpdate}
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
              onWorkLocationUpdate={handleWorkLocationUpdate}
            />
            )
          })}
        </div>
      )}
    </Page>
  )
}

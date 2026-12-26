// src/app/page.tsx
"use client"

import { useSession, signIn } from "next-auth/react"
import { useState, useEffect, useCallback, useRef } from "react"
import { LogIn, ChevronLeft, ChevronRight, CalendarDays } from "lucide-react"
import { WeekBlock, WeekData, DayWeather, CustodyEntry, CalendarEvent, WorkLocationEntry, WorkLocationValue } from "./week/WeekBlock"
import { toWeekEvents } from "./week/calendarEvents"
import { TaskModal, TaskData } from "./tasks/TaskModal"
import { QuickThought } from "@/components/QuickThought"
import { useFamilyFeatures } from "@/components/FamilyFeatures"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import styles from "./page.module.css"
import { EmptyState } from "@/components/ui/EmptyState"
import { Page } from "@/components/ui/Page"
import { Button } from "@/components/ui/Button"

type FamilyTask = TaskData

function todayUTCString(): string {
  const d = new Date()
  d.setUTCHours(0, 0, 0, 0)
  return d.toISOString().split("T")[0]
}

function findCurrentWeek(weeks: WeekData[]): WeekData | null {
  const today = todayUTCString()
  // First: find a week that contains today
  const exact = weeks.find((w) => w.startDate <= today && w.endDate >= today)
  if (exact) return exact
  // Fallback: nearest upcoming week
  const upcoming = weeks
    .filter((w) => w.startDate > today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
  return upcoming[0] ?? null
}

function formatDate(dateStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number)
  return new Date(year, month - 1, day).toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

export default function Home() {
  const { data: session, status } = useSession()
  const { t } = useTranslation()
  const { features } = useFamilyFeatures()

  const [allWeeks, setAllWeeks] = useState<WeekData[]>([])
  const [weekIndex, setWeekIndex] = useState<number>(0)
  const [weather, setWeather] = useState<Record<string, DayWeather> | null>(null)
  const [custodyEntries, setCustodyEntries] = useState<CustodyEntry[]>([])
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([])
  const [workLocations, setWorkLocations] = useState<WorkLocationEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [tasks, setTasks] = useState<FamilyTask[]>([])
  const [members, setMembers] = useState<{ id: string; name: string | null }[]>([])
  const [openTask, setOpenTask] = useState<FamilyTask | null>(null)

  const week = allWeeks[weekIndex] ?? null
  // Weeks are newest first; the following week continues the mobile Days view
  const nextWeek = week && allWeeks[weekIndex - 1]?.startDate > week.endDate ? allWeeks[weekIndex - 1] : undefined

  useEffect(() => {
    if (status !== "authenticated") return

    Promise.all([
      fetch("/api/weeks").then((r) => r.json()),
      fetch("/api/weather").then((r) => r.json()),
      fetch("/api/tasks").then((r) => r.ok ? r.json() : { tasks: [] }).catch(() => ({ tasks: [] })),
      fetch("/api/family/members").then((r) => r.ok ? r.json() : { members: [] }).catch(() => ({ members: [] })),
    ])
      .then(([weeksData, weatherData, taskData, memberData]) => {
        const weeks: WeekData[] = weeksData.weeks ?? []
        const currentWeek = findCurrentWeek(weeks)
        const idx = currentWeek ? weeks.indexOf(currentWeek) : 0
        setAllWeeks(weeks)
        setWeekIndex(idx >= 0 ? idx : 0)
        setWeather(weatherData.weather ?? null)
        setTasks(
          (taskData.tasks ?? []).map((t: TaskData) => ({
            ...t,
            dueDate: t.dueDate.slice(0, 10),
          }))
        )
        setMembers(memberData.members ?? [])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [status])

  const calendarFetchRef = useRef<string | null>(null)
  useEffect(() => {
    if (!week) return
    const end = nextWeek?.endDate ?? week.endDate
    const key = `${week.startDate}:${end}`
    if (calendarFetchRef.current === key) return
    calendarFetchRef.current = key
    const timeMin = `${week.startDate}T00:00:00Z`
    const timeMax = `${end}T23:59:59Z`
    fetch(`/api/calendar/events?timeMin=${timeMin}&timeMax=${timeMax}`)
      .then((r) => r.json())
      .then((d) => {
        setCustodyEntries(d.custodyEntries ?? [])
        setWorkLocations(d.workLocations ?? [])
        setCalendarEvents(toWeekEvents(d))
      })
      .catch(() => {})
  }, [week, nextWeek])

  const handleWorkLocationUpdate = useCallback((date: string, userId: string, location: WorkLocationValue | null) => {
    setWorkLocations((prev) => {
      const filtered = prev.filter((w) => !(w.date === date && w.userId === userId))
      return location ? [...filtered, { date, userId, location }] : filtered
    })
  }, [])

  const handleToggleDone = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id))
    fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: true }),
    }).catch(() => {})
  }, [])

  const handleTaskSave = useCallback(async (data: { name: string; description: string; dueDate: string; assigneeIds: string[] }) => {
    if (!openTask) return
    const r = await fetch(`/api/tasks/${openTask.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (!r.ok) {
      const err = await r.json()
      throw new Error(err.error ?? "Failed to update")
    }
    const { task } = await r.json()
    setTasks((prev) => prev.map((t) => t.id === task.id ? { ...task, dueDate: task.dueDate.slice(0, 10) } : t))
    setOpenTask(null)
  }, [openTask])

  const handleTaskDelete = useCallback(async () => {
    if (!openTask) return
    const r = await fetch(`/api/tasks/${openTask.id}`, { method: "DELETE" })
    if (!r.ok) throw new Error("Failed to delete")
    setTasks((prev) => prev.filter((t) => t.id !== openTask.id))
    setOpenTask(null)
  }, [openTask])

  const handleDayUpdate = useCallback(
    (date: string, field: string, value: string | null) => {
      setAllWeeks((prev) =>
        prev.map((w) =>
          w.startDate <= date && date <= w.endDate
            ? { ...w, days: w.days.map((d) => (d.date === date ? { ...d, [field]: value } : d)) }
            : w
        )
      )
    },
    []
  )

  if (status === "loading") return null

  if (!session) {
    return (
      <div className={styles.signInPage}>
        <div className={styles.signInCard}>
          <h1 className={styles.signInTitle}>{t.home.welcomeTitle}</h1>
          <p className={styles.signInSubtitle}>{t.home.welcomeSubtitle}</p>

          <Button variant="primary" fullWidth onClick={() => signIn("google", { callbackUrl: afterSignIn() })}>
            <LogIn size={16} />
            {t.home.signInWithGoogle}
          </Button>

          <div className={styles.divider}>
            <span className={styles.dividerText}>{t.home.or}</span>
          </div>

          <CredentialsForm />
        </div>
      </div>
    )
  }

  if (loading) return null

  const firstName = session.user?.name?.split(" ")[0] ?? "there"
  const hour = new Date().getHours()
  const greeting =
    hour < 12 ? t.home.goodMorning : hour < 17 ? t.home.goodAfternoon : t.home.goodEvening

  return (
    <Page width="wide">
      <div className={styles.hero}>
        <h1 className={styles.greeting}>
          {greeting}, {firstName}
        </h1>
      </div>

      <TasksWidget tasks={tasks} onToggleDone={handleToggleDone} onOpenTask={setOpenTask} />

      {openTask && (
        <TaskModal
          task={openTask}
          members={members}
          onSave={handleTaskSave}
          onDelete={handleTaskDelete}
          onClose={() => setOpenTask(null)}
        />
      )}

      {allWeeks.length > 0 && (
        <div className={styles.weekNav}>
          <Button variant="secondary" size="sm"
            onClick={() => setWeekIndex((i) => i + 1)}
            disabled={weekIndex === allWeeks.length - 1}
          >
            <ChevronLeft size={15} strokeWidth={2} />
            {t.home.previous}
          </Button>
          <Button variant="secondary" size="sm"
            onClick={() => setWeekIndex((i) => i - 1)}
            disabled={weekIndex === 0}
          >
            {t.home.next}
            <ChevronRight size={15} strokeWidth={2} />
          </Button>
        </div>
      )}
      {week ? (
        <WeekBlock
          key={week.startDate}
          week={week}
          nextWeek={nextWeek}
          onDayUpdate={handleDayUpdate}
          weather={weather ?? undefined}
          custodyEntries={features?.custody ? custodyEntries : undefined}
          calendarEvents={calendarEvents}
          workLocations={workLocations}
          familyMembers={members}
          onWorkLocationUpdate={handleWorkLocationUpdate}
          readOnly
          editHref={`/week#week-${week.startDate}`}
        />
      ) : (
        <EmptyState
          icon={<CalendarDays size={22} strokeWidth={1.75} />}
          action={<Button variant="secondary" size="sm" href="/week">{t.home.goToWeekPlanning}</Button>}
        >
          {t.home.noWeekYet}
        </EmptyState>
      )}

      <QuickThought />
    </Page>
  )
}

function TasksWidget({ tasks, onToggleDone, onOpenTask }: { tasks: FamilyTask[]; onToggleDone: (id: string) => void; onOpenTask: (task: FamilyTask) => void }) {
  const { t } = useTranslation()
  const today = new Date().toISOString().slice(0, 10)
  const d = new Date()
  d.setUTCHours(0, 0, 0, 0)
  const daysUntilSaturday = (6 - d.getUTCDay() + 7) % 7
  d.setUTCDate(d.getUTCDate() + daysUntilSaturday)
  const endOfWeek = d.toISOString().slice(0, 10)

  const visible = tasks.filter(
    (t) => !t.done && (t.dueDate < today || (t.dueDate >= today && t.dueDate <= endOfWeek))
  )
  if (visible.length === 0) return null

  return (
    <div className={styles.tasksWidget}>
      <div className={styles.tasksWidgetTitle}>{t.home.tasksThisWeek}</div>
      <div className={styles.tasksWidgetList}>
        {visible.map((t) => {
          const isOverdue = t.dueDate < today
          const names = t.assignees.map((a) => a.user.name ?? "?").join(", ")
          return (
            <div key={t.id} className={styles.tasksWidgetRow}>
              <input
                type="checkbox"
                className={styles.tasksWidgetCheckbox}
                checked={false}
                onChange={() => onToggleDone(t.id)}
              />
              <div className={styles.tasksWidgetContent}>
                <button className={styles.tasksWidgetName} onClick={() => onOpenTask(t)}>{t.name}</button>
                <span className={`${styles.tasksWidgetMeta}${isOverdue ? ` ${styles.overdue}` : ""}`}>
                  {formatDate(t.dueDate)}{names ? ` · ${names}` : ""}
                </span>
              </div>
            </div>
          )
        })}
      </div>
      <a href="/tasks" className={styles.tasksWidgetLink}>{t.home.allTasks}</a>
    </div>
  )
}

/** The page someone wanted before signing in (set by src/proxy.ts); own pages only */
function afterSignIn() {
  const wanted = new URLSearchParams(window.location.search).get("callbackUrl") ?? ""
  return /^\/(?![/\\])/.test(wanted) ? wanted : "/"
}

function CredentialsForm() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const { t } = useTranslation()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    const result = await signIn("credentials", {
      username,
      password,
      callbackUrl: afterSignIn(),
      redirect: false,
    })
    setLoading(false)
    if (result?.error) {
      setError(t.home.invalidCredentials)
    } else if (result?.url) {
      window.location.href = result.url
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.credentialsForm}>
      <div className={styles.credentialField}>
        <input
          type="text"
          placeholder={t.home.username}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className={styles.credentialInput}
          autoComplete="username"
          required
        />
      </div>
      <div className={styles.credentialField}>
        <input
          type="password"
          placeholder={t.home.password}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={styles.credentialInput}
          autoComplete="current-password"
          required
        />
      </div>
      {error && <p className={styles.credentialError}>{error}</p>}
      <Button variant="primary" fullWidth type="submit" disabled={loading}>
        {loading ? t.home.signingIn : t.home.signIn}
      </Button>
    </form>
  )
}

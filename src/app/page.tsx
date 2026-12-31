// src/app/page.tsx
"use client"

import { useSession, signIn } from "next-auth/react"
import { useState, useEffect, useCallback } from "react"
import { LogIn, ChevronLeft, ChevronRight } from "lucide-react"
import { WeekBlock, DayWeather } from "./week/WeekBlock"
import { usePlannerWeeks } from "./week/usePlannerWeeks"
import { todayDateStr } from "./week/weekTypes"
import { addDays } from "@/lib/localDate"
import { sundayOf } from "@/lib/weeks"
import { TaskModal, TaskData } from "./tasks/TaskModal"
import { QuickThought } from "@/components/QuickThought"
import { useFamilyFeatures } from "@/components/FamilyFeatures"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import styles from "./page.module.css"
import { Page } from "@/components/ui/Page"
import { Button } from "@/components/ui/Button"

type FamilyTask = TaskData

function formatDate(dateStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number)
  return new Date(year, month - 1, day).toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

export default function Home() {
  const { data: session, status } = useSession()
  const { t } = useTranslation()
  const { features } = useFamilyFeatures()

  const { weeks, firstDate, calendarEvents, custodyEntries, workLocations, load, updateDay, updateWorkLocation } = usePlannerWeeks()
  const [currentWeek] = useState(() => sundayOf(todayDateStr()))
  const [weekStart, setWeekStart] = useState(currentWeek)
  const [weather, setWeather] = useState<Record<string, DayWeather> | null>(null)
  const [loading, setLoading] = useState(true)
  const [tasks, setTasks] = useState<FamilyTask[]>([])
  const [members, setMembers] = useState<{ id: string; name: string | null }[]>([])
  const [openTask, setOpenTask] = useState<FamilyTask | null>(null)

  const week = weeks.find((w) => w.startDate === weekStart)
  // The following week continues the mobile Days view
  const nextWeek = weeks.find((w) => w.startDate === addDays(weekStart, 7))
  const hasPrevious = weekStart > currentWeek || (!!firstDate && sundayOf(firstDate) < weekStart)

  useEffect(() => {
    if (status !== "authenticated") return

    Promise.all([
      fetch("/api/weather").then((r) => r.json()),
      fetch("/api/tasks").then((r) => r.ok ? r.json() : { tasks: [] }).catch(() => ({ tasks: [] })),
      fetch("/api/family/members").then((r) => r.ok ? r.json() : { members: [] }).catch(() => ({ members: [] })),
    ])
      .then(([weatherData, taskData, memberData]) => {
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

  // The week shown and the one after it; both stay loaded when paging back and forth
  useEffect(() => {
    if (status === "authenticated") load(weekStart, 2).catch(() => {})
  }, [status, weekStart, load])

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

      {weeks.length > 0 && (
        <div className={styles.weekNav}>
          <Button variant="secondary" size="sm"
            onClick={() => setWeekStart(addDays(weekStart, -7))}
            disabled={!hasPrevious}
          >
            <ChevronLeft size={15} strokeWidth={2} />
            {t.home.previous}
          </Button>
          <Button variant="secondary" size="sm"
            onClick={() => setWeekStart(addDays(weekStart, 7))}
          >
            {t.home.next}
            <ChevronRight size={15} strokeWidth={2} />
          </Button>
        </div>
      )}
      {week && (
        <WeekBlock
          key={week.startDate}
          week={week}
          nextWeek={nextWeek}
          onDayUpdate={updateDay}
          weather={weather ?? undefined}
          custodyEntries={features?.custody ? custodyEntries : undefined}
          calendarEvents={calendarEvents}
          workLocations={workLocations}
          familyMembers={members}
          onWorkLocationUpdate={updateWorkLocation}
          readOnly
          editHref={`/week#week-${week.startDate}`}
        />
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

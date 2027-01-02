// src/app/shopping/PlanPanel.tsx
// The meals of the coming days next to the shopping list (read-only), from today to the end of
// next week. The last loaded plan is kept on the device, because shops often have no signal.
"use client"

import { useEffect, useState } from "react"
import { Calendar } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkBreaks from "remark-breaks"
import { Button } from "@/components/ui/Button"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { loadPlan, savePlan } from "@/lib/shoppingOffline"
import { sundayOf, type PlannerDay, type PlannerWeek } from "@/lib/weeks"
import { FIELD_ICON, MealLink } from "@/app/week/WeekParts"
import { linkifyText, rowLabel, todayDateStr } from "@/app/week/weekTypes"
import styles from "./shopping.module.css"

const MEALS = [
  { field: "lunch", note: "lunchNote", mealId: "lunchMealId" },
  { field: "dinner", note: "dinnerNote", mealId: "dinnerMealId" },
] as const

function Text({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkBreaks]}
      components={{ a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> }}
    >
      {linkifyText(children)}
    </ReactMarkdown>
  )
}

export function PlanPanel({ userId }: { userId: string }) {
  const { t, lang } = useTranslation()
  const [weeks, setWeeks] = useState<PlannerWeek[] | null>(() => loadPlan(userId))
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/weeks?from=${todayDateStr()}&count=2`)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const data: { weeks: PlannerWeek[] } = await res.json()
        setWeeks(data.weeks)
        savePlan(userId, data.weeks)
        setFailed(false)
      } catch {
        setFailed(true) // the plan from before stays
      }
    }
    void load()
    const onVisible = () => { if (document.visibilityState === "visible") void load() }
    document.addEventListener("visibilitychange", onVisible)
    return () => document.removeEventListener("visibilitychange", onVisible)
  }, [userId])

  const today = todayDateStr()
  const coming = (weeks ?? [])
    .map((w) => ({ ...w, days: w.days.filter((d) => d.date >= today) }))
    .filter((w) => w.days.length > 0)

  const dayRow = (day: PlannerDay) => {
    const meals = MEALS.filter((m) => day[m.field] || day[m.note])
    const date = new Date(`${day.date}T00:00:00`)
    return (
      <li key={day.date} className={styles.planDay}>
        <span className={`${styles.planDate} ${day.date === today ? styles.planToday : ""}`}>
          {date.toLocaleDateString(lang, { weekday: "short" })} {date.getDate()}
        </span>
        <div className={styles.planMeals}>
          {meals.length === 0 && <span className={styles.planEmpty}>–</span>}
          {meals.map(({ field, note, mealId }) => (
            <div key={field} className={styles.planMeal}>
              <span className={styles.planIcon} role="img" aria-label={rowLabel(t, field)} title={rowLabel(t, field)}>{FIELD_ICON[field]}</span>
              <div className={styles.planText}>
                {day[field] && <Text>{day[field]}</Text>}
                {day[note] && <div className={styles.planNote}><Text>{day[note]}</Text></div>}
              </div>
              {day[mealId] && <MealLink mealId={day[mealId]} />}
            </div>
          ))}
        </div>
      </li>
    )
  }

  return (
    <aside className={styles.plan} aria-label={t.shopping.plan}>
      <div className={styles.planHead}>
        <h2 className={styles.planTitle}>{t.shopping.plan}</h2>
        <Button href="/week" variant="ghost" size="sm" icon={<Calendar size={14} />}>{t.shopping.planOpen}</Button>
      </div>
      {failed && !coming.length && <p className={styles.planEmpty}>{t.shopping.planFailed}</p>}
      {coming.map((w) => (
        <section key={w.startDate}>
          <h3 className={styles.groupLabel}>{w.startDate === sundayOf(today) ? t.shopping.planThisWeek : t.shopping.planNextWeek}</h3>
          <ul className={styles.planDays}>{w.days.map(dayRow)}</ul>
        </section>
      ))}
    </aside>
  )
}

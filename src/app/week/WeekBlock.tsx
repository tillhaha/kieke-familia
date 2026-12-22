// src/app/week/WeekBlock.tsx
// One planner week, used read-only on "/" and editable on "/week". Composes the desktop
// table (WeekTable) and the mobile views (MobileWeekViews) around one shared cell editor
// (useCellEditor) and display state (usePlannerDisplay).
"use client"

import { useState } from "react"
import { Pencil, ShoppingCart } from "lucide-react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { Button } from "@/components/ui/Button"
import styles from "./week.module.css"
import { EmojiPicker, useCellEditor } from "./useCellEditor"
import { EventDetailDialog, PillTooltip, usePlannerDisplay, type WeekViewProps } from "./WeekParts"
import { WeekTable } from "./WeekTable"
import { MobileWeekViews } from "./MobileWeekViews"
import {
  formatWeekHeader, isPastWeek,
  type CalendarEvent, type CustodyEntry, type DayData, type DayWeather, type FamilyMember, type WeekData,
  type WorkLocationEntry, type WorkLocationValue,
} from "./weekTypes"

export type {
  CalendarEvent, CustodyEntry, DayData, DayWeather, FamilyMember, WeekData, WorkLocationEntry, WorkLocationValue,
} from "./weekTypes"

const NO_DAYS: DayData[] = []

type Props = {
  week: WeekData
  /** The following week, if planned — the mobile Days view of the current week runs on into it */
  nextWeek?: WeekData
  onDayUpdate: (date: string, field: string, value: string | null) => void
  weather?: Record<string, DayWeather>
  custodyEntries?: CustodyEntry[]
  calendarEvents?: CalendarEvent[]
  workLocations?: WorkLocationEntry[]
  familyMembers?: FamilyMember[]
  onWorkLocationUpdate?: (date: string, userId: string, location: WorkLocationValue | null) => void
  readOnly?: boolean
  id?: string
  editHref?: string
  onGenerateShopping?: (weekStartDate: string) => Promise<void>
}

export function WeekBlock({ week, nextWeek, onDayUpdate, weather, custodyEntries, calendarEvents, workLocations, familyMembers, onWorkLocationUpdate, readOnly, id, editHref, onGenerateShopping }: Props) {
  const past = isPastWeek(week.endDate)
  const { t } = useTranslation()
  const followingDays = nextWeek?.days ?? NO_DAYS
  const editor = useCellEditor({ week, followingDays, past, onDayUpdate, onWorkLocationUpdate })
  const display = usePlannerDisplay()
  const [generating, setGenerating] = useState(false)

  const handleGenerateShopping = async () => {
    if (!onGenerateShopping) return
    setGenerating(true)
    try {
      await onGenerateShopping(week.startDate)
    } finally {
      setGenerating(false)
    }
  }

  // No empty weather row for weeks outside the forecast
  const hasWeather = !!weather && week.days.some((d) => weather[d.date])

  const view: WeekViewProps = {
    week, followingDays, weather: hasWeather ? weather : undefined, custodyEntries, calendarEvents, workLocations, familyMembers,
    readOnly: !!readOnly, past, editor, display,
  }

  return (
    <div className={styles.weekBlock} id={id}>
      <h2 className={styles.weekHeader}>
        {formatWeekHeader(week.startDate, week.endDate)}
        {editHref && (
          <a href={editHref} className={styles.weekEditLink} aria-label="Edit this week">
            <Pencil size={13} strokeWidth={2} />
          </a>
        )}
      </h2>
      {onGenerateShopping && !readOnly && (
        <Button variant="secondary" size="sm" className={styles.generateBtn}
          onClick={handleGenerateShopping}
          disabled={generating}
        >
          <ShoppingCart size={13} strokeWidth={2} />
          {generating ? t.weekBlock.adding : t.weekBlock.addToShoppingList}
        </Button>
      )}

      <WeekTable {...view} />
      {/* Mobile views (≤768px) */}
      <MobileWeekViews {...view} />

      <PillTooltip display={display} />
      <EmojiPicker editor={editor} />
      {/* Outside the mobile-only views so desktop sees it too */}
      <EventDetailDialog display={display} />
    </div>
  )
}

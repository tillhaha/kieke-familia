// src/app/week/WeekParts.tsx
// Small presentational pieces of the week planner shared by the desktop table and the
// mobile views: weather icon, work-location pills, markdown cell content with pill
// tooltips, the calendar event detail popup, and the view props passed to both layouts.
"use client"

import { useRef, useState } from "react"
import ReactMarkdown from "react-markdown"
import remarkBreaks from "remark-breaks"
import { Building2, Clock, CloudLightning, CloudRain, CloudSun, Coffee, ExternalLink, Home, MapPin, Minus, Plane, StickyNote, Sun, Utensils } from "lucide-react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { useFamilyFeatures } from "@/components/FamilyFeatures"
import { Button } from "@/components/ui/Button"
import { eventTimeText } from "./calendarEvents"
import styles from "./week.module.css"
import type { CellEditor } from "./useCellEditor"
import {
  linkifyText, locationKey,
  type CalendarEvent, type CustodyEntry, type DayData, type DayWeather, type FamilyMember, type Field, type WeekData,
  type WorkLocationEntry, type WorkLocationValue,
} from "./weekTypes"

/** Everything the desktop table and the mobile views render from */
export type WeekViewProps = {
  week: WeekData
  /** Days of the following week (mobile "Next 3 days" of the current week may reach into it) */
  followingDays: DayData[]
  weather?: Record<string, DayWeather>
  custodyEntries?: CustodyEntry[]
  calendarEvents?: CalendarEvent[]
  workLocations?: WorkLocationEntry[]
  familyMembers?: FamilyMember[]
  readOnly: boolean
  past: boolean
  editor: CellEditor
  display: PlannerDisplay
}

/**
 * Children to show a custody row for: the family's list (Settings → Features) plus anyone
 * else who has entries. Empty when custody entries aren't passed (module off).
 */
export function useCustodyChildren(entries?: CustodyEntry[]): string[] {
  const { features } = useFamilyFeatures()
  if (!entries) return []
  const names = [...(features?.custodyChildren ?? [])]
  for (const e of entries) if (!names.includes(e.personName)) names.push(e.personName)
  return names
}

export const FIELD_ICON: Record<Field, React.ReactNode> = {
  lunchNote: <StickyNote size={11} strokeWidth={2} />,
  dinnerNote: <StickyNote size={11} strokeWidth={2} />,
  lunch: <Coffee size={11} strokeWidth={2} />,
  dinner: <Utensils size={11} strokeWidth={2} />,
}

export function WeatherIcon({ rain }: { rain: number }) {
  if (rain >= 75) return <CloudLightning size={15} color="#818cf8" />
  if (rain >= 50) return <CloudRain size={15} color="#60a5fa" />
  if (rain >= 25) return <CloudSun size={15} color="#fbbf24" />
  return <Sun size={15} color="#f59e0b" />
}

function LocationPill({
  label,
  value,
  disabled,
  onClick,
  size = 13,
}: {
  label: string
  value: WorkLocationValue | null
  disabled: boolean
  onClick: () => void
  size?: number
}) {
  const { t } = useTranslation()
  const Icon = value === "OFFICE" ? Building2 : value === "HOME" ? Home : value === "AWAY" ? Plane : Minus
  const stateClass =
    value === "OFFICE" ? styles.locationPillOffice
    : value === "HOME" ? styles.locationPillHome
    : value === "AWAY" ? styles.locationPillAway
    : styles.locationPillUnset
  const stateLabel =
    value === "OFFICE" ? t.weekBlock.locationOffice
    : value === "HOME" ? t.weekBlock.locationHome
    : value === "AWAY" ? t.weekBlock.locationAway
    : t.weekBlock.locationNotSet
  const title = `${label} · ${stateLabel}`
  return (
    <button
      type="button"
      className={`${styles.locationPill} ${stateClass}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={title}
      title={title}
    >
      <Icon size={size} strokeWidth={2} />
      <span className={styles.locationPillName}>{label}</span>
    </button>
  )
}

/** One tap-to-cycle pill per family member for a day (not set → office → home → away) */
export function LocationPills({
  date,
  members,
  workLocations,
  editor,
  locked,
  size,
}: {
  date: string
  members: FamilyMember[]
  workLocations?: WorkLocationEntry[]
  editor: CellEditor
  /** Read-only or past week */
  locked: boolean
  size?: number
}) {
  return (
    <div className={styles.locationPillGroup}>
      {members.map((member) => {
        const value = workLocations?.find((w) => w.date === date && w.userId === member.id)?.location ?? null
        return (
          <LocationPill
            key={member.id}
            label={member.name ?? "?"}
            value={value}
            disabled={locked || editor.saving.has(locationKey(date, member.id))}
            onClick={() => editor.handleLocationToggle(date, member.id, value)}
            size={size}
          />
        )
      })}
    </div>
  )
}

/** Small icon per member who set a location (mobile week mini-table) */
export function LocationIcons({ date, members, workLocations }: { date: string; members: FamilyMember[]; workLocations?: WorkLocationEntry[] }) {
  return members.map((member) => {
    const entry = workLocations?.find((w) => w.date === date && w.userId === member.id)
    if (!entry) return null
    const Icon = entry.location === "OFFICE" ? Building2 : entry.location === "AWAY" ? Plane : Home
    return (
      <Icon
        key={member.id}
        size={10}
        strokeWidth={2}
        className={entry.location === "OFFICE" ? styles.locationIconOffice : entry.location === "AWAY" ? styles.locationIconAway : styles.locationIconHome}
      />
    )
  })
}

/**
 * Display state shared by all layouts: hover tooltips on pills/events, the tapped pill's
 * full text (mobile) and the opened calendar event.
 */
export function usePlannerDisplay() {
  const { t } = useTranslation()
  const [pillTooltip, setPillTooltip] = useState<{ text: string; x: number; y: number } | null>(null)
  const [pillDetail, setPillDetail] = useState<string | null>(null)
  const [eventDetail, setEventDetail] = useState<CalendarEvent | null>(null)
  const tooltipTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showPillTooltip = (text: string, e: React.MouseEvent) => {
    if (tooltipTimer.current) clearTimeout(tooltipTimer.current)
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    tooltipTimer.current = setTimeout(() => {
      setPillTooltip({ text, x: rect.left + rect.width / 2, y: rect.top })
    }, 300)
  }
  const hidePillTooltip = () => {
    if (tooltipTimer.current) clearTimeout(tooltipTimer.current)
    setPillTooltip(null)
  }

  /** Props making a calendar entry chip open the event detail popup */
  const eventChipProps = (e: CalendarEvent) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": `${e.summary}, ${eventTimeText(e, t.weekBlock.allDay)}`,
    onClick: (ev: React.MouseEvent) => {
      ev.stopPropagation()
      hidePillTooltip()
      setEventDetail(e)
    },
    onKeyDown: (ev: React.KeyboardEvent) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault()
        setEventDetail(e)
      }
    },
  })

  /** Markdown renderers: list items are pills (tooltip on hover, full text on tap), links open in a new tab */
  const pillComponents = {
    li: ({ children, ...props }: React.ComponentPropsWithoutRef<"li">) => {
      const text = typeof children === "string" ? children : Array.isArray(children) ? children.map((c) => (typeof c === "string" ? c : "")).join("") : ""
      return (
        <li
          onMouseEnter={(e) => showPillTooltip(text, e)}
          onMouseLeave={hidePillTooltip}
          onClick={(e) => { e.stopPropagation(); setPillDetail(text) }}
          {...props}
        >
          {children}
        </li>
      )
    },
    a: ({ href, children }: React.ComponentPropsWithoutRef<"a">) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.inlineLink}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </a>
    ),
  }

  return {
    pillTooltip, showPillTooltip, hidePillTooltip, pillComponents,
    pillDetail, setPillDetail, eventDetail, setEventDetail, eventChipProps,
  }
}

export type PlannerDisplay = ReturnType<typeof usePlannerDisplay>

/** A cell's text rendered as markdown (list items become pills) */
export function CellMarkdown({ text, display, linksOnly = false }: { text: string; display: PlannerDisplay; linksOnly?: boolean }) {
  const components = linksOnly ? { a: display.pillComponents.a } : display.pillComponents
  return <ReactMarkdown remarkPlugins={[remarkBreaks]} components={components}>{linkifyText(text)}</ReactMarkdown>
}

/** Small "open recipe" link next to a meal linked from the library */
export function MealLink({ mealId, children }: { mealId: string; children?: React.ReactNode }) {
  return (
    <a
      href={`/meals/${mealId}`}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.mealLink}
      onClick={(e) => e.stopPropagation()}
    >
      <ExternalLink size={11} />{children}
    </a>
  )
}

/** A calendar entry chip; clickable unless `display` is omitted, hover tooltip only with `hover` (desktop) */
export function EventChip({ event, display, hover = false, children }: { event: CalendarEvent; display?: PlannerDisplay; hover?: boolean; children?: React.ReactNode }) {
  const { t } = useTranslation()
  return (
    <div
      className={`${styles.calEventChip} ${display ? styles.calEventChipClickable : ""}`}
      {...(display
        ? {
            ...display.eventChipProps(event),
          }
        : {})}
      {...(display && hover
        ? {
            onMouseEnter: (ev: React.MouseEvent) =>
              display.showPillTooltip([event.summary, eventTimeText(event, t.weekBlock.allDay), event.calendarName].filter(Boolean).join(" · "), ev),
            onMouseLeave: display.hidePillTooltip,
          }
        : {})}
    >
      {event.color && <span className={styles.calEventDot} style={{ background: event.color }} />}
      {children ?? <span className={styles.calEventName}>{event.summary}</span>}
    </div>
  )
}

export function PillTooltip({ display }: { display: PlannerDisplay }) {
  const tip = display.pillTooltip
  if (!tip) return null
  return (
    <div className={styles.pillTooltip} style={{ left: tip.x, top: tip.y }}>
      {tip.text}
    </div>
  )
}

/** Calendar entry detail (tap/click an event): date, time, place, calendar */
export function EventDetailDialog({ display }: { display: PlannerDisplay }) {
  const { t } = useTranslation()
  const { eventDetail, setEventDetail } = display
  if (!eventDetail) return null
  return (
    <div className={styles.eventDetailBackdrop} onClick={() => setEventDetail(null)}>
      <div
        className={styles.eventDetail}
        role="dialog"
        aria-modal="true"
        aria-label={eventDetail.summary}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.key === "Escape" && setEventDetail(null)}
      >
        <div className={styles.eventDetailTitle}>
          {eventDetail.color && <span className={styles.calEventDot} style={{ background: eventDetail.color }} />}
          <span>{eventDetail.summary}</span>
        </div>
        <div className={styles.eventDetailRow}>
          <Clock size={15} strokeWidth={2} />
          <span>
            {new Date(eventDetail.date + "T00:00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}
            {" · "}
            <strong>{eventTimeText(eventDetail, t.weekBlock.allDay)}</strong>
          </span>
        </div>
        {eventDetail.location && (
          <div className={styles.eventDetailRow}>
            <MapPin size={15} strokeWidth={2} />
            <span>{eventDetail.location}</span>
          </div>
        )}
        {eventDetail.calendarName && <div className={styles.eventDetailCalendar}>{eventDetail.calendarName}</div>}
        <Button variant="secondary" fullWidth autoFocus onClick={() => setEventDetail(null)}>{t.weekBlock.close}</Button>
      </div>
    </div>
  )
}

// src/app/week/MobileWeekViews.tsx
// Mobile week planner (≤768px; hidden on desktop): Days / Week pill switcher.
// Days = all days side by side, swiped horizontally (snaps to a day, starts today) with a sticky
// day bar to jump. It is a grid with one grid row per field, so all cells of a row share a height.
// Week = mini-table overview; tapping a day jumps to it in the Days view.
// Days is the mobile edit surface, so it stays editable even where the WeekBlock is readOnly
// (homepage) — only past weeks are locked.
"use client"

import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { Baby, Cloud, MapPin, Zap } from "lucide-react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { useFamilyFeatures } from "@/components/FamilyFeatures"
import { custodyPlaceLabel } from "@/lib/custodyLabels"
import { Button } from "@/components/ui/Button"
import { eventTimeText } from "./calendarEvents"
import styles from "./week.module.css"
import { CellTextarea, RecipeSearchBox } from "./useCellEditor"
import {
  CellMarkdown, EventChip, FIELD_ICON, LocationIcons, LocationPills, MealLink, WeatherIcon, useCustodyChildren, type WeekViewProps,
} from "./WeekParts"
import {
  ALL_ROWS, MEAL_FIELDS, cellKey, columnsInView, eventsOnDay, formatDayHeader, rowLabel, swipeDays, todayDateStr, type DayData, type Field,
} from "./weekTypes"

export function MobileWeekViews(props: WeekViewProps) {
  const { display } = props
  const { t } = useTranslation()
  const [view, setView] = useState<"days" | "week">("days")
  /** Day tapped in the week view; null = start at today */
  const [startDate, setStartDate] = useState<string | null>(null)

  const show = (next: "days" | "week", date: string | null = null) => {
    setStartDate(date)
    setView(next)
  }

  return (
    <div className={styles.mobileViews}>
      {/* View switcher pills */}
      <div className={styles.mobileViewSwitcher}>
        {(["days", "week"] as const).map((v) => (
          <button
            key={v}
            className={`${styles.mobileViewBtn} ${view === v ? styles.mobileViewBtnActive : ""}`}
            aria-pressed={view === v}
            onClick={() => { if (v !== view) show(v) }}
          >
            {v === "days" ? t.weekBlock.daysView : t.weekBlock.weekView}
          </button>
        ))}
      </div>

      {view === "week"
        ? <MiniWeekTable {...props} onOpenDay={(date) => show("days", date)} />
        : <SwipeDays {...props} startDate={startDate} />}

      {/* Pill detail modal (tap a pill item) */}
      {display.pillDetail && (
        <div className={styles.mobileModalBackdrop} onClick={() => display.setPillDetail(null)}>
          <div className={styles.mobileModal} onClick={e => e.stopPropagation()}>
            <p className={styles.mobileModalFieldValue}>{display.pillDetail}</p>
            <Button variant="secondary" fullWidth className={styles.mobileModalClose} onClick={() => display.setPillDetail(null)}>{t.weekBlock.close}</Button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Distance from one day column to the next, in px (0 while hidden, i.e. on desktop) */
function columnStep(scroller: HTMLElement): number {
  const [a, b] = scroller.querySelectorAll<HTMLElement>("[data-day]")
  return a && b ? b.offsetLeft - a.offsetLeft : 0
}

/** Swipeable day columns with the sticky day bar above */
function SwipeDays(props: WeekViewProps & { startDate: string | null }) {
  const { week, followingDays, startDate } = props
  const today = todayDateStr()
  const days = swipeDays(week.days, followingDays, today)
  const startIndex = Math.max(0, days.findIndex((d) => d.date === (startDate ?? today)))
  const scrollerRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState({ first: startIndex, last: startIndex })
  const isCurrentWeek = week.days.some((d) => d.date === today)

  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (scroller) scroller.scrollLeft = startIndex * columnStep(scroller)
  }, [startIndex])

  // Keep the days in view roughly centred in the bar (it scrolls when it holds two weeks)
  useLayoutEffect(() => {
    const bar = barRef.current
    if (bar) bar.scrollLeft = (inView.first - 2) * (bar.scrollWidth / days.length)
  }, [inView.first, days.length])

  const dayCount = days.length
  const updateInView = useCallback(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const next = columnsInView(scroller.scrollLeft, scroller.clientWidth, columnStep(scroller), dayCount)
    setInView((prev) => (prev.first === next.first && prev.last === next.last ? prev : next))
  }, [dayCount])

  // First measurement and rotation/resize (a different number of columns fits)
  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const observer = new ResizeObserver(updateInView)
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [updateInView])

  const jumpTo = (index: number) => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    scroller.scrollTo({ left: index * columnStep(scroller), behavior: calm ? "auto" : "smooth" })
  }

  return (
    <>
      {/* Day bar — sticky below the navbar while scrolling */}
      <div ref={barRef} className={styles.dayBar}>
        {days.map((day, i) => {
          const { weekday, day: dayNum } = formatDayHeader(day.date)
          const visible = i >= inView.first && i <= inView.last
          return (
            <button
              key={day.date}
              className={`${styles.dayBarBtn} ${visible ? styles.dayBarBtnVisible : ""} ${day.date === today ? styles.dayBarBtnToday : ""} ${i === week.days.length ? styles.dayBarBtnNextWeek : ""}`}
              aria-label={`${weekday} ${dayNum}`}
              aria-current={day.date === today ? "date" : undefined}
              onClick={() => jumpTo(i)}
            >
              <span className={styles.dayBarWeekday}>{weekday}</span>
              <span className={styles.dayBarNum}>{dayNum}</span>
            </button>
          )
        })}
      </div>
      <DayColumns
        {...props}
        days={days}
        scrollerRef={scrollerRef}
        onScroll={updateInView}
        planHint={isCurrentWeek && followingDays.length === 0}
      />
    </>
  )
}

/** The columns — row-first markup, each row's cells fill one grid row (equal heights) */
function DayColumns(props: WeekViewProps & {
  days: DayData[]
  scrollerRef: React.RefObject<HTMLDivElement | null>
  onScroll: () => void
  /** Last column says to plan next week */
  planHint: boolean
}) {
  const { days, weather, custodyEntries, calendarEvents, workLocations, familyMembers, past, editor, display, scrollerRef, onScroll, planHint } = props
  const { t } = useTranslation()
  const { features } = useFamilyFeatures()
  const today = todayDateStr()
  const children = useCustodyChildren(custodyEntries)

  const showLocations = !!familyMembers?.length
  const custodyRows = custodyEntries?.length ? children : []
  const rowCount = 1 + (showLocations ? 1 : 0) + (calendarEvents ? 1 : 0) + custodyRows.length + ALL_ROWS.length

  return (
    <div
      ref={scrollerRef}
      className={styles.dayScroller}
      onScroll={onScroll}
      style={{ "--day-count": days.length } as React.CSSProperties}
    >
      {planHint && (
        <p className={styles.dayPlanHint} style={{ gridColumn: days.length + 1, gridRow: `1 / span ${rowCount}` }}>
          {t.weekBlock.nextWeekNotPlanned}
        </p>
      )}

      <div className={styles.mobileRowGroup}>
        {days.map((day) => {
          const { weekday, day: dayNum } = formatDayHeader(day.date)
          const w = weather?.[day.date]
          return (
            <div key={day.date} data-day={day.date} className={`${styles.mobileDayColHeader} ${day.date === today ? styles.mobileDayColHeaderToday : ""}`}>
              <span className={styles.mobileDayColWeekday}>{weekday}</span>
              <span className={styles.mobileDayColDate}>{dayNum}</span>
              {w && (
                <>
                  <span className={styles.mobileDayColTemp}>{w.low}–{w.high}°</span>
                  <div className={styles.mobileDayColPhases}>
                    <div className={styles.mobileDayColPhase}><WeatherIcon rain={w.morningRain} /><span>AM</span></div>
                    <div className={styles.mobileDayColPhase}><WeatherIcon rain={w.afternoonRain} /><span>PM</span></div>
                    <div className={styles.mobileDayColPhase}><WeatherIcon rain={w.eveningRain} /><span>Eve</span></div>
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>

      {/* Location row */}
      {showLocations && (
        <div className={styles.mobileRowGroup}>
          {days.map((day) => (
            <div key={day.date} className={styles.mobileDayField}>
              <span className={styles.mobileDayFieldLabel}>{t.weekBlock.location}</span>
              <LocationPills
                date={day.date}
                members={familyMembers ?? []}
                workLocations={workLocations}
                editor={editor}
                locked={past}
                size={14}
              />
            </div>
          ))}
        </div>
      )}

      {/* Events row */}
      {calendarEvents && (
        <div className={styles.mobileRowGroup}>
          {days.map((day) => {
            const dayEvents = eventsOnDay(calendarEvents, day.date)
            return (
              <div key={day.date} className={styles.mobileDayField}>
                <span className={styles.mobileDayFieldLabel}>{t.weekBlock.events}</span>
                <div className={styles.mobileDayFieldContent}>
                  {dayEvents.length > 0
                    ? dayEvents.map((e) => (
                        <EventChip key={e.id} event={e} display={display}>
                          <span className={styles.calEventName}>
                            {!e.allDay && <span className={styles.mobileEventTime}>{eventTimeText(e, t.weekBlock.allDay)}</span>}
                            {e.summary}
                          </span>
                        </EventChip>
                      ))
                    : <span className={styles.mobileDayFieldEmpty}>–</span>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Custody rows, one per child */}
      {custodyRows.map((child) => (
        <div key={child} className={styles.mobileRowGroup}>
          {days.map((day) => {
            const custodyEntry = custodyEntries?.find(c => c.date === day.date && c.personName === child)
            return (
              <div key={day.date} className={styles.mobileDayField}>
                <span className={styles.mobileDayFieldLabel}>{child}</span>
                {custodyEntry ? (
                  <div className={styles.mobileCustody}>
                    <Baby size={14} strokeWidth={2} className={custodyEntry.location === "WITH_US" ? styles.custodyIconHome : styles.custodyIconOther} />
                    <span>{custodyPlaceLabel(t, custodyEntry.location, features?.custodyOtherHome)}</span>
                  </div>
                ) : <span className={styles.mobileDayFieldEmpty}>–</span>}
              </div>
            )
          })}
        </div>
      ))}

      {/* Field rows */}
      {ALL_ROWS.map(({ field }) => (
        <div key={field} className={styles.mobileRowGroup}>
          {days.map((day) => (
            <div key={day.date} className={`${styles.mobileDayField} ${editor.cellErrors.has(cellKey(day.date, field)) ? styles.cellError : ""}`}>
              <span className={styles.mobileDayFieldLabel}>{rowLabel(t, field)}</span>
              <MobileFieldEditor {...props} day={day} field={field} />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

/** Text of a field; tap to edit */
function MobileFieldEditor({ editor, display, past, day, field }: WeekViewProps & { day: DayData; field: Field }) {
  const key = cellKey(day.date, field)
  const value = editor.drafts[key] ?? ""
  const isDisabled = past || editor.saving.has(key)
  const linkedMealId = MEAL_FIELDS.has(field) ? editor.mealIds[key] : null

  if (editor.recipeSearch?.key === key) return <RecipeSearchBox editor={editor} date={day.date} field={field} />
  if (editor.focusedKey === key) return <CellTextarea editor={editor} date={day.date} field={field} disabled={isDisabled} />
  return (
    <div
      className={styles.mobileDayFieldContent}
      onClick={() => { if (!isDisabled) editor.setFocusedKey(key) }}
    >
      {value ? (
        <>
          <CellMarkdown text={value} display={display} />
          {linkedMealId && <MealLink mealId={linkedMealId} />}
        </>
      ) : (
        <span className={styles.mobileDayFieldEmpty}>–</span>
      )}
    </div>
  )
}

/** Week view — mini-table with all rows; tapping a cell jumps to that day in the Days view */
function MiniWeekTable({ week, weather, custodyEntries, calendarEvents, workLocations, familyMembers, editor, display, onOpenDay }: WeekViewProps & { onOpenDay: (date: string) => void }) {
  const today = todayDateStr()
  const children = useCustodyChildren(custodyEntries)
  const cellClass = (date: string, extra = "") =>
    `${styles.mobileWeekTableCell} ${extra} ${date === today ? styles.mobileWeekTableCellToday : ""}`

  return (
    <div className={styles.mobileWeekTable}>
      {/* Header row: empty label corner + 7 day headers */}
      <div className={styles.mobileWeekTableCorner} />
      {week.days.map((day) => {
        const isToday = day.date === today
        const { weekday, day: dayNum } = formatDayHeader(day.date)
        return (
          <div
            key={day.date}
            className={`${styles.mobileWeekTableDayHeader} ${isToday ? styles.mobileWeekTableDayHeaderToday : ""}`}
            onClick={() => onOpenDay(day.date)}
          >
            <span className={styles.mobileWeekTableWeekday}>{weekday}</span>
            <span className={`${styles.mobileWeekTableDayNum} ${isToday ? styles.mobileWeekTableDayNumToday : ""}`}>{dayNum}</span>
          </div>
        )
      })}

      {/* Weather row */}
      {weather && (
        <>
          <div className={styles.mobileWeekTableLabel}><Cloud size={11} strokeWidth={2} /></div>
          {week.days.map((day) => {
            const w = weather[day.date]
            return (
              <div key={day.date} className={cellClass(day.date, styles.mobileWeekTableWeatherCell)} onClick={() => onOpenDay(day.date)}>
                {w && (
                  <>
                    <span className={styles.mobileWeekTableTempText}>{w.low}–{w.high}°</span>
                    <div className={styles.mobileWeekTablePhases}>
                      <WeatherIcon rain={w.morningRain} />
                      <WeatherIcon rain={w.afternoonRain} />
                      <WeatherIcon rain={w.eveningRain} />
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </>
      )}

      {/* Location row */}
      {familyMembers && familyMembers.length > 0 && (
        <>
          <div className={styles.mobileWeekTableLabel}><MapPin size={11} strokeWidth={2} /></div>
          {week.days.map((day) => (
            <div key={day.date} className={cellClass(day.date, styles.mobileWeekTableLocationCell)} onClick={() => onOpenDay(day.date)}>
              <LocationIcons date={day.date} members={familyMembers} workLocations={workLocations} />
            </div>
          ))}
        </>
      )}

      {/* Events row */}
      {calendarEvents && (
        <>
          <div className={styles.mobileWeekTableLabel}><Zap size={11} strokeWidth={2} /></div>
          {week.days.map((day) => (
            <div key={day.date} className={cellClass(day.date)} onClick={() => onOpenDay(day.date)}>
              <span className={styles.mobileWeekTableCellText}>
                {eventsOnDay(calendarEvents, day.date).map((e) => e.summary).join(", ")}
              </span>
            </div>
          ))}
        </>
      )}

      {/* Custody rows, one per child */}
      {custodyEntries && custodyEntries.length > 0 && children.map((child) => (
        <Fragment key={child}>
          <div className={styles.mobileWeekTableLabel} title={child}><Baby size={11} strokeWidth={2} /></div>
          {week.days.map((day) => {
            const entry = custodyEntries.find(c => c.date === day.date && c.personName === child)
            return (
              <div key={day.date} className={cellClass(day.date, styles.mobileWeekTableCustodyCell)} onClick={() => onOpenDay(day.date)}>
                {entry?.location === "WITH_US" && (
                  <Baby size={10} strokeWidth={2} className={styles.custodyIconHome} />
                )}
              </div>
            )
          })}
        </Fragment>
      ))}

      {/* Content rows */}
      {ALL_ROWS.map(({ field }) => (
        <Fragment key={field}>
          <div className={styles.mobileWeekTableLabel}>{FIELD_ICON[field]}</div>
          {week.days.map((day) => {
            const value = editor.drafts[cellKey(day.date, field)] ?? ""
            return (
              <div key={day.date} className={cellClass(day.date)} onClick={() => onOpenDay(day.date)}>
                <div className={styles.mobileWeekTableCellText}>
                  {value
                    ? <CellMarkdown text={value} display={display} />
                    : <span style={{ opacity: 0.3 }}>–</span>}
                </div>
              </div>
            )
          })}
        </Fragment>
      ))}
    </div>
  )
}

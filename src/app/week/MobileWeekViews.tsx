// src/app/week/MobileWeekViews.tsx
// Mobile week planner (≤768px; hidden on desktop): 3 Days / Next 3 Days / Week pill switcher.
// The 3-day views use a row-first layout (outer loop rows, inner loop days) so all day cells of a
// row share the same height. Week is a mini-table; tapping a day opens the day sheet.
"use client"

import { Fragment, useState } from "react"
import { Baby, ChevronLeft, ChevronRight, Cloud, MapPin, Zap } from "lucide-react"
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
  ALL_ROWS, MEAL_FIELDS, cellKey, visibleDays, eventsOnDay, formatDayHeader, rowLabel, todayDateStr, type DayData, type Field, type MobileView,
} from "./weekTypes"

export function MobileWeekViews(props: WeekViewProps) {
  const { display } = props
  const { t } = useTranslation()
  const [mobileView, setMobileView] = useState<MobileView>("3day")
  const [dayDetail, setDayDetail] = useState<string | null>(null)

  return (
    <div className={styles.mobileViews}>
      {/* View switcher pills */}
      <div className={styles.mobileViewSwitcher}>
        {(["3day", "next3", "week"] as const).map((v) => (
          <button
            key={v}
            className={`${styles.mobileViewBtn} ${mobileView === v ? styles.mobileViewBtnActive : ""}`}
            onClick={() => setMobileView(v)}
          >
            {v === "3day" ? t.weekBlock.threeDayView : v === "next3" ? t.weekBlock.nextThreeDaysView : t.weekBlock.weekView}
          </button>
        ))}
      </div>

      {mobileView === "week"
        ? <MiniWeekTable {...props} onOpenDay={setDayDetail} />
        : <ThreeDays {...props} view={mobileView} />}

      {/* Pill detail modal (tap a pill item) */}
      {display.pillDetail && (
        <div className={styles.mobileModalBackdrop} onClick={() => display.setPillDetail(null)}>
          <div className={styles.mobileModal} onClick={e => e.stopPropagation()}>
            <p className={styles.mobileModalFieldValue}>{display.pillDetail}</p>
            <Button variant="secondary" fullWidth className={styles.mobileModalClose} onClick={() => display.setPillDetail(null)}>{t.weekBlock.close}</Button>
          </div>
        </div>
      )}

      {dayDetail && <DaySheet {...props} date={dayDetail} onNavigate={setDayDetail} />}
    </div>
  )
}


/** 3 Days / Next 3 Days — with a hint when the days ahead aren't planned yet */
function ThreeDays(props: WeekViewProps & { view: MobileView }) {
  const { week, followingDays, view } = props
  const { t } = useTranslation()
  const days = visibleDays(week.days, followingDays, view)
  return (
    <>
      {days.length > 0 && <DayColumns {...props} days={days} />}
      {days.length < 3 && view !== "week" && (
        <p className={styles.mobileViewHint}>{t.weekBlock.nextWeekNotPlanned}</p>
      )}
    </>
  )
}

/** 3-day columns — row-first layout for equal row heights */
function DayColumns(props: WeekViewProps & { days: DayData[] }) {
  const { days, weather, custodyEntries, calendarEvents, workLocations, familyMembers, readOnly, past, editor, display } = props
  const { t } = useTranslation()
  const today = todayDateStr()
  const children = useCustodyChildren(custodyEntries)

  return (
    <div className={styles.mobileDaysRow}>
      {/* Header row — sticky below the navbar while scrolling */}
      <div className={`${styles.mobileRowGroup} ${styles.mobileDaysHeaderRow}`}>
        {days.map((day) => {
          const { weekday, day: dayNum } = formatDayHeader(day.date)
          const w = weather?.[day.date]
          return (
            <div key={day.date} className={`${styles.mobileDayColHeader} ${day.date === today ? styles.mobileDayColHeaderToday : ""}`}>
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
      {familyMembers && familyMembers.length > 0 && (
        <div className={styles.mobileRowGroup}>
          {days.map((day) => (
            <div key={day.date} className={styles.mobileDayField}>
              <span className={styles.mobileDayFieldLabel}>{t.weekBlock.location}</span>
              <LocationPills
                date={day.date}
                members={familyMembers}
                workLocations={workLocations}
                editor={editor}
                locked={readOnly || past}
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
                    ? dayEvents.map((e) => <EventChip key={e.id} event={e} display={display} />)
                    : <span className={styles.mobileDayFieldEmpty}>–</span>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Custody rows, one per child */}
      {custodyEntries && custodyEntries.length > 0 && children.map((child) => (
        <div key={child} className={styles.mobileRowGroup}>
          {days.map((day) => {
            const custodyEntry = custodyEntries.find(c => c.date === day.date && c.personName === child)
            return (
              <div key={day.date} className={styles.mobileDayField}>
                <span className={styles.mobileDayFieldLabel}>{child}</span>
                <div className={styles.mobileDayFieldIconWrap}>
                  {custodyEntry?.location === "WITH_US" && (
                    <Baby size={14} strokeWidth={2} className={styles.custodyIconHome} />
                  )}
                </div>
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

/** Editable field body of the Day/3-Day view (and the day sheet while searching a recipe) */
function MobileFieldEditor({ editor, display, readOnly, past, day, field }: WeekViewProps & { day: DayData; field: Field }) {
  const key = cellKey(day.date, field)
  const value = editor.drafts[key] ?? ""
  const isDisabled = readOnly || past || editor.saving.has(key)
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

/** Week view — mini-table with all rows; tapping a cell opens that day's sheet */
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

/**
 * Bottom sheet for one day (week view tap), with ‹ › to the neighbouring days. It is the
 * mobile edit surface, so it stays editable even where the WeekBlock is readOnly
 * (homepage) — only past weeks are locked.
 */
function DaySheet(props: WeekViewProps & { date: string; onNavigate: (date: string | null) => void }) {
  const { week, weather, custodyEntries, calendarEvents, workLocations, familyMembers, past, editor, display, date, onNavigate } = props
  const { t } = useTranslation()
  const { features } = useFamilyFeatures()
  const children = useCustodyChildren(custodyEntries)
  const dayIndex = week.days.findIndex(d => d.date === date)
  if (dayIndex === -1) return null
  const day = week.days[dayIndex]
  const prevDay = week.days[dayIndex - 1]
  const nextDay = week.days[dayIndex + 1]
  const { weekday, day: dayNum } = formatDayHeader(day.date)
  const w = weather?.[day.date]
  const dayCustody = children.flatMap((child) => custodyEntries?.filter((c) => c.date === day.date && c.personName === child) ?? [])
  const startingEvents = calendarEvents?.filter((e) => e.date === day.date) ?? []
  const close = () => onNavigate(null)

  return (
    <div className={styles.mobileModalBackdrop} onClick={close}>
      <div className={styles.mobileModal} onClick={e => e.stopPropagation()}>
        <div className={styles.mobileModalHeader}>
          <button
            className={styles.mobileModalNavBtn}
            onClick={() => prevDay && onNavigate(prevDay.date)}
            disabled={!prevDay}
            aria-label="Previous day"
          >
            <ChevronLeft size={18} />
          </button>
          <div className={styles.mobileModalTitle}>
            <span className={styles.mobileModalWeekday}>{weekday}</span>
            <span className={styles.mobileModalDate}>{dayNum}</span>
          </div>
          <button
            className={styles.mobileModalNavBtn}
            onClick={() => nextDay && onNavigate(nextDay.date)}
            disabled={!nextDay}
            aria-label="Next day"
          >
            <ChevronRight size={18} />
          </button>
        </div>
        {w && (
          <div className={styles.mobileModalWeather}>
            <span>{w.low}–{w.high}°</span>
            <WeatherIcon rain={w.afternoonRain} />
          </div>
        )}
        {familyMembers && familyMembers.length > 0 && (
          <div className={styles.mobileModalField}>
            <span className={styles.mobileModalFieldLabel}>{t.weekBlock.location}</span>
            <LocationPills
              date={day.date}
              members={familyMembers}
              workLocations={workLocations}
              editor={editor}
              locked={past}
              size={14}
            />
          </div>
        )}
        {ALL_ROWS.map(({ field }) => {
          const key = cellKey(day.date, field)
          const value = editor.drafts[key] ?? ""
          const linkedMealId = MEAL_FIELDS.has(field) ? editor.mealIds[key] : null
          if (past && !value) return null
          return (
            <div key={field} className={`${styles.mobileModalField} ${editor.cellErrors.has(key) ? styles.cellError : ""}`}>
              <span className={styles.mobileModalFieldLabel}>{rowLabel(t, field)}</span>
              <div className={styles.mobileModalFieldEditor}>
                {past ? (
                  <div className={styles.mobileDayFieldContent}>
                    <CellMarkdown text={value} display={display} linksOnly />
                  </div>
                ) : editor.recipeSearch?.key === key ? (
                  <MobileFieldEditor {...props} day={day} field={field} />
                ) : (
                  <CellTextarea editor={editor} date={day.date} field={field} disabled={editor.saving.has(key)} sheet />
                )}
              </div>
              {linkedMealId && <MealLink mealId={linkedMealId}> {t.weekBlock.viewRecipe}</MealLink>}
            </div>
          )
        })}
        {dayCustody.map((custodyEntry) => (
          <div key={custodyEntry.id} className={styles.mobileModalField}>
            <span className={styles.mobileModalFieldLabel}>{custodyEntry.personName}</span>
            <div style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
              <Baby size={14} strokeWidth={2} className={custodyEntry.location === "WITH_US" ? styles.custodyIconHome : styles.custodyIconOther} />
              <span className={styles.mobileModalFieldValue}>{custodyPlaceLabel(t, custodyEntry.location, features?.custodyOtherHome)}</span>
            </div>
          </div>
        ))}
        {startingEvents.length > 0 && (
          <div className={styles.mobileModalField}>
            <span className={styles.mobileModalFieldLabel}>{t.weekBlock.events}</span>
            {startingEvents.map((e) => (
              <EventChip key={e.id} event={e}>
                <span className={styles.calEventTime}>{eventTimeText(e, t.weekBlock.allDay)}</span>
                <span className={styles.mobileModalFieldValue}>{e.summary}</span>
              </EventChip>
            ))}
          </div>
        )}
        <Button variant="secondary" fullWidth className={styles.mobileModalClose} onClick={close}>{t.weekBlock.close}</Button>
      </div>
    </div>
  )
}

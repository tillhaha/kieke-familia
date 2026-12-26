// src/app/week/WeekTable.tsx
// Desktop week planner: one column per day, rows for weather, location, events, custody
// and the editable meal/note cells. Hidden ≤768px (MobileWeekViews takes over).
"use client"

import { Fragment } from "react"
import { Baby } from "lucide-react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import styles from "./week.module.css"
import { CellTextarea, RecipeSearchBox } from "./useCellEditor"
import { CellMarkdown, EventChip, LocationPills, MealLink, WeatherIcon, useCustodyChildren, type WeekViewProps } from "./WeekParts"
import { MEAL_FIELDS, SECTION_ROWS, cellKey, eventsOnDay, formatDayHeader, rowLabel, todayDateStr, type DayData, type Field } from "./weekTypes"

export function WeekTable(props: WeekViewProps) {
  const { week, weather, custodyEntries, calendarEvents, workLocations, familyMembers, readOnly, past, editor, display } = props
  const { t } = useTranslation()
  const children = useCustodyChildren(custodyEntries)
  const today = todayDateStr()

  return (
    <div className={styles.tableWrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.cornerCell} />
            {week.days.map((day) => {
              const { weekday, day: dayNum } = formatDayHeader(day.date)
              return (
                <th
                  key={day.date}
                  className={`${styles.dayHeader} ${day.date === today ? styles.dayHeaderToday : ""}`}
                  aria-current={day.date === today ? "date" : undefined}
                >
                  <span className={styles.dayName}>{weekday}</span>
                  <span className={styles.dayNum}>{dayNum}</span>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {weather && (
            <tr>
              <td className={styles.rowLabel}>{t.weekBlock.weather}</td>
              {week.days.map((day) => {
                const w = weather[day.date]
                if (!w) return <td key={day.date} className={`${styles.cell} ${styles.weatherCell}`} />
                return (
                  <td key={day.date} className={`${styles.cell} ${styles.weatherCell}`}>
                    <div className={styles.weatherTemp}>{w.low}–{w.high}°</div>
                    <div className={styles.weatherPhases}>
                      <div className={styles.weatherPhase}>
                        <WeatherIcon rain={w.morningRain} />
                        <span>AM</span>
                      </div>
                      <div className={styles.weatherPhase}>
                        <WeatherIcon rain={w.afternoonRain} />
                        <span>PM</span>
                      </div>
                      <div className={styles.weatherPhase}>
                        <WeatherIcon rain={w.eveningRain} />
                        <span>Eve</span>
                      </div>
                    </div>
                  </td>
                )
              })}
            </tr>
          )}
          {SECTION_ROWS.map(({ section, rows }) => (
            <Fragment key={section}>
              <tr>
                <td colSpan={week.days.length + 1} className={styles.sectionHeader} />
              </tr>
              {rows.map(({ field }) => (
                <tr key={field}>
                  <td className={`${styles.rowLabel} ${styles.subRowLabel}`}>{rowLabel(t, field)}</td>
                  {week.days.map((day) => (
                    <TableCell key={day.date} {...props} day={day} field={field} />
                  ))}
                </tr>
              ))}
              {section === "Notes" && familyMembers && familyMembers.length > 0 && (
                <tr>
                  <td className={`${styles.rowLabel} ${styles.subRowLabel}`}>{t.weekBlock.location}</td>
                  {week.days.map((day) => (
                    <td key={day.date} className={`${styles.cell} ${styles.locationCell}`}>
                      <LocationPills
                        date={day.date}
                        members={familyMembers}
                        workLocations={workLocations}
                        editor={editor}
                        locked={readOnly || past}
                      />
                    </td>
                  ))}
                </tr>
              )}
              {section === "Notes" && calendarEvents && (
                <tr>
                  <td className={`${styles.rowLabel} ${styles.subRowLabel}`}>{t.weekBlock.events}</td>
                  {week.days.map((day) => (
                    <td key={day.date} className={`${styles.cell} ${styles.eventsCell}`}>
                      {eventsOnDay(calendarEvents, day.date).map((e) => (
                        <EventChip key={e.id} event={e} display={display} hover />
                      ))}
                    </td>
                  ))}
                </tr>
              )}
              {section === "Notes" && custodyEntries && children.map((child) => (
                <tr key={`custody:${child}`}>
                  <td className={`${styles.rowLabel} ${styles.subRowLabel}`}>{child}</td>
                  {week.days.map((day) => {
                    const entry = custodyEntries.find((c) => c.date === day.date && c.personName === child)
                    return (
                      <td key={day.date} className={`${styles.cell} ${styles.custodyCell}`}>
                        {entry?.location === "WITH_US" && (
                          <Baby size={13} strokeWidth={2} className={styles.custodyIconHome} />
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** One editable cell: recipe search, textarea while focused, else the rendered text */
function TableCell({ editor, display, readOnly, past, day, field }: WeekViewProps & { day: DayData; field: Field }) {
  const key = cellKey(day.date, field)
  const value = editor.drafts[key] ?? ""
  const isDisabled = readOnly || past || editor.saving.has(key)
  const linkedMealId = MEAL_FIELDS.has(field) ? editor.mealIds[key] : null

  return (
    <td className={`${styles.cell} ${editor.cellErrors.has(key) ? styles.cellError : ""}`}>
      {editor.recipeSearch?.key === key ? (
        <RecipeSearchBox editor={editor} date={day.date} field={field} />
      ) : editor.focusedKey === key ? (
        <CellTextarea editor={editor} date={day.date} field={field} disabled={isDisabled} />
      ) : (
        <div
          className={`${styles.cellPreview} ${readOnly ? styles.cellPreviewReadOnly : ""}`}
          onClick={() => { if (!isDisabled) editor.setFocusedKey(key) }}
        >
          {value && (
            <div className={styles.cellPreviewInner}>
              <div className={styles.cellPreviewContent}>
                <CellMarkdown text={value} display={display} />
              </div>
              {linkedMealId && <MealLink mealId={linkedMealId} />}
            </div>
          )}
        </div>
      )}
    </td>
  )
}

// src/app/calendar/page.tsx
"use client"

import { useState, useEffect, useRef } from "react"
import { useSession } from "next-auth/react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Plus, Baby, Link2 } from "lucide-react"
import { useFamilyFeatures } from "@/components/FamilyFeatures"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import styles from "./calendar.module.css"
import { Page } from "@/components/ui/Page"
import { Button } from "@/components/ui/Button"
import CustodyPopover from "./CustodyPopover"
import { custodyPlaceLabel, withOtherLabel, type CustodyLocation } from "@/lib/custodyLabels"

type ModalType = "NONE" | "CUSTODY"

type EventDetail = {
  summary: string
  timeLabel: string
  calendarName?: string
  color?: string
}

type CustodyEntry = { id: string; date: string; location: CustodyLocation; personName: string }
type GoogleEvent = { id: string; summary?: string; start?: { date?: string; dateTime?: string }; end?: { date?: string; dateTime?: string }; calendarId?: string; calendarName?: string }

function googleEventTooltip(e: GoogleEvent, allDayLabel: string): string {
  const parts: string[] = []
  if (e.start?.dateTime) {
    const fmt = (d: Date) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    const start = new Date(e.start.dateTime)
    const end = e.end?.dateTime ? new Date(e.end.dateTime) : null
    parts.push(end ? `${fmt(start)} – ${fmt(end)}` : fmt(start))
  } else {
    parts.push(allDayLabel)
  }
  if (e.calendarName) parts.push(e.calendarName)
  return parts.join(" · ")
}
type ImportedEvent = { id: string; summary: string; start: string; end: string; allDay: boolean; calendarId: string; calendarName: string; calendarColor: string }

type SpanPos = "single" | "start" | "middle" | "end"

function getCustodySpanPos(date: Date, entry: CustodyEntry, allEntries: CustodyEntry[]): SpanPos {
  const d = date.getDay()
  const fmt = (dt: Date) =>
    `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`
  const prev = new Date(date); prev.setDate(prev.getDate() - 1)
  const next = new Date(date); next.setDate(next.getDate() + 1)
  const hasPrev = d !== 1 && allEntries.some(
    (c) => c.date === fmt(prev) && c.location === entry.location && c.personName === entry.personName
  )
  const hasNext = d !== 0 && allEntries.some(
    (c) => c.date === fmt(next) && c.location === entry.location && c.personName === entry.personName
  )
  if (!hasPrev && !hasNext) return "single"
  if (!hasPrev) return "start"
  if (!hasNext) return "end"
  return "middle"
}

function CustodyPill({
  entry,
  isOpen,
  onToggle,
  onClose,
  onSave,
  spanClass = "",
}: {
  entry: CustodyEntry
  isOpen: boolean
  onToggle: () => void
  onClose: () => void
  onSave: () => Promise<void>
  spanClass?: string
}) {
  const anchorRef = useRef<HTMLDivElement>(null)
  const { t } = useTranslation()
  const { features } = useFamilyFeatures()
  return (
    <div ref={anchorRef}>
      <div
        className={`${styles.eventItem} ${entry.location === "WITH_US" ? styles.custodyHomeEvent : styles.custodyOtherEvent} ${spanClass}`}
        style={{ cursor: "pointer", paddingTop: "0.3rem", paddingBottom: "0.3rem" }}
        data-tooltip={`${entry.personName} · ${custodyPlaceLabel(t, entry.location, features?.custodyOtherHome)}`}
        onClick={(e) => { e.stopPropagation(); onToggle() }}
      >
        <Baby size={10} strokeWidth={2} />
      </div>
      {isOpen && (
        <CustodyPopover
          entry={entry}
          anchorRef={anchorRef}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </div>
  )
}

export default function CalendarPage() {
  const { status } = useSession()
  const { t } = useTranslation()
  const { features } = useFamilyFeatures()
  const custodyOn = !!features?.custody
  const [currentDate, setCurrentDate] = useState(new Date())
  const [events, setEvents] = useState<{
    googleEvents: GoogleEvent[]
    custodyEntries: CustodyEntry[]
    calendarSyncCount: number
    importedEvents: ImportedEvent[]
  }>({
    googleEvents: [],
    custodyEntries: [],
    calendarSyncCount: 0,
    importedEvents: [],
  })
  const [loading, setLoading] = useState(false)
  const [calendarError, setCalendarError] = useState<string | null>(null)
  const [modal, setModal] = useState<ModalType>("NONE")

  const [modalError, setModalError] = useState<string | null>(null)

  // Filter state
  const [showCustody, setShowCustody] = useState(true)
  const [showGoogle, setShowGoogle] = useState(true)
  const [showImported, setShowImported] = useState(true)

  // Custody popover + modal form state
  const [eventDetail, setEventDetail] = useState<EventDetail | null>(null)
  const [isDark, setIsDark] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)")
    setIsDark(mq.matches)
    const handler = (e: MediaQueryListEvent) => setIsDark(e.matches)
    mq.addEventListener("change", handler)
    return () => mq.removeEventListener("change", handler)
  }, [])

  const [openCustodyId, setOpenCustodyId] = useState<string | null>(null)
  const [cStart, setCStart] = useState("")
  const [cStartsWith, setCStartsWith] = useState<CustodyLocation>("WITH_US")
  const [cChild, setCChild] = useState("")
  const custodyChildren = features?.custodyChildren ?? []
  const otherLabel = withOtherLabel(t, features?.custodyOtherHome)
  const [cPattern, setCPattern] = useState<"ALTERNATING_WEEKS" | "SPLIT_4_3">("ALTERNATING_WEEKS")
  const [cRecurring, setCRecurring] = useState(true)
  const [cUntil, setCUntil] = useState("")
  const [cConflictPending, setCConflictPending] = useState(false)

  const closeModal = () => {
    setModal("NONE")
    setModalError(null)
    setOpenCustodyId(null)
    setCConflictPending(false)
  }

  useEffect(() => {
    if (status === "authenticated") {
      fetchEvents()
    }
  }, [currentDate, status])

  const fetchEvents = async () => {
    setLoading(true)
    setCalendarError(null)
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const timeMin = new Date(year, month - 1, 20).toISOString()
    const timeMax = new Date(year, month + 1, 10).toISOString()

    try {
      const res = await fetch(`/api/calendar/events?timeMin=${timeMin}&timeMax=${timeMax}`)
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setEvents({
        googleEvents: data.googleEvents ?? [],
        custodyEntries: data.custodyEntries ?? [],
        calendarSyncCount: data.calendarSyncCount ?? 0,
        importedEvents: data.importedEvents ?? [],
      })
    } catch (err: unknown) {
      console.error(err)
      setCalendarError(err instanceof Error ? err.message : "Failed to load calendar events.")
    } finally {
      setLoading(false)
    }
  }

  const daysInMonth = (year: number, month: number) =>
    new Date(year, month + 1, 0).getDate()
  // Returns 0=Mon … 6=Sun offset so the grid starts on Monday
  const firstDayOfMonth = (year: number, month: number) =>
    (new Date(year, month, 1).getDay() + 6) % 7

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const todayStr = new Date().toDateString()

  const prevMonthDays = Array.from({ length: firstDayOfMonth(year, month) }, (_, i) => {
    const d = new Date(year, month, 0)
    d.setDate(d.getDate() - (firstDayOfMonth(year, month) - 1 - i))
    return { date: d, isCurrentMonth: false }
  })

  const currentMonthDays = Array.from({ length: daysInMonth(year, month) }, (_, i) => ({
    date: new Date(year, month, i + 1),
    isCurrentMonth: true,
  }))

  const totalDays = [...prevMonthDays, ...currentMonthDays]
  const remainingDays = 42 - totalDays.length
  const nextMonthDays = Array.from({ length: remainingDays }, (_, i) => ({
    date: new Date(year, month + 1, i + 1),
    isCurrentMonth: false,
  }))

  const allDays = [...totalDays, ...nextMonthDays]

  const nextMonth = () => { setOpenCustodyId(null); setCurrentDate(new Date(year, month + 1, 1)) }
  const prevMonth = () => { setOpenCustodyId(null); setCurrentDate(new Date(year, month - 1, 1)) }

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] // kept as keys for layout; days are locale-agnostic abbreviations

  const getEventsForDay = (date: Date) => {
    const dStr = date.toDateString()

    const google = events.googleEvents.filter((e) => {
      const start = e.start?.dateTime || e.start?.date
      return start ? new Date(start).toDateString() === dStr : false
    })

    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
    const custody = events.custodyEntries.filter((c) => c.date === dateStr)

    const imported = events.importedEvents.filter((e) => {
      if (e.allDay) return e.start <= dateStr && e.end > dateStr
      return new Date(e.start).toDateString() === dStr
    })

    return {
      google: showGoogle ? google : [],
      custody: showCustody && custodyOn ? custody : [],
      imported: showImported ? imported : [],
    }
  }

  if (status === "loading") return null
  if (status === "unauthenticated") return <div style={{ padding: "2rem" }}>{t.calendar.signInRequired}</div>

  return (
    <Page width="wide">
      {/* Header */}
      <header className={styles.calendarHeader}>
        <div className={styles.headerLeft}>
          <h1 className={styles.monthTitle}>
            {currentDate.toLocaleString("default", { month: "long", year: "numeric" })}
          </h1>
          {custodyOn && <Button variant="secondary" size="sm" iconOnly
            onClick={() => {
              const today = new Date().toISOString().split("T")[0]
              const sixMonths = new Date(new Date().setMonth(new Date().getMonth() + 6)).toISOString().split("T")[0]
              setCStart(today)
              setCStartsWith("WITH_US")
              setCChild(custodyChildren[0] ?? "")
              setCPattern("ALTERNATING_WEEKS")
              setCRecurring(true)
              setCUntil(sixMonths)
              setCConflictPending(false)
              setOpenCustodyId(null)
              setModalError(null)
              setModal("CUSTODY")
            }}
            aria-label={t.calendar.custodyModalTitle}
          >
            <Plus size={16} />
          </Button>}
        </div>
        <div className={styles.headerControls}>
          <Button variant="secondary" size="sm" iconOnly onClick={prevMonth} aria-label="Previous month">
            <ChevronLeft size={16} />
          </Button>
          <Button variant="secondary" size="sm" onClick={() => setCurrentDate(new Date())}>
            {t.calendar.today}
          </Button>
          <Button variant="secondary" size="sm" iconOnly onClick={nextMonth} aria-label="Next month">
            <ChevronRight size={16} />
          </Button>
          {loading && <span className={styles.loadingIndicator}>{t.calendar.updating}</span>}
        </div>
      </header>

      {/* Filters */}
      <div className={styles.filterBar}>
        <span className={styles.filterLabel}>{t.calendar.showLabel}</span>
        {custodyOn && (
          <button
            className={`${styles.filterBtn} ${styles.filterCustody} ${showCustody ? styles.filterBtnActive : ""}`}
            onClick={() => setShowCustody((v) => !v)}
          >
            <Baby size={12} strokeWidth={2} />
            {t.calendar.filterCustody}
          </button>
        )}
        <button
          className={`${styles.filterBtn} ${styles.filterGoogle} ${showGoogle ? styles.filterBtnActive : ""}`}
          onClick={() => setShowGoogle((v) => !v)}
        >
          {t.calendar.filterGoogle}
        </button>
        {events.importedEvents.length > 0 && (
          <button
            className={`${styles.filterBtn} ${styles.filterImported} ${showImported ? styles.filterBtnActive : ""}`}
            onClick={() => setShowImported((v) => !v)}
          >
            <Link2 size={12} strokeWidth={2} />
            {t.calendar.filterImported}
          </button>
        )}
      </div>

      {/* No Calendars Prompt */}
      {events.calendarSyncCount === 0 && !loading && (
        <div className={styles.noCalendarsPrompt}>
          {t.calendar.noCalendarsSelected}{" "}
          <Link href="/settings" className={styles.noCalendarsLink}>
            {t.calendar.goToSettings}
          </Link>{" "}
          {t.calendar.toChooseCalendars}
        </div>
      )}

      {/* Error banner */}
      {calendarError && (
        <div className={styles.errorBanner}>
          <span>{t.calendar.couldNotLoad} {calendarError}</span>
          <Button variant="secondary" size="sm" onClick={fetchEvents}>{t.calendar.retry}</Button>
        </div>
      )}

      {/* Calendar Grid */}
      <div className={styles.calendarScrollWrapper}>
      <div className={styles.calendarGrid}>
        {weekdays.map((day) => (
          <div key={day} className={styles.weekdayHeader}>
            {day}
          </div>
        ))}

        {allDays.map((dayObj, i) => {
          const dayEvents = getEventsForDay(dayObj.date)
          const isToday = dayObj.isCurrentMonth && dayObj.date.toDateString() === todayStr

          return (
            <div
              key={i}
              className={[
                styles.dayCell,
                !dayObj.isCurrentMonth ? styles.notCurrentMonth : "",
                isToday ? styles.today : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <span className={styles.dayNumber}>
                {isToday ? (
                  <span className={styles.todayBadge}>{dayObj.date.getDate()}</span>
                ) : (
                  dayObj.date.getDate()
                )}
              </span>

              {dayEvents.custody.map((c) => {
                const spanPos = getCustodySpanPos(dayObj.date, c, events.custodyEntries)
                const spanClass = spanPos === "single" ? "" : spanPos === "start" ? styles.eventSpanStart : spanPos === "end" ? styles.eventSpanEnd : styles.eventSpanMiddle
                return (
                  <CustodyPill
                    key={c.id}
                    entry={c}
                    isOpen={openCustodyId === c.id}
                    onToggle={() => setOpenCustodyId(openCustodyId === c.id ? null : c.id)}
                    onClose={() => setOpenCustodyId(null)}
                    onSave={fetchEvents}
                    spanClass={spanClass}
                  />
                )
              })}

              {dayEvents.google.map((e, idx) => (
                <div
                  key={idx}
                  className={`${styles.eventItem} ${styles.googleEvent}`}
                  data-tooltip={googleEventTooltip(e, t.calendar.allDay)}
                  onClick={() => setEventDetail({ summary: e.summary ?? "", timeLabel: googleEventTooltip(e, t.calendar.allDay), calendarName: e.calendarName ?? undefined })}
                >
                  <span>{e.summary}</span>
                </div>
              ))}

              {dayEvents.imported.map((e, idx) => (
                <div
                  key={idx}
                  className={`${styles.eventItem} ${styles.importedEvent}`}
                  style={isDark ? { borderLeft: `3px solid ${e.calendarColor}` } : { backgroundColor: e.calendarColor }}
                  data-tooltip={`${e.allDay ? t.calendar.allDay : new Date(e.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}${e.calendarName ? " · " + e.calendarName : ""}`}
                  onClick={() => setEventDetail({ summary: e.summary, timeLabel: e.allDay ? t.calendar.allDay : new Date(e.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }), calendarName: e.calendarName, color: e.calendarColor })}
                >
                  <Link2 size={10} strokeWidth={2} />
                  <span>{e.summary}</span>
                </div>
              ))}
            </div>
          )
        })}
      </div>
      </div>

      {/* Event detail modal */}
      {eventDetail && (
        <div className={styles.eventModalBackdrop} onClick={() => setEventDetail(null)}>
          <div className={styles.eventModal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.eventModalHeader}>
              {eventDetail.color && <span className={styles.eventModalDot} style={{ background: eventDetail.color }} />}
              <span className={styles.eventModalTitle}>{eventDetail.summary}</span>
            </div>
            <div className={styles.eventModalMeta}>{eventDetail.timeLabel}</div>
            {eventDetail.calendarName && (
              <div className={styles.eventModalMeta}>{eventDetail.calendarName}</div>
            )}
            <Button variant="secondary" onClick={() => setEventDetail(null)}>{t.calendar.close}</Button>
          </div>
        </div>
      )}

      {/* Custody Modal */}
      {modal === "CUSTODY" && (
        <div className={styles.modalBackdrop} onClick={closeModal}>
          <form
            className={styles.modalContent}
            onSubmit={async (e) => {
              e.preventDefault()
              setModalError(null)
              try {
                const res = await fetch("/api/calendar/custody", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    personName: cChild,
                    startDate: cStart,
                    startsWith: cStartsWith,
                    pattern: cPattern,
                    recurring: cRecurring,
                    until: cRecurring ? cUntil : cStart,
                    force: cConflictPending,
                  }),
                })
                const data = await res.json()
                if (res.status === 409 && data.conflict) {
                  setCConflictPending(true)
                  return
                }
                if (!res.ok) throw new Error(data.error ?? "Failed to save")
                closeModal()
                fetchEvents()
              } catch (err: unknown) {
                setModalError(err instanceof Error ? err.message : "Failed to save")
              }
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>{t.calendar.custodyModalTitle}</h2>

            {custodyChildren.length === 0 && <p className={styles.modalError}>{t.calendar.noCustodyChildren}</p>}
            {custodyChildren.length > 1 && (
              <div className={styles.formGroup}>
                <label htmlFor="cChild">{t.calendar.child}</label>
                <select id="cChild" value={cChild} onChange={(e) => { setCChild(e.target.value); setCConflictPending(false) }}>
                  {custodyChildren.map((name) => <option key={name} value={name}>{name}</option>)}
                </select>
              </div>
            )}

            <div className={styles.formGroup}>
              <label htmlFor="cStart">{t.calendar.firstNight}</label>
              <input
                id="cStart"
                type="date"
                value={cStart}
                onChange={(e) => { setCStart(e.target.value); setCConflictPending(false) }}
                required
              />
            </div>

            {!(cRecurring && cPattern === "SPLIT_4_3") && (
              <div className={styles.formGroup}>
                <label>{t.calendar.sleepsAt.replace("{name}", cChild || "?")}</label>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={() => setCStartsWith("WITH_US")}
                    style={{
                      flex: 1,
                      padding: "8px",
                      borderRadius: "6px",
                      border: cStartsWith === "WITH_US" ? "2px solid var(--primary)" : "1px solid var(--border)",
                      background: cStartsWith === "WITH_US" ? "var(--accent-soft)" : "transparent",
                      fontWeight: cStartsWith === "WITH_US" ? 700 : 500,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      fontSize: "0.875rem",
                    }}
                  >
                    {t.calendar.withUs}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCStartsWith("WITH_OTHER")}
                    style={{
                      flex: 1,
                      padding: "8px",
                      borderRadius: "6px",
                      border: cStartsWith === "WITH_OTHER" ? "2px solid var(--primary)" : "1px solid var(--border)",
                      background: cStartsWith === "WITH_OTHER" ? "var(--accent-soft)" : "transparent",
                      fontWeight: cStartsWith === "WITH_OTHER" ? 700 : 500,
                      cursor: "pointer",
                      fontFamily: "inherit",
                      fontSize: "0.875rem",
                    }}
                  >
                    {otherLabel}
                  </button>
                </div>
              </div>
            )}

            <div className={styles.formGroup}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label style={{ marginBottom: 0 }}>{t.calendar.recurring}</label>
                <button
                  type="button"
                  onClick={() => setCRecurring(!cRecurring)}
                  style={{
                    width: "36px",
                    height: "20px",
                    borderRadius: "10px",
                    border: "none",
                    background: cRecurring ? "var(--primary)" : "var(--border)",
                    cursor: "pointer",
                    position: "relative",
                    transition: "background 150ms",
                  }}
                  aria-label={t.calendar.recurring}
                >
                  <span style={{
                    position: "absolute",
                    top: "2px",
                    left: cRecurring ? "calc(100% - 18px)" : "2px",
                    width: "16px",
                    height: "16px",
                    borderRadius: "50%",
                    background: "white",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    transition: "left 150ms",
                  }} />
                </button>
              </div>
              {cRecurring && (
                <>
                  <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                    <button
                      type="button"
                      onClick={() => setCPattern("ALTERNATING_WEEKS")}
                      style={{
                        flex: 1,
                        padding: "8px",
                        borderRadius: "6px",
                        border: cPattern === "ALTERNATING_WEEKS" ? "2px solid var(--primary)" : "1px solid var(--border)",
                        background: cPattern === "ALTERNATING_WEEKS" ? "var(--accent-soft)" : "transparent",
                        fontWeight: cPattern === "ALTERNATING_WEEKS" ? 700 : 500,
                        cursor: "pointer",
                        fontFamily: "inherit",
                        fontSize: "0.875rem",
                      }}
                    >
                      {t.calendar.patternAlternatingWeeks}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCPattern("SPLIT_4_3")}
                      style={{
                        flex: 1,
                        padding: "8px",
                        borderRadius: "6px",
                        border: cPattern === "SPLIT_4_3" ? "2px solid var(--primary)" : "1px solid var(--border)",
                        background: cPattern === "SPLIT_4_3" ? "var(--accent-soft)" : "transparent",
                        fontWeight: cPattern === "SPLIT_4_3" ? 700 : 500,
                        cursor: "pointer",
                        fontFamily: "inherit",
                        fontSize: "0.875rem",
                      }}
                    >
                      {t.calendar.patternSplit43}
                    </button>
                  </div>
                  <p style={{ fontSize: "0.75rem", color: "var(--secondary)", margin: "4px 0 0" }}>
                    {cPattern === "SPLIT_4_3" ? t.calendar.split43Description.replace("{other}", otherLabel) : t.calendar.alternatingWeeks}
                  </p>
                </>
              )}
            </div>

            {cRecurring && (
              <div className={styles.formGroup}>
                <label htmlFor="cUntil">{t.calendar.until}</label>
                <input
                  id="cUntil"
                  type="date"
                  value={cUntil}
                  onChange={(e) => setCUntil(e.target.value)}
                  required
                />
                {cStart && cUntil && (
                  <p style={{ fontSize: "0.75rem", color: "var(--secondary)", margin: "4px 0 0" }}>
                    {t.calendar.weeksOfSchedulePrefix}{Math.round((new Date(cUntil).getTime() - new Date(cStart).getTime()) / (7 * 24 * 60 * 60 * 1000))}{t.calendar.weeksOfScheduleSuffix}
                  </p>
                )}
              </div>
            )}

            {cConflictPending && (
              <p className={styles.modalError} style={{ background: "var(--warning-soft, #fff8e1)", borderColor: "var(--warning, #f59e0b)", color: "var(--warning-text, #92400e)" }}>
                {t.calendar.conflictWarning}
              </p>
            )}
            {modalError && <p className={styles.modalError}>{modalError}</p>}

            <div className={styles.modalActions}>
              <Button variant="secondary" onClick={closeModal}>
                {t.calendar.cancel}
              </Button>
              <Button type="submit" variant={cConflictPending ? "danger" : "primary"}>
                {cConflictPending ? t.calendar.overwrite : t.calendar.saveSchedule}
              </Button>
            </div>
          </form>
        </div>
      )}
    </Page>
  )
}

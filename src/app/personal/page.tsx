// src/app/personal/page.tsx
// Start page of the area "Personal": write down a thought, the next todos, the next trip with
// receipt scan, and what still needs billing. Everything here belongs to the signed-in user only.
"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { Lock, Plus, ScanText } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Page } from "@/components/ui/Page"
import { PageHeader } from "@/components/ui/PageHeader"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { daysUntil, defaultExpenseDate, formatMoney, tripTiming, tripsAtAGlance, type TripReceipt, type TripSummary } from "@/lib/travelTypes"
import { EditTodoModal } from "../thoughts/EditTodoModal"
import { ThoughtComposer } from "../thoughts/ThoughtComposer"
import { TodoRow } from "../thoughts/TodoRow"
import { compareTodos, useTodos, type Todo, type TodoForm } from "../thoughts/todos"
import { ExpenseModal, type ExpenseFormData } from "../travel/ExpenseModal"
import { RECEIPT_ACCEPT, api, attachReceipts, createExpense, formatRange, todayIso } from "../travel/travelClient"
import styles from "./personal.module.css"

const NEXT_TODOS = 5

export default function PersonalPage() {
  const { status } = useSession()
  const { t } = useTranslation()
  const tp = t.personal
  const { todos, setTodos, fetchTodos, toggleDone, saveTodo, removeTodo } = useTodos()
  const [ready, setReady] = useState(false)
  const [added, setAdded] = useState<Todo[]>([])
  const [error, setError] = useState("")
  const [editing, setEditing] = useState<Todo | null>(null)

  useEffect(() => {
    if (status === "authenticated") fetchTodos().finally(() => setReady(true))
  }, [status, fetchTodos])

  // A ticked item stays for a moment (useTodos), so it isn't filtered out here
  const open = [...todos].sort(compareTodos)
  const more = open.length - NEXT_TODOS

  const save = async (form: TodoForm) => {
    if (!editing) return
    const updated = await saveTodo(editing.id, form)
    setAdded((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
    setEditing(null)
  }
  const remove = async () => {
    if (!editing) return
    await removeTodo(editing.id)
    setAdded((prev) => prev.filter((x) => x.id !== editing.id))
    setEditing(null)
  }

  return (
    <Page width="wide">
      <div>
        <PageHeader title={t.nav.personal} />
        <p className={styles.private}><Lock size={13} strokeWidth={2.25} /> {tp.privateHint}</p>
      </div>

      <div className={styles.columns}>
        <div className={styles.column}>
          <ThoughtComposer added={added} onDismiss={() => setAdded([])} error={error} onError={setError}
            onAdded={(list) => {
              setTodos((prev) => [...list, ...prev])
              setAdded(list)
            }} />

          {ready && (
            <section className={styles.card}>
              <div className={styles.titleRow}>
                <h2 className={styles.title}>{tp.next}</h2>
                <Link href="/thoughts" className={styles.more}>{tp.allThoughts}</Link>
              </div>
              {open.length === 0 && <p className={styles.quiet}>{t.thoughts.empty}</p>}
              <div className={styles.rows}>
                {open.slice(0, NEXT_TODOS).map((todo) => <TodoRow key={todo.id} todo={todo} onToggle={toggleDone} onEdit={setEditing} />)}
              </div>
              {more > 0 && <Link href="/thoughts" className={styles.moreBelow}>{tp.moreThoughts.replace("{n}", String(more))}</Link>}
            </section>
          )}
        </div>

        <div className={styles.column}>{status === "authenticated" && <Trips />}</div>
      </div>

      {editing && (
        <EditTodoModal todo={editing} categories={[...new Set(todos.map((x) => x.category))].sort((a, b) => a.localeCompare(b))}
          onSave={save} onDelete={remove} onClose={() => setEditing(null)} />
      )}
    </Page>
  )
}

function Trips() {
  const { t, lang } = useTranslation()
  const tp = t.personal
  const tr = t.travel
  const router = useRouter()
  const [trips, setTrips] = useState<TripSummary[] | null>(null)
  const [inbox, setInbox] = useState(0)
  const [error, setError] = useState("")
  const [scan, setScan] = useState<File | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    api<{ trips: TripSummary[] }>("/api/trips").then((d) => setTrips(d.trips)).catch(() => setError(tr.failedLoad))
    api<{ receipts: TripReceipt[] }>("/api/receipts").then((d) => setInbox(d.receipts.length)).catch(() => {})
  }, [tr.failedLoad])

  if (!trips) return error ? <p className={styles.error}>{error}</p> : null

  const today = todayIso()
  const { next, unbilled } = tripsAtAGlance(trips, today)
  const isOn = !!next && tripTiming(next, today) === "current"
  const inDays = next && !isOn ? new Intl.RelativeTimeFormat(lang, { numeric: "auto" }).format(daysUntil(next.startDate, today), "day") : null

  const saveExpense = async (form: ExpenseFormData, files: File[]) => {
    if (!next) return
    const failed = await attachReceipts(await createExpense(next.id, form), files, tr.uploadFailed)
    setScan(null)
    if (failed.length) setError(`${tr.uploadFailed} — ${failed.join("; ")}`)
    else router.push(`/travel/${next.id}`)
  }

  return (
    <>
      <section className={styles.card}>
        <div className={styles.titleRow}>
          <h2 className={styles.title}>{isOn ? tp.currentTrip : tp.nextTrip}</h2>
          <Link href="/travel" className={styles.more}>{tp.allTrips}</Link>
        </div>
        {next ? (
          <>
            <Link href={`/travel/${next.id}`} className={styles.trip}>
              <span className={styles.destination}>{next.destination}</span>
              <span className={styles.quiet}>{formatRange(next.startDate, next.endDate, lang)}{inDays ? ` · ${inDays}` : ""}</span>
            </Link>
            <input ref={fileInput} type="file" hidden accept={RECEIPT_ACCEPT}
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = "" // the same file can be picked again
                setError("")
                if (file) setScan(file)
              }} />
            <Button icon={<ScanText size={15} />} onClick={() => fileInput.current?.click()}>{tr.scanReceipt}</Button>
          </>
        ) : (
          <>
            <p className={`${styles.quiet} ${styles.noTrip}`}>{tp.noTrip}</p>
            <Button href="/travel" icon={<Plus size={15} />}>{tp.newTrip}</Button>
          </>
        )}
        {error && <p className={styles.error}>{error}</p>}
      </section>

      {(unbilled.length > 0 || inbox > 0) && (
        <section className={styles.card}>
          <h2 className={styles.title}>{tp.unbilled}</h2>
          <div className={styles.rows}>
            {unbilled.map((trip) => (
              <Link key={trip.id} href={`/travel/${trip.id}`} className={styles.bill}>
                <span className={styles.billName}>
                  {trip.destination}
                  <span className={styles.quiet}>{formatRange(trip.startDate, trip.endDate, lang)}</span>
                </span>
                <span className={styles.money}>
                  {trip.totals.filter((x) => x.privateCents > 0).map((x) => <span key={x.currency}>{formatMoney(x.privateCents, x.currency, lang)}</span>)}
                </span>
              </Link>
            ))}
            {inbox > 0 && <Link href="/travel" className={styles.bill}>{tp.inbox.replace("{n}", String(inbox))}</Link>}
          </div>
        </section>
      )}

      {scan && next && (
        <ExpenseModal defaultDate={defaultExpenseDate(next, today)} defaultCurrency="EUR" scanSource={{ file: scan }} onSave={saveExpense} onClose={() => setScan(null)} />
      )}
    </>
  )
}

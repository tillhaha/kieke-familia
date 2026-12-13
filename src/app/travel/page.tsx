// src/app/travel/page.tsx
// Private list of the user's business trips: Now / Upcoming / Past with totals and billing state.
"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { FileText, Plane, Plus, Trash2 } from "lucide-react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { Page } from "@/components/ui/Page"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { EmptyState } from "@/components/ui/EmptyState"
import { formatMoney, tripTiming, type TripDetail, type TripReceipt, type TripSummary } from "@/lib/travelTypes"
import { TripModal, type TripFormData } from "./TripModal"
import { api, formatRange, suggestionText, todayIso } from "./travelClient"
import { ShareGuide } from "./ShareGuide"
import styles from "./travel.module.css"

export default function TravelPage() {
  const { status } = useSession()
  const { t, lang } = useTranslation()
  const tr = t.travel
  const router = useRouter()
  const [trips, setTrips] = useState<TripSummary[] | null>(null)
  const [error, setError] = useState("")
  const [creating, setCreating] = useState(false)
  const [inbox, setInbox] = useState<TripReceipt[]>([])
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (status !== "authenticated") return
    let active = true
    Promise.all([api<{ trips: TripSummary[] }>("/api/trips"), api<{ receipts: TripReceipt[] }>("/api/receipts")])
      .then(([t, r]) => { if (active) { setTrips(t.trips); setInbox(r.receipts) } })
      .catch((e) => { if (active) setError(e instanceof Error ? e.message : tr.failedLoad) })
    return () => { active = false }
  }, [status, tr.failedLoad, reloadKey])

  async function assignReceipt(receiptId: string, tripId: string) {
    try {
      await api(`/api/receipts/${receiptId}`, { method: "PATCH", body: { tripId } })
    } catch (e) {
      setError(e instanceof Error ? e.message : tr.failedSave)
    }
    setReloadKey((k) => k + 1)
  }

  async function deleteReceipt(receiptId: string) {
    if (!confirm(tr.deleteReceiptConfirm)) return
    try {
      await api(`/api/receipts/${receiptId}`, { method: "DELETE" })
    } catch (e) {
      setError(e instanceof Error ? e.message : tr.failedSave)
    }
    setReloadKey((k) => k + 1)
  }

  async function create(form: TripFormData) {
    const data = await api<{ trip: TripDetail }>("/api/trips", { method: "POST", body: form })
    router.push(`/travel/${data.trip.id}`)
  }

  const today = todayIso()
  const groups = (["current", "upcoming", "past"] as const).map((key) => {
    const list = (trips ?? []).filter((trip) => tripTiming(trip, today) === key)
    // Upcoming: next first; Now/Past: most recent first (API sorts by start desc)
    return { key, list: key === "upcoming" ? [...list].reverse() : list }
  })

  return (
    <Page width="narrow">
      <PageHeader
        title={tr.title}
        actions={<Button variant="primary" icon={<Plus size={16} />} onClick={() => setCreating(true)}>{tr.newTrip}</Button>}
      />

      {error && <p className={styles.pageError}>{error}</p>}

      {inbox.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>{tr.inboxTitle}</h2>
          <div className={styles.list}>
            {inbox.map((r) => (
              <div key={r.id} className={styles.receiptRow}>
                <FileText size={16} />
                <div className={styles.receiptInfo}>
                  <a href={`/api/receipts/${r.id}/file`} target="_blank" rel="noreferrer" className={styles.receiptName}>{r.fileName}</a>
                  {suggestionText(r.extracted, lang) && <span className={styles.receiptSuggestion}>{suggestionText(r.extracted, lang)}</span>}
                </div>
                {trips && trips.length > 0 && (
                  <select className={styles.select} value="" aria-label={tr.assignToTrip}
                    onChange={(e) => { if (e.target.value) void assignReceipt(r.id, e.target.value) }}>
                    <option value="">{tr.assignToTrip}</option>
                    {trips.map((trip) => (
                      <option key={trip.id} value={trip.id}>{trip.destination} · {formatRange(trip.startDate, trip.endDate, lang)}</option>
                    ))}
                  </select>
                )}
                <Button iconOnly size="sm" variant="ghost" aria-label={tr.deleteReceipt} onClick={() => void deleteReceipt(r.id)}>
                  <Trash2 size={14} />
                </Button>
              </div>
            ))}
          </div>
        </section>
      )}

      {trips && trips.length === 0 && (
        <EmptyState icon={<Plane size={28} />}>{tr.noTrips}</EmptyState>
      )}

      {groups.map(({ key, list }) => list.length > 0 && (
        <section key={key} className={styles.section}>
          <h2 className={styles.sectionTitle}>{tr[key]}</h2>
          {list.map((trip) => (
            <Link key={trip.id} href={`/travel/${trip.id}`} className={styles.tripCard}>
              <div className={styles.tripMain}>
                <span className={styles.tripName}>{trip.destination}</span>
                <span className={styles.tripMeta}>
                  {formatRange(trip.startDate, trip.endDate, lang)}
                  {trip.purpose ? ` · ${trip.purpose}` : ""}
                </span>
                <span className={styles.tripMeta}>
                  {tr.expenseCount.replace("{n}", String(trip.expenseCount))} · {tr.receiptCount.replace("{n}", String(trip.receiptCount))}
                </span>
              </div>
              <div className={styles.tripSide}>
                {trip.totals.map((total) => (
                  <span key={total.currency} className={styles.money}>{formatMoney(total.totalCents, total.currency, lang)}</span>
                ))}
                {trip.billing !== "OPEN" && (
                  <span className={`${styles.billingBadge} ${styles[`billing${trip.billing}`]}`}>{tr[`billing${trip.billing}`]}</span>
                )}
              </div>
            </Link>
          ))}
        </section>
      ))}

      {trips && <ShareGuide />}

      {creating && <TripModal onSave={create} onClose={() => setCreating(false)} />}
    </Page>
  )
}

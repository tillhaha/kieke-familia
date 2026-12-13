// src/app/travel/[id]/page.tsx
// One business trip: details, billing state, totals, expenses (with receipts) and loose receipts.
"use client"

import { use, useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { ArrowLeft, FileText, Paperclip, Pencil, Plus, ScanText, Trash2, Upload } from "lucide-react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { Page } from "@/components/ui/Page"
import { PageHeader } from "@/components/ui/PageHeader"
import { Button } from "@/components/ui/Button"
import { FilterPill } from "@/components/ui/FilterPill"
import { EmptyState } from "@/components/ui/EmptyState"
import { TRIP_BILLING, formatMoney, type TripDetail, type TripExpense, type TripBilling } from "@/lib/travelTypes"
import { TripModal, type TripFormData } from "../TripModal"
import { ExpenseModal, type ExpenseFormData, type ScanSource } from "../ExpenseModal"
import { CATEGORY_ICONS, api, formatDay, formatRange, suggestionText, todayIso, uploadReceipt } from "../travelClient"
import styles from "../travel.module.css"

export default function TripPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { status } = useSession()
  const { t, lang } = useTranslation()
  const tr = t.travel
  const router = useRouter()
  const [trip, setTrip] = useState<TripDetail | null>(null)
  const [error, setError] = useState("")
  const [editingTrip, setEditingTrip] = useState(false)
  const [expenseModal, setExpenseModal] = useState<TripExpense | "new" | null>(null)
  const [uploading, setUploading] = useState(false)
  // Receipt the new-expense modal reads first (from "Scan receipt" or a loose receipt)
  const [scanSource, setScanSource] = useState<ScanSource | undefined>()
  const fileInput = useRef<HTMLInputElement>(null)
  const scanInput = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    try {
      const data = await api<{ trip: TripDetail }>(`/api/trips/${id}`)
      setTrip(data.trip)
      setError("")
    } catch (e) {
      setError(e instanceof Error ? e.message : tr.failedLoad)
    }
  }, [id, tr.failedLoad])

  useEffect(() => {
    if (status !== "authenticated") return
    let active = true
    api<{ trip: TripDetail }>(`/api/trips/${id}`)
      .then((data) => { if (active) setTrip(data.trip) })
      .catch((e) => { if (active) setError(e instanceof Error ? e.message : tr.failedLoad) })
    return () => { active = false }
  }, [status, id, tr.failedLoad])

  // Keep the open expense modal in sync with reloaded data (e.g. after deleting a receipt)
  const openExpense = expenseModal && expenseModal !== "new"
    ? trip?.expenses.find((e) => e.id === expenseModal.id) ?? expenseModal
    : null

  async function saveTrip(form: TripFormData) {
    await api(`/api/trips/${id}`, { method: "PATCH", body: form })
    setEditingTrip(false)
    await load()
  }

  async function deleteTrip() {
    await api(`/api/trips/${id}`, { method: "DELETE" })
    router.push("/travel")
  }

  async function setBilling(billing: TripBilling) {
    if (!trip || trip.billing === billing) return
    setTrip({ ...trip, billing })
    try {
      await api(`/api/trips/${id}`, { method: "PATCH", body: { billing } })
    } catch (e) {
      setError(e instanceof Error ? e.message : tr.failedSave)
      await load()
    }
  }

  async function saveExpense(form: ExpenseFormData, files: File[]) {
    let expenseId: string
    if (openExpense) {
      await api(`/api/trip-expenses/${openExpense.id}`, { method: "PATCH", body: form })
      expenseId = openExpense.id
    } else {
      const data = await api<{ expense: TripExpense }>(`/api/trips/${id}/expenses`, { method: "POST", body: form })
      expenseId = data.expense.id
      // An already uploaded receipt the expense was created from belongs to it now
      if (scanSource && "receiptId" in scanSource) {
        await api(`/api/receipts/${scanSource.receiptId}`, { method: "PATCH", body: { expenseId } }).catch(() => {})
      }
    }
    const failed: string[] = []
    for (const file of files) {
      try {
        await uploadReceipt(file, { expenseId })
      } catch (e) {
        failed.push(`${file.name}: ${e instanceof Error ? e.message : tr.uploadFailed}`)
      }
    }
    closeExpenseModal()
    await load()
    if (failed.length) setError(`${tr.uploadFailed} — ${failed.join("; ")}`)
  }

  function closeExpenseModal() {
    setExpenseModal(null)
    setScanSource(undefined)
  }

  function openScan(source: ScanSource) {
    setScanSource(source)
    setExpenseModal("new")
  }

  async function deleteExpense() {
    if (!openExpense) return
    await api(`/api/trip-expenses/${openExpense.id}`, { method: "DELETE" })
    closeExpenseModal()
    await load()
  }

  async function deleteReceipt(receiptId: string) {
    try {
      await api(`/api/receipts/${receiptId}`, { method: "DELETE" })
    } catch (e) {
      setError(e instanceof Error ? e.message : tr.failedSave)
    }
    await load()
  }

  async function assignReceipt(receiptId: string, expenseId: string) {
    try {
      await api(`/api/receipts/${receiptId}`, { method: "PATCH", body: { expenseId } })
    } catch (e) {
      setError(e instanceof Error ? e.message : tr.failedSave)
    }
    await load()
  }

  async function uploadLoose(files: File[]) {
    if (!files.length) return
    setUploading(true)
    setError("")
    const failed: string[] = []
    for (const file of files) {
      try {
        await uploadReceipt(file, { tripId: id })
      } catch (e) {
        failed.push(`${file.name}: ${e instanceof Error ? e.message : tr.uploadFailed}`)
      }
    }
    setUploading(false)
    await load()
    if (failed.length) setError(`${tr.uploadFailed} — ${failed.join("; ")}`)
  }

  if (!trip) {
    return (
      <Page width="narrow">
        <Link href="/travel" className={styles.backLink}><ArrowLeft size={16} /> {tr.back}</Link>
        {error && <p className={styles.pageError}>{error}</p>}
      </Page>
    )
  }

  const today = todayIso()
  const defaultDate = today >= trip.startDate && today <= trip.endDate ? today : trip.startDate
  const looseReceipts = trip.receipts.filter((r) => !r.expenseId)
  const lastCurrency = trip.expenses.at(-1)?.currency ?? "EUR"

  return (
    <Page width="narrow">
      <Link href="/travel" className={styles.backLink}><ArrowLeft size={16} /> {tr.back}</Link>
      <PageHeader
        title={trip.destination}
        actions={<Button variant="secondary" size="sm" icon={<Pencil size={14} />} onClick={() => setEditingTrip(true)}>{tr.edit}</Button>}
      />

      <dl className={styles.metaList}>
        <dt>{tr.dates}</dt>
        <dd>{formatRange(trip.startDate, trip.endDate, lang)}</dd>
        {trip.purpose && <><dt>{tr.purpose}</dt><dd>{trip.purpose}</dd></>}
      </dl>

      <div className={styles.pills}>
        <span className={styles.pillsLabel}>{tr.billing}</span>
        {TRIP_BILLING.map((b) => (
          <FilterPill key={b} active={trip.billing === b} onClick={() => setBilling(b)}>{tr[`billing${b}`]}</FilterPill>
        ))}
      </div>

      {error && <p className={styles.pageError}>{error}</p>}

      {trip.totals.length > 0 && (
        <div className={styles.totals}>
          {trip.totals.map((total) => (
            <div key={total.currency} className={styles.totalBox}>
              <span className={styles.totalLabel}>{tr.total}{trip.totals.length > 1 ? ` ${total.currency}` : ""}</span>
              <span className={styles.totalValue}>{formatMoney(total.totalCents, total.currency, lang)}</span>
              <span className={styles.totalLabel}>{tr.toReimburse}: {formatMoney(total.privateCents, total.currency, lang)}</span>
            </div>
          ))}
        </div>
      )}

      <section className={styles.section}>
        <div className={styles.blockHeader}>
          <h2 className={styles.blockTitle}>{tr.expenses}</h2>
          <div className={styles.blockActions}>
            <input ref={scanInput} type="file" className={styles.hiddenInput}
              accept="application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif"
              onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; if (file) openScan({ file }) }} />
            <Button size="sm" variant="secondary" icon={<ScanText size={14} />} onClick={() => scanInput.current?.click()}>{tr.scanReceipt}</Button>
            <Button size="sm" variant="secondary" icon={<Plus size={14} />} onClick={() => setExpenseModal("new")}>{tr.addExpense}</Button>
          </div>
        </div>
        {trip.expenses.length === 0 ? (
          <EmptyState>{tr.noExpenses}</EmptyState>
        ) : (
          <div className={styles.list}>
            {trip.expenses.map((exp) => {
              const Icon = CATEGORY_ICONS[exp.category]
              return (
                <div key={exp.id} className={styles.row} role="button" tabIndex={0}
                  onClick={() => setExpenseModal(exp)}
                  onKeyDown={(e) => { if (e.key === "Enter") setExpenseModal(exp) }}>
                  <span className={styles.rowIcon} title={tr[`cat${exp.category}`]}><Icon size={18} /></span>
                  <div className={styles.rowMain}>
                    <span className={styles.rowTitle}>{exp.merchant || tr[`cat${exp.category}`]}</span>
                    <span className={styles.rowMeta}>
                      {formatDay(exp.date, lang)}{exp.merchant ? ` · ${tr[`cat${exp.category}`]}` : ""}{exp.note ? ` · ${exp.note}` : ""}
                    </span>
                  </div>
                  <div className={styles.rowSide}>
                    <span className={styles.money}>{formatMoney(exp.amountCents, exp.currency, lang)}</span>
                    {exp.paidWith === "COMPANY" && <span className={styles.companyTag}>{tr.paidCOMPANY}</span>}
                    {exp.receipts.map((r) => (
                      <a key={r.id} href={`/api/receipts/${r.id}/file`} target="_blank" rel="noreferrer"
                        className={styles.receiptLink} title={r.fileName} aria-label={r.fileName}
                        onClick={(e) => e.stopPropagation()}>
                        <Paperclip size={14} />
                      </a>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className={styles.section}>
        <div className={styles.blockHeader}>
          <h2 className={styles.blockTitle}>{tr.looseReceipts}</h2>
          <input ref={fileInput} type="file" multiple className={styles.hiddenInput}
            accept="application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif"
            onChange={(e) => { const picked = Array.from(e.target.files ?? []); e.target.value = ""; void uploadLoose(picked) }} />
          <Button size="sm" variant="secondary" icon={<Upload size={14} />} disabled={uploading} onClick={() => fileInput.current?.click()}>
            {uploading ? tr.uploading : tr.uploadReceipt}
          </Button>
        </div>
        {looseReceipts.length === 0 ? (
          <EmptyState>{tr.noLooseReceipts}</EmptyState>
        ) : (
          <div className={styles.list}>
            {looseReceipts.map((r) => (
              <div key={r.id} className={styles.receiptRow}>
                <FileText size={16} />
                <div className={styles.receiptInfo}>
                  <a href={`/api/receipts/${r.id}/file`} target="_blank" rel="noreferrer" className={styles.receiptName}>{r.fileName}</a>
                  {suggestionText(r.extracted, lang) && <span className={styles.receiptSuggestion}>{suggestionText(r.extracted, lang)}</span>}
                </div>
                {["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(r.mimeType) && (
                  <Button size="sm" variant="ghost" icon={<ScanText size={14} />} onClick={() => openScan({ receiptId: r.id, fileName: r.fileName, extracted: r.extracted })}>
                    {tr.createFromReceipt}
                  </Button>
                )}
                {trip.expenses.length > 0 && (
                  <select className={styles.select} value="" aria-label={tr.assignTo}
                    onChange={(e) => { if (e.target.value) void assignReceipt(r.id, e.target.value) }}>
                    <option value="">{tr.assignTo}</option>
                    {trip.expenses.map((exp) => (
                      <option key={exp.id} value={exp.id}>
                        {formatDay(exp.date, lang)} · {exp.merchant || tr[`cat${exp.category}`]} · {formatMoney(exp.amountCents, exp.currency, lang)}
                      </option>
                    ))}
                  </select>
                )}
                <Button iconOnly size="sm" variant="ghost" aria-label={tr.deleteReceipt}
                  onClick={() => { if (confirm(tr.deleteReceiptConfirm)) void deleteReceipt(r.id) }}>
                  <Trash2 size={14} />
                </Button>
              </div>
            ))}
          </div>
        )}
        <p className={styles.hint}>{tr.fileTypes}</p>
      </section>

      {editingTrip && <TripModal trip={trip} onSave={saveTrip} onDelete={deleteTrip} onClose={() => setEditingTrip(false)} />}
      {expenseModal && (
        <ExpenseModal
          key={openExpense?.id ?? "new"}
          expense={openExpense}
          defaultDate={defaultDate}
          defaultCurrency={lastCurrency}
          onSave={saveExpense}
          onDelete={openExpense ? deleteExpense : undefined}
          onDeleteReceipt={deleteReceipt}
          onClose={closeExpenseModal}
          scanSource={openExpense ? undefined : scanSource}
        />
      )}
    </Page>
  )
}

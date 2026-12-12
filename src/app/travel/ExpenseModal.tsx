// src/app/travel/ExpenseModal.tsx
// Create / edit an expense of a trip, with its receipts (upload attaches them to the expense).
"use client"

import { useEffect, useRef, useState } from "react"
import { Paperclip, Trash2 } from "lucide-react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { Button } from "@/components/ui/Button"
import {
  COMMON_CURRENCIES, EXPENSE_CATEGORIES, PAYMENT_METHODS, amountInputText, parseAmount,
  type ExpenseCategory, type PaymentMethod, type TripExpense,
} from "@/lib/travelTypes"
import styles from "./travel.module.css"

export type ExpenseFormData = {
  date: string
  amountCents: number
  currency: string
  category: ExpenseCategory
  merchant: string
  note: string
  paidWith: PaymentMethod
}

type Props = {
  expense?: TripExpense | null
  defaultDate: string
  defaultCurrency: string
  /** Saves and returns the expense id, so new files can be attached to it */
  onSave: (data: ExpenseFormData, files: File[]) => Promise<void>
  onDelete?: () => Promise<void>
  onDeleteReceipt?: (receiptId: string) => Promise<void>
  onClose: () => void
}

export function ExpenseModal({ expense, defaultDate, defaultCurrency, onSave, onDelete, onDeleteReceipt, onClose }: Props) {
  const { t, lang } = useTranslation()
  const tr = t.travel
  const [date, setDate] = useState(expense?.date ?? defaultDate)
  const [amount, setAmount] = useState(expense ? amountInputText(expense.amountCents, lang) : "")
  const [currency, setCurrency] = useState(expense?.currency ?? defaultCurrency)
  const [category, setCategory] = useState<ExpenseCategory>(expense?.category ?? "OTHER")
  const [paidWith, setPaidWith] = useState<PaymentMethod>(expense?.paidWith ?? "PRIVATE")
  const [merchant, setMerchant] = useState(expense?.merchant ?? "")
  const [note, setNote] = useState(expense?.note ?? "")
  const [files, setFiles] = useState<File[]>([])
  const [busy, setBusy] = useState<"save" | "delete" | null>(null)
  const [error, setError] = useState("")
  const fileInput = useRef<HTMLInputElement>(null)
  const currencies = COMMON_CURRENCIES.includes(currency as (typeof COMMON_CURRENCIES)[number])
    ? COMMON_CURRENCIES
    : [currency, ...COMMON_CURRENCIES]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  async function save() {
    const amountCents = parseAmount(amount)
    if (!amountCents) return setError(tr.amountInvalid)
    setBusy("save")
    setError("")
    try {
      await onSave({ date, amountCents, currency, category, merchant: merchant.trim(), note: note.trim(), paidWith }, files)
    } catch (e) {
      setError(e instanceof Error ? e.message : tr.failedSave)
      setBusy(null)
    }
  }

  async function remove() {
    if (!onDelete || !confirm(tr.deleteExpenseConfirm)) return
    setBusy("delete")
    try {
      await onDelete()
    } catch (e) {
      setError(e instanceof Error ? e.message : tr.failedSave)
      setBusy(null)
    }
  }

  return (
    <div className={styles.modalOverlay} onClick={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="expense-modal-title">
        <h2 id="expense-modal-title" className={styles.modalTitle}>{expense ? tr.editExpense : tr.newExpense}</h2>

        <div className={styles.fieldRow}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="exp-amount">{tr.amount}</label>
            <input id="exp-amount" className={`${styles.input} ${styles.amountInput}`} inputMode="decimal" value={amount}
              onChange={(e) => setAmount(e.target.value)} placeholder="0,00" autoFocus />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="exp-currency">{tr.currency}</label>
            <select id="exp-currency" className={styles.modalSelect} value={currency} onChange={(e) => setCurrency(e.target.value)}>
              {currencies.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className={styles.fieldRow}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="exp-date">{tr.date}</label>
            <input id="exp-date" type="date" className={styles.input} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="exp-category">{tr.category}</label>
            <select id="exp-category" className={styles.modalSelect} value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)}>
              {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{tr[`cat${c}`]}</option>)}
            </select>
          </div>
        </div>
        <div className={styles.field}>
          <span className={styles.label}>{tr.paidWith}</span>
          <div className={styles.pills}>
            {PAYMENT_METHODS.map((m) => (
              <Button key={m} size="sm" variant="secondary" active={paidWith === m} onClick={() => setPaidWith(m)}>
                {tr[`paid${m}`]}
              </Button>
            ))}
          </div>
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="exp-merchant">{tr.merchant}</label>
          <input id="exp-merchant" className={styles.input} value={merchant} onChange={(e) => setMerchant(e.target.value)} placeholder={tr.merchantPlaceholder} />
        </div>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="exp-note">{tr.note}</label>
          <textarea id="exp-note" className={styles.textarea} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        <div className={styles.field}>
          <span className={styles.label}>{tr.receipts}</span>
          {(expense?.receipts.length || files.length) ? (
            <div className={styles.fileList}>
              {expense?.receipts.map((r) => (
                <div key={r.id} className={styles.fileItem}>
                  <Paperclip size={14} />
                  <a href={`/api/receipts/${r.id}/file`} target="_blank" rel="noreferrer">{r.fileName}</a>
                  {onDeleteReceipt && (
                    <Button iconOnly size="sm" variant="ghost" aria-label={tr.deleteReceipt}
                      onClick={() => { if (confirm(tr.deleteReceiptConfirm)) void onDeleteReceipt(r.id) }}>
                      <Trash2 size={14} />
                    </Button>
                  )}
                </div>
              ))}
              {files.map((f, i) => (
                <div key={`${f.name}-${i}`} className={styles.fileItem}>
                  <Paperclip size={14} />
                  <span className={styles.receiptName}>{f.name}</span>
                  <Button iconOnly size="sm" variant="ghost" aria-label={tr.deleteReceipt} onClick={() => setFiles((fs) => fs.filter((_, j) => j !== i))}>
                    <Trash2 size={14} />
                  </Button>
                </div>
              ))}
            </div>
          ) : null}
          <input ref={fileInput} type="file" className={styles.hiddenInput} multiple
            accept="application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif"
            onChange={(e) => {
              // Copy before resetting the input — the FileList is emptied by value = ""
              const picked = Array.from(e.target.files ?? [])
              e.target.value = ""
              setFiles((fs) => [...fs, ...picked])
            }} />
          <Button size="sm" variant="secondary" icon={<Paperclip size={14} />} onClick={() => fileInput.current?.click()}>
            {tr.attachReceipt}
          </Button>
          <p className={styles.hint}>{tr.fileTypes}</p>
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.modalFooter}>
          {expense && onDelete && (
            <Button variant="danger" className={styles.pushLeft} onClick={remove} disabled={busy !== null}>
              {busy === "delete" ? tr.deleting : tr.delete}
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>{tr.cancel}</Button>
          <Button variant="primary" onClick={save} disabled={busy !== null}>{busy === "save" ? tr.saving : tr.save}</Button>
        </div>
      </div>
    </div>
  )
}

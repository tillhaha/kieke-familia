// src/app/thoughts/EditTodoModal.tsx
// Change or delete one item of the private todo list.
"use client"

import { useEffect, useState } from "react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { Button } from "@/components/ui/Button"
import type { Todo, TodoForm } from "./todos"
import styles from "./thoughts.module.css"

type Props = {
  todo: Todo
  categories: string[]
  onSave: (data: TodoForm) => Promise<void>
  onDelete: () => Promise<void>
  onClose: () => void
}

export function EditTodoModal({ todo, categories, onSave, onDelete, onClose }: Props) {
  const { t } = useTranslation()
  const tt = t.thoughts
  const [title, setTitle] = useState(todo.title)
  const [note, setNote] = useState(todo.note ?? "")
  const [category, setCategory] = useState(todo.category)
  const [dueDate, setDueDate] = useState(todo.dueDate ?? "")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError("")
    try {
      await action()
    } catch {
      setError(tt.failed)
      setBusy(false)
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return setError(tt.titleRequired)
    run(() => onSave({ title, note, category: category.trim() || todo.category, dueDate }))
  }

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <form className={styles.modal} onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2 className={styles.modalTitle}>{tt.editTitle}</h2>
        <label className={styles.field}>
          <span className={styles.label}>{tt.titleLabel}</span>
          <input className={styles.input} value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />
        </label>
        <label className={styles.field}>
          <span className={styles.label}>{tt.noteLabel}</span>
          <textarea className={styles.textarea} value={note} onChange={(e) => setNote(e.target.value)} rows={3} />
        </label>
        <div className={styles.fieldRow}>
          <label className={styles.field}>
            <span className={styles.label}>{tt.categoryLabel}</span>
            <input
              className={styles.input}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              list="thought-categories"
              maxLength={40}
            />
            <datalist id="thought-categories">
              {categories.map((c) => <option key={c} value={c} />)}
            </datalist>
          </label>
          <label className={styles.field}>
            <span className={styles.label}>{tt.dueDateLabel}</span>
            <input type="date" className={styles.input} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </label>
        </div>
        {error && <p className={styles.error}>{error}</p>}
        <div className={styles.modalFooter}>
          <Button variant="danger" className={styles.pushLeft} onClick={() => run(onDelete)} disabled={busy}>
            {tt.delete}
          </Button>
          <Button variant="secondary" onClick={onClose}>{tt.cancel}</Button>
          <Button type="submit" variant="primary" disabled={busy}>{tt.save}</Button>
        </div>
      </form>
    </div>
  )
}

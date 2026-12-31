// src/app/thoughts/TodoRow.tsx
// One item of the private todo list: tick it, or open it to edit. Extra props (e.g. for dragging) go on the row.
"use client"

import type { HTMLAttributes } from "react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { dateLocale, formatDate, todayStr, type Todo } from "./todos"
import styles from "./thoughts.module.css"

type Props = Omit<HTMLAttributes<HTMLDivElement>, "onToggle"> & { todo: Todo; onToggle: (todo: Todo) => void; onEdit: (todo: Todo) => void }

export function TodoRow({ todo, onToggle, onEdit, className = "", ...rest }: Props) {
  const { t, lang } = useTranslation()
  const tt = t.thoughts
  const locale = dateLocale(lang)
  const overdue = !todo.done && todo.dueDate !== null && todo.dueDate < todayStr()
  return (
    <div
      className={`${styles.row} ${todo.done ? styles.rowDone : ""} ${className}`}
      onClick={() => onEdit(todo)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter" && e.target === e.currentTarget) onEdit(todo) }}
      {...rest}
    >
      <input
        type="checkbox"
        className={styles.checkbox}
        checked={todo.done}
        onChange={() => onToggle(todo)}
        onClick={(e) => e.stopPropagation()}
      />
      <div className={styles.rowBody}>
        <span className={styles.rowTitle}>{todo.title}</span>
        <div className={styles.rowMeta}>
          <span className={styles.chip}>{todo.category}</span>
          {todo.dueDate && (
            <span className={`${styles.rowDue} ${overdue ? styles.overdue : ""}`}>
              {overdue ? `${tt.overdue} · ` : ""}{formatDate(todo.dueDate, locale)}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

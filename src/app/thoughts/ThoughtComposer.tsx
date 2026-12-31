// src/app/thoughts/ThoughtComposer.tsx
// The free-text box: Claude splits what is written into todos. Shows what was added.
"use client"

import { useRef, useState } from "react"
import { Send, X } from "lucide-react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { Button } from "@/components/ui/Button"
import { VoiceInputButton } from "@/components/VoiceInputButton"
import { dateLocale, formatDate, normalizeTodo, type Todo } from "./todos"
import styles from "./thoughts.module.css"

type Props = {
  /** Items of the last thought, listed below the box */
  added: Todo[]
  onAdded: (added: Todo[]) => void
  onDismiss: () => void
  error: string
  onError: (message: string) => void
}

export function ThoughtComposer({ added, onAdded, onDismiss, error, onError }: Props) {
  const { t, lang } = useTranslation()
  const tt = t.thoughts
  const locale = dateLocale(lang)
  const [text, setText] = useState("")
  const [sending, setSending] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  async function send() {
    if (!text.trim() || sending) return
    setSending(true)
    onError("")
    try {
      const r = await fetch("/api/personal-todos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      })
      if (!r.ok) throw new Error()
      const data = await r.json()
      onAdded((data.todos ?? []).map(normalizeTodo))
      setText("")
      textareaRef.current?.focus()
    } catch {
      onError(tt.failed)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className={styles.composer}>
      <p className={styles.subtitle}>{tt.subtitle}</p>
      <textarea
        ref={textareaRef}
        className={styles.composerInput}
        value={text}
        placeholder={tt.placeholder}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault()
            send()
          }
        }}
        rows={3}
        maxLength={5000}
        disabled={sending}
      />
      <div className={styles.composerFooter}>
        <span className={styles.composerHint}>{tt.sendHint}</span>
        <VoiceInputButton value={text} onChange={setText} onError={onError} disabled={sending} maxLength={5000} />
        <Button variant="primary" icon={<Send size={14} strokeWidth={2.25} />} onClick={send} disabled={sending || !text.trim()}>
          {sending ? tt.sending : tt.send}
        </Button>
      </div>
      {error && <p className={styles.error}>{error}</p>}
      {added.length > 0 && (
        <div className={styles.added}>
          <div className={styles.addedHeader}>
            <span>{tt.added.replace("{n}", String(added.length))}</span>
            <button className={styles.iconBtn} onClick={onDismiss} aria-label={tt.cancel}>
              <X size={14} />
            </button>
          </div>
          <ul className={styles.addedList}>
            {added.map((a) => (
              <li key={a.id}>
                <span className={styles.addedTitle}>{a.title}</span>
                <span className={styles.chip}>{a.category}</span>
                {a.dueDate && <span className={styles.addedDue}>{formatDate(a.dueDate, locale)}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

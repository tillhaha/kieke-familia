// src/app/week/useCellEditor.tsx
// Editing state of the week planner cells (drafts, saving, errors, "/" recipe search,
// Cmd/Ctrl+K link prompt, ":" emoji picker, work-location toggles) and the editor
// widgets shared by the desktop table, the mobile Day/3-Day view and the day sheet.
"use client"

import { useState, useCallback, useEffect, useMemo, useRef } from "react"
import { createPortal } from "react-dom"
import { Link } from "lucide-react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { EMOJI_CATEGORIES } from "./emojiData"
import styles from "./week.module.css"
import {
  ALL_ROWS, MEAL_FIELDS, autoResize, cellKey, locationKey, nextLocationValue, rowPlaceholder,
  type DayData, type Field, type MealResult, type WeekData, type WorkLocationValue,
} from "./weekTypes"

type RecipeSearch = {
  key: string
  query: string
  results: MealResult[]
  savedText: string
}

type LinkPrompt = {
  key: string
  selStart: number
  selEnd: number
  selText: string
  baseText: string
}

type EmojiPickerState = {
  key: string
  colonPos: number
  top: number
  left: number
}

type Options = {
  week: WeekData
  /** Days of the following week, editable in the mobile "Next 3 days" view of the current week */
  followingDays?: DayData[]
  past: boolean
  onDayUpdate: (date: string, field: string, value: string | null) => void
  onWorkLocationUpdate?: (date: string, userId: string, location: WorkLocationValue | null) => void
}

/** Saved text of every cell, keyed like the drafts */
function savedTexts(days: DayData[]): Record<string, string> {
  const map: Record<string, string> = {}
  for (const day of days) {
    for (const { field } of ALL_ROWS) map[cellKey(day.date, field)] = day[field] ?? ""
  }
  return map
}

/** Linked recipe of every meal cell */
function savedMealIds(days: DayData[]): Record<string, string | null> {
  const map: Record<string, string | null> = {}
  for (const day of days) {
    map[`${day.date}:lunch`] = day.lunchMealId ?? null
    map[`${day.date}:dinner`] = day.dinnerMealId ?? null
  }
  return map
}

export function useCellEditor({ week, followingDays, past, onDayUpdate, onWorkLocationUpdate }: Options) {
  const days = useMemo(() => (followingDays?.length ? [...week.days, ...followingDays] : week.days), [week.days, followingDays])
  const [drafts, setDrafts] = useState<Record<string, string>>(() => savedTexts(days))
  // Ref so handleBlur always reads the latest drafts, even if memoized by React Compiler
  const draftsRef = useRef(drafts)
  draftsRef.current = drafts

  const [mealIds, setMealIds] = useState<Record<string, string | null>>(() => savedMealIds(days))

  const [cellErrors, setCellErrors] = useState<Set<string>>(new Set())
  const [saving, setSaving] = useState<Set<string>>(new Set())
  const [focusedKey, setFocusedKey] = useState<string | null>(null)

  // A day can be shown by two week blocks (its own and the previous week's "Next 3 days"):
  // take over changes saved elsewhere, except in the cell being edited right now.
  const savedRef = useRef({ texts: savedTexts(days), meals: savedMealIds(days) })
  const focusedRef = useRef(focusedKey)
  focusedRef.current = focusedKey
  useEffect(() => {
    const texts = savedTexts(days)
    const meals = savedMealIds(days)
    const prev = savedRef.current
    savedRef.current = { texts, meals }
    const changedTexts = Object.keys(texts).filter((k) => prev.texts[k] !== texts[k] && k !== focusedRef.current)
    const changedMeals = Object.keys(meals).filter((k) => prev.meals[k] !== meals[k])
    if (changedTexts.length) setDrafts((d) => ({ ...d, ...Object.fromEntries(changedTexts.map((k) => [k, texts[k]])) }))
    if (changedMeals.length) setMealIds((m) => ({ ...m, ...Object.fromEntries(changedMeals.map((k) => [k, meals[k]])) }))
  }, [days])
  const [recipeSearch, setRecipeSearch] = useState<RecipeSearch | null>(null)
  const [linkPrompt, setLinkPrompt] = useState<LinkPrompt | null>(null)
  const [linkUrl, setLinkUrl] = useState("")
  const linkPromptKeyRef = useRef<string | null>(null)
  const linkUrlInputRef = useRef<HTMLInputElement>(null)
  const textareaRefs = useRef<Map<string, HTMLTextAreaElement>>(new Map())

  useEffect(() => {
    if (linkPrompt) setTimeout(() => linkUrlInputRef.current?.focus(), 0)
  }, [linkPrompt])

  const markSaving = (key: string, on: boolean) =>
    setSaving((prev) => {
      const next = new Set(prev)
      if (on) next.add(key)
      else next.delete(key)
      return next
    })

  /** Red flash on a cell for 2 s after a failed save */
  const flashError = (key: string) =>
    setCellErrors((prev) => {
      const next = new Set(prev).add(key)
      setTimeout(() => setCellErrors((p) => { const n = new Set(p); n.delete(key); return n }), 2000)
      return next
    })

  const getSaved = useCallback(
    (date: string, field: Field): string => {
      const day = days.find((d) => d.date === date)
      return day?.[field] ?? ""
    },
    [days]
  )

  const handleBlur = async (date: string, field: Field) => {
    setFocusedKey(null)
    const key = cellKey(date, field)
    const current = draftsRef.current[key] ?? ""
    const saved = getSaved(date, field)
    if (current === saved) return

    markSaving(key, true)

    // If overwriting a meal-linked cell with free text, clear the FK
    const body: Record<string, string | null> = { [field]: current || null }
    const previousMealId = MEAL_FIELDS.has(field) ? mealIds[key] : null
    if (MEAL_FIELDS.has(field) && mealIds[key]) {
      const mealIdField = field === "lunch" ? "lunchMealId" : "dinnerMealId"
      body[mealIdField] = null
      setMealIds((prev) => ({ ...prev, [key]: null }))
    }

    try {
      const res = await fetch(`/api/weeks/days/${date}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error()
      onDayUpdate(date, field, current || null)
    } catch {
      setDrafts((prev) => ({ ...prev, [key]: saved }))
      if (previousMealId !== null) {
        setMealIds((prev) => ({ ...prev, [key]: previousMealId }))
      }
      flashError(key)
    } finally {
      markSaving(key, false)
    }
  }

  const handleLocationToggle = async (date: string, userId: string, current: WorkLocationValue | null) => {
    // readOnly is enforced via the pills' `disabled` prop; the mobile day sheet
    // deliberately allows edits even in a readOnly WeekBlock (homepage).
    if (past) return
    const next = nextLocationValue(current)
    const key = locationKey(date, userId)
    onWorkLocationUpdate?.(date, userId, next)
    markSaving(key, true)
    try {
      const res = await fetch("/api/calendar/work-location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, userId, location: next }),
      })
      if (!res.ok) throw new Error()
    } catch {
      onWorkLocationUpdate?.(date, userId, current)
      flashError(key)
    } finally {
      markSaving(key, false)
    }
  }

  const selectMeal = async (date: string, field: "lunch" | "dinner", meal: MealResult) => {
    const key = cellKey(date, field)
    const mealIdField = field === "lunch" ? "lunchMealId" : "dinnerMealId"
    const previousMealId = mealIds[key]  // snapshot before optimistic update

    setDrafts((prev) => ({ ...prev, [key]: meal.name }))
    setMealIds((prev) => ({ ...prev, [key]: meal.id }))
    setRecipeSearch(null)

    markSaving(key, true)
    try {
      const res = await fetch(`/api/weeks/days/${date}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: meal.name, [mealIdField]: meal.id }),
      })
      if (!res.ok) throw new Error()
      onDayUpdate(date, field, meal.name)
      onDayUpdate(date, mealIdField, meal.id)
    } catch {
      setDrafts((prev) => ({ ...prev, [key]: getSaved(date, field) }))
      setMealIds((prev) => ({ ...prev, [key]: previousMealId }))  // restore previous, not null
    } finally {
      markSaving(key, false)
    }
  }

  // Debounced meal search
  const searchQuery = recipeSearch?.query ?? null
  useEffect(() => {
    if (searchQuery === null) return
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/meals?q=${encodeURIComponent(searchQuery)}`)
        const data = await res.json()
        setRecipeSearch((prev) => prev ? { ...prev, results: data.meals ?? [] } : null)
      } catch { /* ignore */ }
    }, 200)
    return () => clearTimeout(t)
  }, [searchQuery])

  /** Leave the recipe search for this cell and restore the text typed before "/" */
  const cancelRecipeSearch = (key: string) =>
    setRecipeSearch((prev) => {
      if (prev?.key === key) {
        setDrafts((d) => ({ ...d, [key]: prev.savedText }))
        return null
      }
      return prev
    })

  /** Text change in a cell; a trailing "/" in a meal cell opens the recipe search */
  const changeText = (key: string, field: Field, el: HTMLTextAreaElement) => {
    const v = el.value
    if (MEAL_FIELDS.has(field) && v.trimEnd().endsWith("/")) {
      const textBeforeCommand = v.trimEnd().slice(0, -1)
      setFocusedKey(null)
      setRecipeSearch({ key, query: "", results: [], savedText: textBeforeCommand })
      return
    }
    setDrafts((prev) => ({ ...prev, [key]: v }))
    autoResize(el)
  }

  // ── Link prompt (Cmd/Ctrl+K) ────────────────────────────
  const insertLink = (url: string) => {
    if (!linkPrompt) return
    const { key, selStart, selEnd, selText, baseText } = linkPrompt
    const label = selText || (() => { try { return new URL(url).hostname.replace(/^www\./, "") } catch { return url } })()
    const mdLink = `[${label}](${url})`
    const newText = baseText.slice(0, selStart) + mdLink + baseText.slice(selEnd)
    setDrafts((prev) => ({ ...prev, [key]: newText }))
    linkPromptKeyRef.current = null
    setLinkPrompt(null)
    setLinkUrl("")
    setTimeout(() => {
      const ta = textareaRefs.current.get(key)
      if (ta) { ta.focus(); const pos = selStart + mdLink.length; ta.setSelectionRange(pos, pos); autoResize(ta) }
    }, 0)
  }

  const closeLinkPrompt = () => {
    linkPromptKeyRef.current = null
    setLinkPrompt(null)
    setLinkUrl("")
  }

  const dismissLinkPrompt = (date: string, field: Field) => {
    closeLinkPrompt()
    handleBlur(date, field)
  }

  // ── Emoji picker (":") ──────────────────────────────────
  const [emojiPicker, setEmojiPicker] = useState<EmojiPickerState | null>(null)
  const [activeEmojiCategory, setActiveEmojiCategory] = useState(0)
  const emojiPickerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!emojiPicker) return
    const onMouseDown = (e: MouseEvent) => {
      if (emojiPickerRef.current?.contains(e.target as Node)) return
      setEmojiPicker(null)
    }
    document.addEventListener("mousedown", onMouseDown)
    return () => document.removeEventListener("mousedown", onMouseDown)
  }, [emojiPicker])

  const insertEmoji = (emoji: string, key: string, colonPos: number) => {
    setDrafts((prev) => {
      const current = prev[key] ?? ""
      const before = current.slice(0, colonPos)
      const after = current.slice(colonPos + 1)
      return { ...prev, [key]: before + emoji + after }
    })
    setEmojiPicker(null)
    setTimeout(() => {
      const ta = textareaRefs.current.get(key)
      if (ta) { ta.focus(); autoResize(ta) }
    }, 0)
  }

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>, key: string) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "k") {
      e.preventDefault()
      const ta = e.currentTarget
      const selStart = ta.selectionStart
      const selEnd = ta.selectionEnd
      const selText = ta.value.slice(selStart, selEnd)
      linkPromptKeyRef.current = key
      setLinkPrompt({ key, selStart, selEnd, selText, baseText: ta.value })
      setLinkUrl("")
      return
    }
    if (e.key === ":" && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const ta = e.currentTarget
      const rect = ta.getBoundingClientRect()
      setEmojiPicker({ key, colonPos: ta.selectionStart, top: rect.bottom + 4, left: rect.left })
      setActiveEmojiCategory(0)
    }
    if (e.key === "Escape" && emojiPicker?.key === key) {
      setEmojiPicker(null)
    }
    // slash command handled in changeText
  }

  const handleTextareaPaste = (e: React.ClipboardEvent<HTMLTextAreaElement>, key: string) => {
    const pasted = e.clipboardData.getData("text").trim()
    if (!/^https?:\/\/\S+$/.test(pasted)) return
    e.preventDefault()
    const ta = e.currentTarget
    const selStart = ta.selectionStart
    const selEnd = ta.selectionEnd
    const selText = ta.value.slice(selStart, selEnd)
    let insert: string
    if (selText) {
      insert = `[${selText}](${pasted})`
    } else {
      try { insert = `[${new URL(pasted).hostname.replace(/^www\./, "")}](${pasted})` } catch { insert = pasted }
    }
    const newVal = ta.value.slice(0, selStart) + insert + ta.value.slice(selEnd)
    setDrafts((prev) => ({ ...prev, [key]: newVal }))
    setTimeout(() => { const ta2 = textareaRefs.current.get(key); if (ta2) autoResize(ta2) }, 0)
  }

  /** Blur of a cell textarea: save, unless focus moved into the link prompt or emoji picker */
  const handleTextareaBlur = (e: React.FocusEvent<HTMLTextAreaElement>, date: string, field: Field) => {
    const key = cellKey(date, field)
    if (linkUrlInputRef.current !== null && e.relatedTarget === linkUrlInputRef.current) return
    if (linkPromptKeyRef.current === key) return
    if (emojiPickerRef.current?.contains(e.relatedTarget as Node)) return
    setEmojiPicker((prev) => prev?.key === key ? null : prev)
    handleBlur(date, field)
  }

  const registerTextarea = (key: string) => (el: HTMLTextAreaElement | null) => {
    if (el) { textareaRefs.current.set(key, el); autoResize(el) }
    else textareaRefs.current.delete(key)
  }

  return {
    drafts, mealIds, cellErrors, saving, focusedKey, setFocusedKey,
    recipeSearch, setRecipeSearch, cancelRecipeSearch, selectMeal, changeText,
    linkPrompt, linkUrl, setLinkUrl, linkUrlInputRef, textareaRefs, insertLink, closeLinkPrompt, dismissLinkPrompt,
    emojiPicker, activeEmojiCategory, setActiveEmojiCategory, emojiPickerRef, insertEmoji,
    handleTextareaKeyDown, handleTextareaPaste, handleTextareaBlur, registerTextarea,
    handleLocationToggle,
  }
}

export type CellEditor = ReturnType<typeof useCellEditor>

/** Textarea of a cell being edited, with the Cmd/Ctrl+K link bar below it */
export function CellTextarea({
  editor,
  date,
  field,
  disabled,
  sheet = false,
}: {
  editor: CellEditor
  date: string
  field: Field
  disabled: boolean
  /** Day sheet: always mounted (a direct tap focuses it natively, so iOS opens the keyboard), one row */
  sheet?: boolean
}) {
  const { t } = useTranslation()
  const key = cellKey(date, field)
  return (
    <>
      <textarea
        autoFocus={!sheet}
        rows={sheet ? 1 : undefined}
        className={styles.cellInput}
        value={editor.drafts[key] ?? ""}
        placeholder={rowPlaceholder(t, field)}
        disabled={disabled}
        onFocus={sheet ? () => editor.setFocusedKey(key) : undefined}
        onChange={(e) => editor.changeText(key, field, e.target)}
        onKeyDown={(e) => editor.handleTextareaKeyDown(e, key)}
        onPaste={(e) => editor.handleTextareaPaste(e, key)}
        onBlur={(e) => editor.handleTextareaBlur(e, date, field)}
        ref={editor.registerTextarea(key)}
      />
      <LinkPromptBar editor={editor} date={date} field={field} />
    </>
  )
}

function LinkPromptBar({ editor, date, field }: { editor: CellEditor; date: string; field: Field }) {
  const key = cellKey(date, field)
  const { linkPrompt, linkUrl, setLinkUrl, insertLink, linkUrlInputRef } = editor
  if (linkPrompt?.key !== key) return null
  return (
    <div className={styles.linkPromptBar}>
      <Link size={11} className={styles.linkPromptIcon} />
      <input
        ref={linkUrlInputRef}
        className={styles.linkPromptInput}
        value={linkUrl}
        placeholder="https://…"
        onChange={(e) => setLinkUrl(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") { e.preventDefault(); if (linkUrl.trim()) insertLink(linkUrl.trim()) }
          if (e.key === "Escape") {
            e.preventDefault()
            editor.closeLinkPrompt()
            setTimeout(() => editor.textareaRefs.current.get(key)?.focus(), 0)
          }
        }}
        onBlur={(e) => {
          if (e.relatedTarget === editor.textareaRefs.current.get(key)) return
          editor.dismissLinkPrompt(date, field)
        }}
      />
      <button
        className={styles.linkPromptSubmit}
        onMouseDown={(e) => { e.preventDefault(); if (linkUrl.trim()) insertLink(linkUrl.trim()) }}
      >
        Insert
      </button>
    </div>
  )
}

/** "/" recipe search in a lunch/dinner cell */
export function RecipeSearchBox({ editor, date, field }: { editor: CellEditor; date: string; field: Field }) {
  const { t } = useTranslation()
  const key = cellKey(date, field)
  const search = editor.recipeSearch
  if (!search) return null
  return (
    <div className={styles.recipeSearchContainer}>
      <input
        autoFocus
        className={styles.recipeSearchInput}
        value={search.query}
        placeholder={t.weekBlock.searchMeals}
        onChange={(e) =>
          editor.setRecipeSearch((prev) => prev ? { ...prev, query: e.target.value } : null)
        }
        onKeyDown={(e) => {
          if (e.key === "Escape") editor.cancelRecipeSearch(key)
        }}
        // Delay to allow mousedown on a result to fire first
        onBlur={() => setTimeout(() => editor.cancelRecipeSearch(key), 150)}
      />
      {search.results.length > 0 && (
        <ul className={styles.recipeDropdown}>
          {search.results.map((meal) => (
            <li
              key={meal.id}
              className={styles.recipeDropdownItem}
              onMouseDown={() => editor.selectMeal(date, field as "lunch" | "dinner", meal)}
            >
              <span className={styles.recipeDropdownName}>{meal.name}</span>
              <span className={styles.recipeDropdownMeta}>{meal.servings} srv</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Emoji picker opened by typing ":" in a cell (portal so it isn't clipped by the table) */
export function EmojiPicker({ editor }: { editor: CellEditor }) {
  const { emojiPicker, activeEmojiCategory, setActiveEmojiCategory, insertEmoji, emojiPickerRef } = editor
  if (!emojiPicker || typeof document === "undefined") return null
  return createPortal(
    <div
      ref={emojiPickerRef}
      className={styles.emojiPicker}
      style={{ top: emojiPicker.top, left: emojiPicker.left }}
    >
      <div className={styles.emojiCategoryTabs}>
        {EMOJI_CATEGORIES.map((cat, i) => (
          <button
            key={i}
            className={`${styles.emojiCategoryTab} ${activeEmojiCategory === i ? styles.emojiCategoryTabActive : ""}`}
            onMouseDown={(e) => { e.preventDefault(); setActiveEmojiCategory(i) }}
          >
            {cat.label}
          </button>
        ))}
      </div>
      <div className={styles.emojiGrid}>
        {EMOJI_CATEGORIES[activeEmojiCategory].emojis.map((emoji) => (
          <button
            key={emoji}
            className={styles.emojiBtn}
            title={emoji}
            onMouseDown={(e) => { e.preventDefault(); insertEmoji(emoji, emojiPicker.key, emojiPicker.colonPos) }}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>,
    document.body
  )
}

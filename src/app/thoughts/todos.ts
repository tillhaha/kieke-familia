// src/app/thoughts/todos.ts
// The private todo list in the browser: type, sorting, date labels, and `useTodos` with the
// changes a row can make. Used by /thoughts and the personal start page.
import { useCallback, useState } from "react"

export type Todo = {
  id: string
  title: string
  note: string | null
  category: string
  dueDate: string | null // YYYY-MM-DD
  done: boolean
  createdAt: string
}

export function normalizeTodo(t: Todo): Todo {
  return { ...t, dueDate: t.dueDate ? t.dueDate.slice(0, 10) : null }
}

export function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

export const dateLocale = (lang: string) => (lang === "de" ? "de-DE" : lang === "es" ? "es-ES" : "en-US")

export function formatDate(dateStr: string, locale: string) {
  const [y, m, d] = dateStr.split("-").map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(locale, { month: "short", day: "numeric" })
}

// Open items with a date first (soonest first), then newest first
export function compareTodos(a: Todo, b: Todo) {
  if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate)
  if (a.dueDate && !b.dueDate) return -1
  if (!a.dueDate && b.dueDate) return 1
  return b.createdAt.localeCompare(a.createdAt)
}

export type TodoForm = { title: string; note: string; category: string; dueDate: string }

export async function patchTodo(id: string, data: Partial<Todo>): Promise<Todo | null> {
  const r = await fetch(`/api/personal-todos/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
  if (!r.ok) return null
  const { todo } = await r.json()
  return normalizeTodo(todo)
}

/** `keepDone`: ticked items stay in the list */
export function useTodos(keepDone = false) {
  const [todos, setTodos] = useState<Todo[]>([])

  // On failure the list stays as it was
  const fetchTodos = useCallback(
    (includeDone = false): Promise<void> =>
      fetch(`/api/personal-todos${includeDone ? "?includeDone=true" : ""}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d && setTodos((d.todos ?? []).map(normalizeTodo)))
        .catch(() => {}),
    [],
  )

  async function toggleDone(todo: Todo) {
    const done = !todo.done
    setTodos((prev) => prev.map((x) => (x.id === todo.id ? { ...x, done } : x)))
    const updated = await patchTodo(todo.id, { done }).catch(() => null)
    if (!updated) {
      setTodos((prev) => prev.map((x) => (x.id === todo.id ? { ...x, done: todo.done } : x)))
      return
    }
    if (done && !keepDone) {
      // Leave it visibly ticked for a moment before it disappears
      setTimeout(() => setTodos((prev) => prev.filter((x) => x.id !== todo.id || !x.done)), 600)
    }
  }

  async function saveTodo(id: string, data: TodoForm): Promise<Todo> {
    const updated = await patchTodo(id, { ...data, dueDate: data.dueDate || null })
    if (!updated) throw new Error()
    setTodos((prev) => prev.map((x) => (x.id === id ? updated : x)))
    return updated
  }

  async function removeTodo(id: string) {
    const r = await fetch(`/api/personal-todos/${id}`, { method: "DELETE" })
    if (!r.ok) throw new Error()
    setTodos((prev) => prev.filter((x) => x.id !== id))
  }

  return { todos, setTodos, fetchTodos, toggleDone, saveTodo, removeTodo }
}

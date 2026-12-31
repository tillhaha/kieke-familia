// src/app/thoughts/page.tsx
// Private "brain dump" inbox: free text in, Claude splits it into categorised
// items on the user's own todo list. Only the signed-in user sees these.
"use client"

import { useSession } from "next-auth/react"
import { useState, useEffect, useCallback, useMemo } from "react"
import { Lock, Tags, Brain } from "lucide-react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import styles from "./thoughts.module.css"
import { EmptyState } from "@/components/ui/EmptyState"
import { Page } from "@/components/ui/Page"
import { Button } from "@/components/ui/Button"
import { PageHeader } from "@/components/ui/PageHeader"
import { FilterPill } from "@/components/ui/FilterPill"
import { CategoriesModal, type CategoryDef } from "./CategoriesModal"
import { EditTodoModal } from "./EditTodoModal"
import { ThoughtComposer } from "./ThoughtComposer"
import { TodoRow } from "./TodoRow"
import { compareTodos, patchTodo, useTodos, type Todo, type TodoForm } from "./todos"

export default function ThoughtsPage() {
  const { status } = useSession()
  const { t } = useTranslation()
  const tt = t.thoughts
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [lastAdded, setLastAdded] = useState<Todo[]>([])
  const [filter, setFilter] = useState("")
  const [showDone, setShowDone] = useState(false)
  const { todos, setTodos, fetchTodos, toggleDone, saveTodo, removeTodo } = useTodos(showDone)
  const [editing, setEditing] = useState<Todo | null>(null)
  const [catDefs, setCatDefs] = useState<CategoryDef[]>([])
  const [managing, setManaging] = useState(false)
  // Drag & drop between categories (desktop)
  const [dragId, setDragId] = useState<string | null>(null)
  const [dropTarget, setDropTarget] = useState<string | null>(null)

  const fetchCategories = useCallback(async () => {
    try {
      const r = await fetch("/api/personal-categories")
      if (!r.ok) return
      const data = await r.json()
      setCatDefs(data.categories ?? [])
    } catch {
      // keep previous state
    }
  }, [])

  useEffect(() => {
    if (status !== "authenticated") return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set when the answers arrive
    Promise.all([fetchTodos(false), fetchCategories()]).finally(() => setLoading(false))
  }, [status, fetchTodos, fetchCategories])

  function handleAdded(added: Todo[]) {
    setTodos((prev) => [...added, ...prev])
    setLastAdded(added)
    fetchCategories()
  }

  async function saveEdit(data: TodoForm) {
    if (!editing) return
    const updated = await saveTodo(editing.id, data)
    setLastAdded((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
    setEditing(null)
    if (updated.category !== editing.category) fetchCategories()
  }

  async function moveTodo(id: string, category: string) {
    const todo = todos.find((x) => x.id === id)
    if (!todo || todo.category === category) return
    setError("")
    setTodos((prev) => prev.map((x) => (x.id === id ? { ...x, category } : x)))
    const updated = await patchTodo(id, { category })
    if (!updated) {
      setTodos((prev) => prev.map((x) => (x.id === id ? { ...x, category: todo.category } : x)))
      setError(tt.failed)
      return
    }
    setTodos((prev) => prev.map((x) => (x.id === id ? updated : x)))
    setLastAdded((prev) => prev.map((x) => (x.id === id ? updated : x)))
  }

  // Props that make an element a drop target for dragged rows
  function dropProps(category: string) {
    return {
      onDragOver: (e: React.DragEvent) => {
        if (!dragId) return
        e.preventDefault()
        e.dataTransfer.dropEffect = "move"
        if (dropTarget !== category) setDropTarget(category)
      },
      onDragLeave: (e: React.DragEvent) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
        setDropTarget((cur) => (cur === category ? null : cur))
      },
      onDrop: (e: React.DragEvent) => {
        e.preventDefault()
        const id = dragId ?? e.dataTransfer.getData("text/plain")
        setDragId(null)
        setDropTarget(null)
        if (id) moveTodo(id, category)
      },
    }
  }

  async function handleCategoriesChanged() {
    await Promise.all([fetchCategories(), fetchTodos(showDone)])
  }

  async function deleteTodo() {
    if (!editing) return
    await removeTodo(editing.id)
    setLastAdded((prev) => prev.filter((x) => x.id !== editing.id))
    setEditing(null)
  }

  async function handleShowDoneToggle() {
    const next = !showDone
    setShowDone(next)
    await fetchTodos(next)
  }

  // Own categories (also empty ones) plus any name still only used by a todo
  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const def of catDefs) counts.set(def.name, 0)
    for (const todo of todos) if (!todo.done) counts.set(todo.category, (counts.get(todo.category) ?? 0) + 1)
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  }, [todos, catDefs])

  const allCategories = useMemo(
    () => [...new Set([...catDefs.map((c) => c.name), ...todos.map((x) => x.category)])].sort((a, b) => a.localeCompare(b)),
    [todos, catDefs]
  )

  // One flat list: next due first, then undated (newest first)
  const openTodos = useMemo(
    () => todos.filter((x) => !x.done && (!filter || x.category === filter)).sort(compareTodos),
    [todos, filter]
  )

  const doneTodos = todos
    .filter((x) => x.done && (!filter || x.category === filter))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  if (status === "loading" || loading) return null

  const renderRow = (todo: Todo) => (
    <TodoRow
      key={todo.id}
      todo={todo}
      onToggle={toggleDone}
      onEdit={setEditing}
      className={dragId === todo.id ? styles.rowDragging : ""}
      draggable={!todo.done}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", todo.id)
        e.dataTransfer.effectAllowed = "move"
        setDragId(todo.id)
      }}
      onDragEnd={() => {
        setDragId(null)
        setDropTarget(null)
      }}
    />
  )

  return (
    <Page width="narrow">
      <PageHeader
        title={tt.title}
        addon={
          <span className={styles.titleLock} title={tt.privateHint} aria-label={tt.privateHint} role="img">
            <Lock size={16} strokeWidth={2.25} />
          </span>
        }
      />

      <ThoughtComposer added={lastAdded} onAdded={handleAdded} onDismiss={() => setLastAdded([])} error={error} onError={setError} />

      <div className={styles.filterBar}>
        <FilterPill active={filter === ""} onClick={() => setFilter("")}>
          {tt.all}
        </FilterPill>
        {categories.map(([name, count]) => (
          <FilterPill
            key={name}
            active={filter === name}
            highlight={dropTarget === name}
            count={count}
            onClick={() => setFilter(filter === name ? "" : name)}
            {...dropProps(name)}
          >
            {name}
          </FilterPill>
        ))}
        <Button variant="ghost" size="sm" icon={<Tags size={13} strokeWidth={2} />} onClick={() => setManaging(true)} title={tt.categoriesTitle}>
          {tt.manageCategories}
        </Button>
        <FilterPill className={styles.pushRight} active={showDone} onClick={handleShowDoneToggle}>
          {tt.showCompleted}
        </FilterPill>
      </div>

      {openTodos.length === 0 ? (
        <EmptyState icon={<Brain size={22} strokeWidth={1.75} />}>{filter ? tt.emptyCategory : tt.empty}</EmptyState>
      ) : (
        <div className={styles.list}>
          {openTodos.map(renderRow)}
        </div>
      )}

      {showDone && (
        <section className={styles.section}>
          <div className={styles.sectionLabel}>{tt.done}</div>
          {doneTodos.length === 0 ? (
            <p className={styles.emptySmall}>{tt.emptyDone}</p>
          ) : (
            <div className={styles.list}>
              {doneTodos.map(renderRow)}
            </div>
          )}
        </section>
      )}

      {managing && (
        <CategoriesModal
          categories={categories.map(([name, count]) => {
            const def = catDefs.find((c) => c.name === name)
            return { id: def?.id ?? "", name, description: def?.description ?? null, count }
          }).filter((c) => c.id)}
          onChanged={handleCategoriesChanged}
          onClose={() => setManaging(false)}
        />
      )}

      {editing && (
        <EditTodoModal
          todo={editing}
          categories={allCategories}
          onSave={saveEdit}
          onDelete={deleteTodo}
          onClose={() => setEditing(null)}
        />
      )}
    </Page>
  )
}

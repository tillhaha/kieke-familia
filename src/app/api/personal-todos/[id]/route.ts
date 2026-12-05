// src/app/api/personal-todos/[id]/route.ts
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { badRequest, dateFromIso, isoDate, notFound, parseBody, withUser } from "@/lib/api"
import { cleanCategoryName, ensureCategories, resolveCategoryName } from "@/lib/personalCategories"

type Params = { id: string }

async function ownTodo(id: string, userId: string) {
  const todo = await prisma.personalTodo.findUnique({ where: { id } })
  // Someone else's item answers exactly like a missing one
  if (!todo || todo.userId !== userId) throw notFound()
  return todo
}

const UpdateTodo = z.object({
  title: z.string().trim().min(1, "Title cannot be empty").optional(),
  note: z.string().nullish(),
  category: z.string().refine((s) => !!cleanCategoryName(s), "Category cannot be empty").optional(),
  /** "" / null clears it */
  dueDate: z.union([isoDate, z.literal(""), z.null()]).optional(),
  done: z.boolean().optional(),
})

export const PATCH = withUser<Params>(async (request, { userId, params: { id } }) => {
  await ownTodo(id, userId)
  const { title, note, category, dueDate, done } = await parseBody(request, UpdateTodo)

  const data: {
    title?: string
    note?: string | null
    category?: string
    dueDate?: Date | null
    done?: boolean
    doneAt?: Date | null
  } = {}
  if (title !== undefined) data.title = title
  if (note !== undefined) data.note = note?.trim() ? note.trim() : null
  // Reuse the existing spelling ("arbeit" → "Arbeit") so groups don't split
  if (category !== undefined) data.category = await resolveCategoryName(userId, category)
  if (dueDate !== undefined) data.dueDate = dueDate ? dateFromIso(dueDate) : null
  if (done !== undefined) {
    data.done = done
    data.doneAt = done ? new Date() : null
  }
  if (Object.keys(data).length === 0) throw badRequest("No fields to update")

  const todo = await prisma.personalTodo.update({ where: { id }, data })
  if (data.category) await ensureCategories(userId, [data.category])
  return NextResponse.json({ todo })
})

export const DELETE = withUser<Params>(async (_request, { userId, params: { id } }) => {
  await ownTodo(id, userId)
  await prisma.personalTodo.delete({ where: { id } })
  return NextResponse.json({ ok: true })
})

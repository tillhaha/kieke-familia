// src/app/api/personal-categories/[id]/route.ts
// Rename / describe / delete one of the user's own categories. Todos store the
// category by name, so renames and deletes move the user's todos along.
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { badRequest, notFound, parseBody, withUser } from "@/lib/api"
import { FALLBACK_CATEGORY, MAX_DESCRIPTION_LENGTH, cleanCategoryName, ensureCategories } from "@/lib/personalCategories"

type Params = { id: string }

async function ownCategory(id: string, userId: string) {
  const category = await prisma.personalCategory.findUnique({ where: { id } })
  // Someone else's category answers exactly like a missing one
  if (!category || category.userId !== userId) throw notFound()
  return category
}

const UpdateCategory = z.object({
  name: z.string().refine((s) => !!cleanCategoryName(s), "Name cannot be empty").optional(),
  description: z.string().nullish(),
})

// Body: { name?, description? }. Renaming onto another existing category merges
// the two (todos move over, this one is removed) and returns { merged: true }.
export const PATCH = withUser<Params>(async (request, { userId, params: { id } }) => {
  const category = await ownCategory(id, userId)
  const { name, description } = await parseBody(request, UpdateCategory)

  const data: { name?: string; description?: string | null } = {}
  if (description !== undefined) {
    data.description = description?.trim() ? description.trim().slice(0, MAX_DESCRIPTION_LENGTH) : null
  }
  if (name !== undefined) data.name = cleanCategoryName(name)

  const newName = data.name
  if (newName && newName !== category.name) {
    const other = await prisma.personalCategory.findFirst({
      where: { userId, id: { not: id }, name: { equals: newName, mode: "insensitive" } },
    })
    if (other) {
      // Merge into the existing category
      await prisma.$transaction([
        prisma.personalTodo.updateMany({ where: { userId, category: category.name }, data: { category: other.name } }),
        ...(data.description !== undefined && !other.description
          ? [prisma.personalCategory.update({ where: { id: other.id }, data: { description: data.description } })]
          : []),
        prisma.personalCategory.delete({ where: { id } }),
      ])
      return NextResponse.json({ merged: true, into: other.name })
    }
  }

  const [updated] = await prisma.$transaction([
    prisma.personalCategory.update({ where: { id }, data, select: { id: true, name: true, description: true } }),
    ...(newName && newName !== category.name
      ? [prisma.personalTodo.updateMany({ where: { userId, category: category.name }, data: { category: newName } })]
      : []),
  ])
  return NextResponse.json({ category: updated })
})

// Removes the category; its todos (open and done) move to the Inbox.
export const DELETE = withUser<Params>(async (_request, { userId, params: { id } }) => {
  const category = await ownCategory(id, userId)

  const used = await prisma.personalTodo.count({ where: { userId, category: category.name } })
  if (used > 0 && category.name.toLowerCase() === FALLBACK_CATEGORY.toLowerCase()) {
    throw badRequest("Move the items out of the Inbox first")
  }
  if (used > 0) await ensureCategories(userId, [FALLBACK_CATEGORY])
  const inbox = await prisma.personalCategory.findFirst({
    where: { userId, name: { equals: FALLBACK_CATEGORY, mode: "insensitive" } },
    select: { name: true },
  })
  await prisma.$transaction([
    prisma.personalTodo.updateMany({ where: { userId, category: category.name }, data: { category: inbox?.name ?? FALLBACK_CATEGORY } }),
    prisma.personalCategory.delete({ where: { id } }),
  ])
  return NextResponse.json({ ok: true, moved: used })
})

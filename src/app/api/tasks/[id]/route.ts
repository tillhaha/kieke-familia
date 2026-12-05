// src/app/api/tasks/[id]/route.ts
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { badRequest, dateFromIso, isoDate, notFound, optionalText, parseBody, text, withFamily } from "@/lib/api"
import { assigneeIds, assigneeSelect, checkAssignees } from "@/lib/taskAssignees"

type Params = { id: string }

async function findTask(id: string, familyId: string) {
  const task = await prisma.task.findFirst({ where: { id, familyId }, select: { id: true } })
  if (!task) throw notFound()
  return task
}

const UpdateTask = z.object({
  name: text(200).optional(),
  description: optionalText(2000).optional(),
  dueDate: isoDate.optional(),
  done: z.boolean().optional(),
  /** Replaces all assignees */
  assigneeIds: assigneeIds.optional(),
})

export const PATCH = withFamily<Params>(async (req, { familyId, params: { id } }) => {
  await findTask(id, familyId)
  const { name, description, dueDate, done, assigneeIds: ids } = await parseBody(req, UpdateTask)
  const data = {
    ...(name !== undefined ? { name } : {}),
    ...(description !== undefined ? { description } : {}),
    ...(dueDate !== undefined ? { dueDate: dateFromIso(dueDate) } : {}),
    ...(done !== undefined ? { done } : {}),
  }
  if (Object.keys(data).length === 0 && ids === undefined) throw badRequest("No fields to update")
  if (ids) await checkAssignees(familyId, ids)

  const task = await prisma.$transaction(async (tx) => {
    if (ids) await tx.taskAssignee.deleteMany({ where: { taskId: id } })
    return tx.task.update({
      where: { id },
      data: { ...data, ...(ids ? { assignees: { create: ids.map((userId) => ({ userId })) } } : {}) },
      include: { assignees: { select: assigneeSelect } },
    })
  })
  return NextResponse.json({ task })
})

export const DELETE = withFamily<Params>(async (_req, { familyId, params: { id } }) => {
  await findTask(id, familyId)
  await prisma.task.delete({ where: { id } })
  return NextResponse.json({ ok: true })
})

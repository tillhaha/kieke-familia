// src/app/api/tasks/route.ts
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { dateFromIso, isoDate, optionalText, parseBody, parseQuery, text, withFamily } from "@/lib/api"
import { assigneeIds, assigneeSelect, checkAssignees } from "@/lib/taskAssignees"

export const GET = withFamily(async (req, { familyId }) => {
  const { includeDone } = parseQuery(req, z.object({ includeDone: z.string().optional() }))
  const tasks = await prisma.task.findMany({
    where: { familyId, ...(includeDone === "true" ? {} : { done: false }) },
    orderBy: { dueDate: "asc" },
    include: { assignees: { select: assigneeSelect } },
  })
  return NextResponse.json({ tasks })
})

const CreateTask = z.object({
  name: text(200),
  description: optionalText(2000),
  dueDate: isoDate,
  assigneeIds: assigneeIds.default([]),
})

export const POST = withFamily(async (req, { familyId }) => {
  const { name, description, dueDate, assigneeIds: ids } = await parseBody(req, CreateTask)
  await checkAssignees(familyId, ids)
  const task = await prisma.task.create({
    data: {
      name,
      description,
      dueDate: dateFromIso(dueDate),
      familyId,
      assignees: { create: ids.map((userId) => ({ userId })) },
    },
    include: { assignees: { select: assigneeSelect } },
  })
  return NextResponse.json({ task }, { status: 201 })
})

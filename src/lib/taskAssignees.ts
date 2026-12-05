// src/lib/taskAssignees.ts
// Shared by the task API routes.
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { badRequest } from "@/lib/api"

export const assigneeSelect = {
  userId: true,
  user: { select: { id: true, name: true } },
}

/** 400 unless every id is a member of this family */
export async function checkAssignees(familyId: string, ids: string[]) {
  if (ids.length === 0) return
  const count = await prisma.user.count({ where: { id: { in: ids }, familyId } })
  if (count !== ids.length) throw badRequest("Invalid assignee")
}

export const assigneeIds = z.array(z.string().min(1)).max(20).transform((ids) => [...new Set(ids)])

// src/app/api/trip-expenses/[id]/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { badRequest, dateFromIso, parseBody, withUser } from "@/lib/api"
import { UpdateExpense, expenseInclude, ownExpense, toExpense } from "@/lib/travel"

type Params = { id: string }

export const PATCH = withUser<Params>(async (req, { userId, params: { id } }) => {
  await ownExpense(id, userId)
  const { date, ...rest } = await parseBody(req, UpdateExpense)
  const data = { ...rest, ...(date ? { date: dateFromIso(date) } : {}) }
  if (Object.values(data).every((v) => v === undefined)) throw badRequest("No fields to update")
  const expense = await prisma.travelExpense.update({ where: { id }, data, include: expenseInclude })
  return NextResponse.json({ expense: toExpense(expense) })
})

/** Its receipts stay with the trip (unassigned) */
export const DELETE = withUser<Params>(async (_req, { userId, params: { id } }) => {
  await ownExpense(id, userId)
  await prisma.travelExpense.delete({ where: { id } })
  return NextResponse.json({ ok: true })
})

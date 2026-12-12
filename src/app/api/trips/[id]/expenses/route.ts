// src/app/api/trips/[id]/expenses/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { dateFromIso, parseBody, withUser } from "@/lib/api"
import { CreateExpense, expenseInclude, ownTrip, toExpense } from "@/lib/travel"

export const POST = withUser<{ id: string }>(async (req, { userId, params: { id } }) => {
  await ownTrip(id, userId)
  const body = await parseBody(req, CreateExpense)
  const expense = await prisma.travelExpense.create({
    data: { ...body, date: dateFromIso(body.date), tripId: id, userId },
    include: expenseInclude,
  })
  return NextResponse.json({ expense: toExpense(expense) }, { status: 201 })
})

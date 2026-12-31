// src/app/api/weeks/route.ts
// GET ?from=YYYY-MM-DD&count=n — n planner weeks (Sun–Sat, oldest first) starting with the week
// of `from`. Weeks don't have to be created: days without an entry come back blank.
// `firstDate` = the family's earliest planned day (null = none), so clients know where the past ends.
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { isoDate, parseQuery, withFamily } from "@/lib/api"
import { addDays, dateStr, dbDate } from "@/lib/localDate"
import { buildWeeks, sundayOf } from "@/lib/weeks"

const Query = z.object({ from: isoDate, count: z.coerce.number().int().min(1).max(120) })

export const GET = withFamily(async (req, { familyId }) => {
  const { from, count } = parseQuery(req, Query)
  const start = sundayOf(from)
  const [plans, first] = await Promise.all([
    prisma.dayPlan.findMany({
      where: { familyId, date: { gte: dbDate(start), lt: dbDate(addDays(start, count * 7)) } },
      select: { date: true, note: true, lunch: true, lunchNote: true, dinner: true, dinnerNote: true, lunchMealId: true, dinnerMealId: true },
    }),
    prisma.dayPlan.findFirst({ where: { familyId }, orderBy: { date: "asc" }, select: { date: true } }),
  ])
  return NextResponse.json({
    weeks: buildWeeks(start, count, plans.map((p) => ({ ...p, date: dateStr(p.date) }))),
    firstDate: first ? dateStr(first.date) : null,
  })
})

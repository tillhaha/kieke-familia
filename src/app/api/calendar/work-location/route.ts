// src/app/api/calendar/work-location/route.ts
// Set or clear a family member's work location for a day (week planner "Location" row).
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { dateFromIso, forbidden, isoDate, parseBody, withFamily } from "@/lib/api"

const Input = z.object({
  date: isoDate,
  userId: z.string().min(1),
  /** null clears it */
  location: z.enum(["OFFICE", "HOME", "AWAY"]).nullable(),
})

export const POST = withFamily(async (req, { familyId }) => {
  const { date, userId, location } = await parseBody(req, Input)
  const targetDate = dateFromIso(date)

  // Only allow writing locations for a member of the caller's own family
  const member = await prisma.user.findFirst({ where: { id: userId, familyId }, select: { id: true } })
  if (!member) throw forbidden("User not in your family")

  if (location === null) {
    await prisma.workLocation.deleteMany({ where: { date: targetDate, userId } })
    return NextResponse.json({ ok: true })
  }
  const entry = await prisma.workLocation.upsert({
    where: { date_userId: { date: targetDate, userId } },
    create: { date: targetDate, userId, location },
    update: { location },
  })
  return NextResponse.json({ entry: { ...entry, date: entry.date.toISOString().split("T")[0] } })
})

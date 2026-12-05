// src/app/api/settings/calendars/selected/route.ts
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { parseBody, withUser } from "@/lib/api"

export const GET = withUser(async (_req, { userId }) => {
  const syncs = await prisma.calendarSync.findMany({
    where: { userId },
    select: { calendarId: true, name: true, color: true },
  })
  return NextResponse.json(syncs)
})

const Selection = z
  .array(
    z.object({
      calendarId: z.string().min(1, "Each calendar must have a calendarId"),
      name: z.string().min(1, "Each calendar must have a name"),
      color: z.string().nullish(),
    }),
  )
  .max(50, "Too many calendars (max 50)")

/** Replaces the user's whole selection */
export const POST = withUser(async (request, { userId }) => {
  const body = await parseBody(request, Selection)

  // Deduplicate by calendarId, keeping first occurrence
  const seen = new Set<string>()
  const deduped = body.filter((item) => {
    if (seen.has(item.calendarId)) return false
    seen.add(item.calendarId)
    return true
  })

  // Atomic bulk-replace: delete existing, insert new selection in one transaction
  await prisma.$transaction([
    prisma.calendarSync.deleteMany({ where: { userId } }),
    ...deduped.map((item) =>
      prisma.calendarSync.create({
        data: { userId, calendarId: item.calendarId, name: item.name, color: item.color ?? null },
      }),
    ),
  ])
  return NextResponse.json({ saved: deduped.length })
})

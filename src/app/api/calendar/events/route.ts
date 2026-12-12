// src/app/api/calendar/events/route.ts
// Everything the calendar views show for a time range: the user's own Google calendars,
// the family's iCal feeds, birthdays, travel, custody and work locations.
import { NextResponse } from "next/server"
import { z } from "zod"
import { listEventsFromCalendars } from "@/lib/google/calendar"
import { fetchAndParseIcal } from "@/lib/ical"
import { prisma } from "@/lib/prisma"
import { getFamilyFeatures } from "@/lib/familyFeatures"
import { ApiError, parseQuery, withUser } from "@/lib/api"

const optionalDate = z
  .string()
  .optional()
  .refine((s) => s === undefined || !isNaN(Date.parse(s)), "Invalid date parameters")

const Query = z.object({ timeMin: optionalDate, timeMax: optionalDate })

export const GET = withUser(async (req, { userId, familyId }) => {
  const q = parseQuery(req, Query)
  const timeMin = q.timeMin ? new Date(q.timeMin) : new Date()
  const timeMax = q.timeMax ? new Date(q.timeMax) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)

  try {
    // Fetch selected calendar IDs + names for this user
    const calendarSyncs = await prisma.calendarSync.findMany({
      where: { userId },
      select: { calendarId: true, name: true },
    })
    const calendarIds = calendarSyncs.map((s: { calendarId: string; name: string }) => s.calendarId)
    const calendarNameMap = Object.fromEntries(calendarSyncs.map((s: { calendarId: string; name: string }) => [s.calendarId, s.name]))
    const calendarSyncCount = calendarIds.length

    // Only call Google if the user has selected calendars
    const googleEvents =
      calendarSyncCount > 0
        ? (await listEventsFromCalendars(userId, calendarIds, timeMin, timeMax)).map((e) => ({
            ...e,
            calendarName: calendarNameMap[e.calendarId] ?? null,
          }))
        : []

    const birthdays = familyId
      ? await prisma.birthday.findMany({ where: { familyId } })
      : []

    // Only destination + dates: purpose, client, notes and expenses of business trips stay private
    const travelSelect = { id: true, destination: true, startDate: true, endDate: true, userId: true }
    const travels = familyId
      ? await prisma.travel.findMany({ where: { user: { familyId } }, select: travelSelect })
      : await prisma.travel.findMany({ where: { userId }, select: travelSelect })

    const custodyEnabled = familyId ? (await getFamilyFeatures(familyId)).custody : false
    const custodyEntries = familyId && custodyEnabled
      ? await prisma.custodySchedule.findMany({
          where: {
            familyId,
            date: { gte: timeMin, lte: timeMax },
          },
          orderBy: { date: "asc" },
        })
      : [] as Awaited<ReturnType<typeof prisma.custodySchedule.findMany>>

    const serializedCustody = custodyEntries.map((c) => ({
      ...c,
      date: c.date.toISOString().split("T")[0],
    }))

    const workLocations = familyId
      ? await prisma.workLocation.findMany({
          where: {
            user: { familyId },
            date: { gte: timeMin, lte: timeMax },
          },
          select: { date: true, userId: true, location: true },
          orderBy: { date: "asc" },
        })
      : []

    const serializedWorkLocations = workLocations.map((w) => ({
      ...w,
      date: w.date.toISOString().split("T")[0],
    }))

    const importedCalendars = familyId
      ? await prisma.importedCalendar.findMany({
          where: { familyId },
          select: { id: true, url: true, name: true, color: true },
        })
      : []

    const importedEventsNested = await Promise.all(
      importedCalendars.map((cal) =>
        fetchAndParseIcal(cal.url, cal.id, cal.name, cal.color, timeMin, timeMax)
      )
    )
    const importedEvents = importedEventsNested.flat()

    return NextResponse.json({ googleEvents, calendarSyncCount, birthdays, travels, custodyEntries: serializedCustody, workLocations: serializedWorkLocations, importedEvents })
  } catch (error: unknown) {
    // The pages show this message ("Could not load Google Calendar events: …")
    console.error("Calendar fetch error:", error)
    const msg = error instanceof Error ? error.message : String(error)
    throw new ApiError(500, "INTERNAL", `Internal server error: ${msg}`)
  }
})

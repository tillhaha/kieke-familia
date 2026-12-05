// src/app/api/calendar/custody/route.ts
// Add custody entries for one child: a single day or a recurring pattern up to two years.
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getFamilyFeatures } from "@/lib/familyFeatures"
import { ApiError, badRequest, dateFromIso, isoDate, parseBody, withFamily } from "@/lib/api"
import { expandCustody } from "@/lib/custodySchedule"

const MAX_DAYS = 730

const Input = z
  .object({
    /** One of the family's custody children (Settings → Features); defaults to the first */
    personName: z.string().optional(),
    startDate: isoDate,
    recurring: z.boolean(),
    until: isoDate.optional(),
    pattern: z.enum(["ALTERNATING_WEEKS", "SPLIT_4_3"]).optional(),
    /** Not needed for SPLIT_4_3 */
    startsWith: z.enum(["WITH_US", "WITH_OTHER"]).optional(),
    /** Overwrite existing entries in the range */
    force: z.boolean().optional(),
  })
  .refine((b) => !b.recurring || b.until, { message: "until is required when recurring is true", path: ["until"] })
  .refine((b) => (b.recurring && b.pattern === "SPLIT_4_3") || b.startsWith, {
    message: "startsWith must be WITH_US or WITH_OTHER",
    path: ["startsWith"],
  })

export const POST = withFamily(async (req, { familyId }) => {
  const b = await parseBody(req, Input)

  const { custody, custodyChildren } = await getFamilyFeatures(familyId)
  if (!custody) throw new ApiError(403, "UNAVAILABLE", "Custody is switched off for this family")
  const personName = b.personName ?? custodyChildren[0]
  if (!personName || !custodyChildren.includes(personName)) {
    throw badRequest("Unknown child — add the name in Settings → Family → Features first")
  }

  const start = dateFromIso(b.startDate)
  const end = b.recurring ? dateFromIso(b.until!) : start
  if (end < start) throw badRequest("until must be on or after startDate")
  if ((end.getTime() - start.getTime()) / 86_400_000 > MAX_DAYS) throw badRequest(`Date range cannot exceed ${MAX_DAYS} days`)

  // Existing entries in the range need an explicit overwrite
  if (!b.force) {
    const existingCount = await prisma.custodySchedule.count({ where: { familyId, personName, date: { gte: start, lte: end } } })
    if (existingCount > 0) return NextResponse.json({ conflict: true, existingCount }, { status: 409 })
  }

  const pattern = !b.recurring ? "SINGLE" : (b.pattern ?? "ALTERNATING_WEEKS")
  const days = expandCustody(start, end, pattern, b.startsWith ?? "WITH_US")
  await prisma.$transaction(
    days.map(({ date, location }) =>
      prisma.custodySchedule.upsert({
        where: { date_personName_familyId: { date, personName, familyId } },
        create: { date, personName, location, familyId },
        update: { location },
      }),
    ),
  )
  return NextResponse.json({ count: days.length }, { status: 201 })
})

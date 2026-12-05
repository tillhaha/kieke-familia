// src/app/api/family/route.ts
// The signed-in user's family: name, city, join code and optional modules (`features`).
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { getFamilyFeatures } from "@/lib/familyFeatures"
import { cleanChildNames, cleanOtherHome } from "@/lib/familyFeatureTypes"
import { forbidden, parseBody, withFamily, withUser } from "@/lib/api"
import { uniqueJoinCode } from "@/lib/joinCode"

const familySelect = { id: true, name: true, city: true, joinCode: true } as const

/** The family plus its optional modules as `features` */
async function familyWithFeatures(familyId: string) {
  const family = await prisma.family.findUnique({ where: { id: familyId }, select: familySelect })
  return family && { ...family, features: await getFamilyFeatures(family.id) }
}

export const GET = withUser(async (_req, { familyId }) => {
  return NextResponse.json({ family: familyId ? await familyWithFeatures(familyId) : null })
})

const Features = z.object({
  heating: z.boolean().optional(),
  custody: z.boolean().optional(),
  calendarTitle: z.string().optional().transform((s) => (s === undefined ? undefined : s.trim().slice(0, 60) || null)),
  custodyChildren: z
    .array(z.string())
    .optional()
    .transform((names) => (names === undefined ? undefined : cleanChildNames(names)!)),
  custodyOtherHome: z.string().optional().transform((s) => (s === undefined ? undefined : cleanOtherHome(s))),
})

const Input = z.object({
  city: z.string().max(100).optional(),
  name: z.string().trim().min(1, "Invalid name").max(100).optional(),
  generateJoinCode: z.boolean().optional(),
  /** Optional modules — admins/parents only */
  features: Features.optional(),
})

export const PATCH = withFamily(async (req, { familyId, role }) => {
  const { city, name, generateJoinCode, features: f } = await parseBody(req, Input)
  if (f && role !== "ADMIN" && role !== "PARENT") throw forbidden("Only admins and parents can change features")

  await prisma.family.update({
    where: { id: familyId },
    data: {
      ...(city !== undefined ? { city: city.trim() || null } : {}),
      ...(name !== undefined ? { name } : {}),
      ...(generateJoinCode ? { joinCode: await uniqueJoinCode(prisma) } : {}),
      ...(f
        ? {
            heatingEnabled: f.heating,
            custodyEnabled: f.custody,
            calendarTitle: f.calendarTitle,
            custodyChildren: f.custodyChildren,
            custodyOtherHome: f.custodyOtherHome,
          }
        : {}),
    },
  })
  return NextResponse.json({ family: await familyWithFeatures(familyId) })
})

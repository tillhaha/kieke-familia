// src/app/api/family/create/route.ts
// Onboarding: create a family and make the user its admin.
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { badRequest, withUser } from "@/lib/api"
import { uniqueJoinCode } from "@/lib/joinCode"

const Input = z.object({
  name: z.string().max(100).optional(),
  city: z.string().max(100).optional(),
})

export const POST = withUser(async (req, { userId, familyId }) => {
  if (familyId) throw badRequest("Already in a family")
  // An empty body is fine
  const raw = await req.json().catch(() => ({}))
  const parsed = Input.safeParse(raw)
  const { name, city } = parsed.success ? parsed.data : {}

  const family = await prisma.$transaction(async (tx) => {
    const fam = await tx.family.create({
      data: {
        name: name?.trim() || "My Family",
        city: city?.trim() || null,
        joinCode: await uniqueJoinCode(tx),
        // Optional modules start off; switch them on in Settings → Family → Features
        heatingEnabled: false,
        custodyEnabled: false,
      },
    })
    await tx.user.update({ where: { id: userId }, data: { familyId: fam.id, role: "ADMIN" } })
    return fam
  })
  return NextResponse.json({ family: { id: family.id, name: family.name, joinCode: family.joinCode } })
})

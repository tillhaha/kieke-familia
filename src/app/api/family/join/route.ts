// src/app/api/family/join/route.ts
// Onboarding: join a family by its join code (as MEMBER).
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { badRequest, notFound, parseBody, withUser } from "@/lib/api"

const Input = z.object({ code: z.string().trim().min(1, "Join code is required") })

export const POST = withUser(async (req, { userId, familyId }) => {
  if (familyId) throw badRequest("Already in a family")
  const { code } = await parseBody(req, Input)
  const family = await prisma.family.findUnique({ where: { joinCode: code }, select: { id: true, name: true } })
  if (!family) throw notFound("Invalid join code")
  await prisma.user.update({ where: { id: userId }, data: { familyId: family.id, role: "MEMBER" } })
  return NextResponse.json({ family })
})

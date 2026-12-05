// src/app/api/family/members/route.ts
import { NextResponse } from "next/server"
import { z } from "zod"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { ApiError, parseBody, withFamily } from "@/lib/api"

export const GET = withFamily(async (_req, { familyId }) => {
  const members = await prisma.user.findMany({
    where: { familyId },
    select: { id: true, name: true, email: true, username: true, role: true, active: true },
    orderBy: { name: "asc" },
  })
  return NextResponse.json({ members })
})

const Input = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  username: z.string().trim().min(1, "Username is required").max(50),
  password: z.string().min(8, "Password must be at least 8 characters").max(200),
})

/** Add a member with username + password login (parents/admins) */
export const POST = withFamily(
  async (req, { familyId }) => {
    const { name, username, password: pw } = await parseBody(req, Input)
    if (await prisma.user.findUnique({ where: { username }, select: { id: true } })) {
      throw new ApiError(409, "CONFLICT", "Username already taken")
    }
    const member = await prisma.user.create({
      data: { name, username, passwordHash: await bcrypt.hash(pw, 10), familyId, role: "MEMBER" },
      select: { id: true, name: true, username: true },
    })
    return NextResponse.json({ member }, { status: 201 })
  },
  { roles: ["ADMIN", "PARENT"] },
)

// src/app/api/family/members/[id]/route.ts
// Parents/admins reset a member's password; only admins change role or active state.
import { NextResponse } from "next/server"
import { z } from "zod"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { badRequest, forbidden, notFound, parseBody, withFamily } from "@/lib/api"

const Input = z.object({
  password: z.string().min(8, "Password must be at least 8 characters").max(200).optional(),
  role: z.enum(["ADMIN", "PARENT", "MEMBER"], "Invalid role").optional(),
  active: z.boolean().optional(),
})

export const PATCH = withFamily<{ id: string }>(
  async (req, { familyId, role: myRole, params: { id } }) => {
    const target = await prisma.user.findFirst({ where: { id, familyId }, select: { username: true } })
    if (!target) throw notFound()
    const { password, role, active } = await parseBody(req, Input)

    if ((role !== undefined || active !== undefined) && myRole !== "ADMIN") throw forbidden()
    // Password reset only for username/password accounts
    if (password !== undefined && !target.username) throw badRequest("Cannot set password on Google account")

    const data = {
      ...(password !== undefined ? { passwordHash: await bcrypt.hash(password, 10) } : {}),
      ...(role !== undefined ? { role } : {}),
      ...(active !== undefined ? { active } : {}),
    }
    if (Object.keys(data).length === 0) throw badRequest("Nothing to update")
    await prisma.user.update({ where: { id }, data })
    return NextResponse.json({ ok: true })
  },
  { roles: ["ADMIN", "PARENT"] },
)

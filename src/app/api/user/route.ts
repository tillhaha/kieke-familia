// src/app/api/user/route.ts
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { z } from "zod"
import { optionalText, parseBody, withUser } from "@/lib/api"

const UpdateUser = z.object({ name: optionalText(100) })

export const PATCH = withUser(async (request, { userId }) => {
  const { name } = await parseBody(request, UpdateUser)
  const updated = await prisma.user.update({
    where: { id: userId },
    data: { name },
    select: { id: true, name: true, email: true },
  })
  return NextResponse.json({ user: updated })
})

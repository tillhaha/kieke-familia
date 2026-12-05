// src/app/api/user/tokens/route.ts
import { prisma } from "@/lib/prisma"
import { generateToken } from "@/lib/apiTokens"
import { NextResponse } from "next/server"
import { z } from "zod"
import { parseBody, text, withFamily, withUser } from "@/lib/api"

const tokenSelect = { id: true, name: true, prefix: true, createdAt: true, lastUsedAt: true }

export const GET = withUser(async (_req, { userId }) => {
  const tokens = await prisma.apiToken.findMany({
    where: { userId },
    select: tokenSelect,
    orderBy: { createdAt: "desc" },
  })
  return NextResponse.json({ tokens })
})

const CreateToken = z.object({ name: text(100) })

// Tokens act for the user's family (MCP), so a family is required
export const POST = withFamily(async (request, { userId }) => {
  const { name } = await parseBody(request, CreateToken)
  const { token, prefix, tokenHash } = generateToken()
  const created = await prisma.apiToken.create({
    data: { userId, name, prefix, tokenHash },
    select: tokenSelect,
  })

  // The plain token is returned only here; it cannot be recovered later
  return NextResponse.json({ ...created, token }, { status: 201 })
})

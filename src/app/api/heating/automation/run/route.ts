// src/app/api/heating/automation/run/route.ts
// POST — apply today's smart heating rules right now (doesn't affect the daily scheduled run).
import { NextResponse } from "next/server"
import { badRequest, withFamily } from "@/lib/api"
import { prisma } from "@/lib/prisma"
import { runAutomation } from "@/lib/homematic/automation"

export const POST = withFamily(async (_req, { familyId }) => {
  const exists = await prisma.heatingAutomation.findUnique({ where: { familyId }, select: { id: true } })
  if (!exists) throw badRequest("Save the settings first")

  const run = await runAutomation(familyId, "MANUAL")
  return NextResponse.json({ run })
})

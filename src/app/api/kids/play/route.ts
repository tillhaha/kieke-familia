// src/app/api/kids/play/route.ts
// Heartbeat while the kids area is visible: counts today's play time.
import { NextResponse } from "next/server"
import { z } from "zod"
import { parseBody, withFamily } from "@/lib/api"
import { addToday, getKidsArea, toKidsState } from "@/lib/kids"

export const POST = withFamily(async (req, { familyId }) => {
  const { seconds } = await parseBody(req, z.object({ seconds: z.number().int().min(1).max(120) }))
  await getKidsArea(familyId)
  const { secondsLeft, secondsTotal } = toKidsState(await addToday(familyId, { seconds }))
  return NextResponse.json({ secondsLeft, secondsTotal })
}, { kids: true })

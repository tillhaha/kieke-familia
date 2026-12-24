// src/app/api/kids/pin/route.ts
// Everything that needs the parent PIN: check it, leave the kids area on this device, or
// allow 15 more minutes today.
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { notFound, parseBody, withFamily } from "@/lib/api"
import { addToday, checkPin, toKidsState } from "@/lib/kids"
import { KIDS_COOKIE } from "@/lib/kidsMode"
import { KIDS_BONUS_MINUTES, playTime } from "@/lib/kidsTypes"
import { localClock } from "@/lib/localDate"

const Input = z.object({ pin: z.string().max(10), action: z.enum(["check", "exit", "extend"]) })

export const POST = withFamily(async (req, { familyId }) => {
  const { pin, action } = await parseBody(req, Input)
  const area = await prisma.kidsArea.findUnique({ where: { familyId } })
  // No area (any more): there is no PIN to ask for, so leaving must still work
  if (area) await checkPin(area, pin)
  else if (action !== "exit") throw notFound("Kids area is not set up")

  if (action === "extend" && area) {
    // Time played beyond the limit (finishing a game) mustn't eat the extra minutes
    const { secondsLeft, secondsTotal } = playTime(area, localClock().date)
    const overtime = secondsLeft === 0 ? Math.ceil((area.playSeconds - (secondsTotal ?? 0)) / 60) : 0
    const updated = await addToday(familyId, { bonusMinutes: KIDS_BONUS_MINUTES + overtime })
    return NextResponse.json({ kids: toKidsState(updated) })
  }
  const res = NextResponse.json({ ok: true })
  if (action === "exit") res.cookies.delete(KIDS_COOKIE)
  return res
}, { kids: true })

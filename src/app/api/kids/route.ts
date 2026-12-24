// src/app/api/kids/route.ts
// Kids area: GET state (also while playing), PUT settings (admins/parents, never from kids mode).
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { badRequest, parseBody, text, withFamily } from "@/lib/api"
import { hashPin, toKidsState } from "@/lib/kids"
import { inKidsMode } from "@/lib/kidsMode"
import { KIDS_ANIMALS, KIDS_GAMES, KIDS_LEVELS, KIDS_MINUTES, readGames, type KidsGame } from "@/lib/kidsTypes"

export const GET = withFamily(async (req, { familyId }) => {
  const area = await prisma.kidsArea.findUnique({ where: { familyId } })
  return NextResponse.json({ kids: area && toKidsState(area), active: inKidsMode(req.headers.get("cookie")) })
}, { kids: true })

const Settings = z.object({
  childName: text(40),
  animal: z.enum(KIDS_ANIMALS),
  minutesPerDay: z.number().refine((n) => (KIDS_MINUTES as readonly number[]).includes(n), "unknown value"),
  autoLevel: z.boolean(),
  /** Four digits; required the first time, later only to change it */
  pin: z.string().regex(/^\d{4}$/, "The PIN needs four digits").optional(),
  games: z.partialRecord(z.enum(KIDS_GAMES), z.object({ on: z.boolean(), level: z.number().int().min(0) })),
})

export const PUT = withFamily(async (req, { familyId }) => {
  const { pin, games: wanted, ...data } = await parseBody(req, Settings)
  const existing = await prisma.kidsArea.findUnique({ where: { familyId } })
  if (!existing && !pin) throw badRequest("Please choose a PIN")

  const games = readGames(existing?.games)
  for (const [game, g] of Object.entries(wanted) as [KidsGame, { on: boolean; level: number }][]) {
    games[game] = { ...games[game], on: g.on, level: Math.min(g.level, KIDS_LEVELS[game] - 1) }
  }
  const pinData = pin ? { pinHash: await hashPin(pin), pinFails: 0, pinLockedUntil: null } : {}
  const area = existing
    ? await prisma.kidsArea.update({ where: { familyId }, data: { ...data, games, ...pinData } })
    : await prisma.kidsArea.create({ data: { familyId, ...data, games, pinHash: pinData.pinHash! } })
  return NextResponse.json({ kids: toKidsState(area) })
}, { roles: ["ADMIN", "PARENT"] })

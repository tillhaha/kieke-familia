// src/lib/kids.ts
// Server side of the kids area: state for the client, parent PIN, today's play time.
import bcrypt from "bcryptjs"
import type { KidsArea } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { ApiError, badRequest, notFound } from "@/lib/api"
import { localClock } from "@/lib/localDate"
import { KIDS_ANIMALS, playTime, readGames, type KidsAnimal, type KidsState } from "@/lib/kidsTypes"

const MAX_PIN_FAILS = 5
const PIN_LOCK_MS = 60_000

export async function getKidsArea(familyId: string): Promise<KidsArea> {
  const area = await prisma.kidsArea.findUnique({ where: { familyId } })
  if (!area) throw notFound("Kids area is not set up")
  return area
}

export function toKidsState(area: KidsArea): KidsState {
  return {
    childName: area.childName,
    animal: KIDS_ANIMALS.includes(area.animal as KidsAnimal) ? (area.animal as KidsAnimal) : "bunny",
    minutesPerDay: area.minutesPerDay,
    autoLevel: area.autoLevel,
    games: readGames(area.games),
    ...playTime(area, localClock().date),
  }
}

export const hashPin = (pin: string) => bcrypt.hash(pin, 10)

/** Throws unless the PIN is right; 5 wrong tries in a row lock it for a minute */
export async function checkPin(area: KidsArea, pin: string): Promise<void> {
  if (area.pinLockedUntil && area.pinLockedUntil > new Date()) {
    throw new ApiError(403, "FORBIDDEN", "Too many wrong tries, wait a minute", { reason: "LOCKED" })
  }
  const where = { familyId: area.familyId }
  if (await bcrypt.compare(pin, area.pinHash)) {
    if (area.pinFails) await prisma.kidsArea.update({ where, data: { pinFails: 0, pinLockedUntil: null } })
    return
  }
  const { pinFails } = await prisma.kidsArea.update({ where, data: { pinFails: { increment: 1 } } })
  if (pinFails >= MAX_PIN_FAILS) {
    await prisma.kidsArea.update({ where, data: { pinFails: 0, pinLockedUntil: new Date(Date.now() + PIN_LOCK_MS) } })
  }
  throw new ApiError(403, "FORBIDDEN", "Wrong PIN", { reason: "WRONG_PIN" })
}

/** Adds play time or bonus minutes to today; the first call of a new day starts from zero */
export async function addToday(familyId: string, add: { seconds?: number; bonusMinutes?: number }): Promise<KidsArea> {
  const today = localClock().date
  const { seconds = 0, bonusMinutes = 0 } = add
  if (seconds < 0 || bonusMinutes < 0) throw badRequest("Invalid play time")
  await prisma.kidsArea.updateMany({
    where: { familyId, OR: [{ playDate: null }, { playDate: { not: today } }] },
    data: { playDate: today, playSeconds: 0, bonusMinutes: 0 },
  })
  return prisma.kidsArea.update({
    where: { familyId },
    data: { playSeconds: { increment: seconds }, bonusMinutes: { increment: bonusMinutes } },
  })
}

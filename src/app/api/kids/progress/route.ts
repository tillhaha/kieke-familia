// src/app/api/kids/progress/route.ts
// A level was finished: star + (if parents allow it) next level.
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { badRequest, parseBody, withFamily } from "@/lib/api"
import { getKidsArea, toKidsState } from "@/lib/kids"
import { KIDS_GAMES, KIDS_LEVELS, finishLevel, readGames } from "@/lib/kidsTypes"

const Input = z.object({ game: z.enum(KIDS_GAMES), level: z.number().int().min(0) })

export const POST = withFamily(async (req, { familyId }) => {
  const { game, level } = await parseBody(req, Input)
  if (level >= KIDS_LEVELS[game]) throw badRequest("Unknown level")
  await getKidsArea(familyId)
  const updated = await prisma.$transaction(async (tx) => {
    // Lock the row: two finished levels at once mustn't overwrite each other's star
    await tx.$queryRaw`SELECT 1 FROM "KidsArea" WHERE "familyId" = ${familyId} FOR UPDATE`
    const area = await tx.kidsArea.findUniqueOrThrow({ where: { familyId } })
    const games = finishLevel(readGames(area.games), game, level, area.autoLevel)
    return tx.kidsArea.update({ where: { familyId }, data: { games } })
  })
  return NextResponse.json({ kids: toKidsState(updated) })
}, { kids: true })

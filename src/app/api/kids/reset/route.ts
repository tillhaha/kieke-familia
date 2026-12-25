// src/app/api/kids/reset/route.ts
// POST: all games back to the first level without stars. Settings, play time and pictures stay.
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { withFamily } from "@/lib/api"
import { getKidsArea, toKidsState } from "@/lib/kids"
import { readGames, resetGames } from "@/lib/kidsTypes"

export const POST = withFamily(async (_req, { familyId }) => {
  const { games } = await getKidsArea(familyId)
  const area = await prisma.kidsArea.update({ where: { familyId }, data: { games: resetGames(readGames(games)) } })
  return NextResponse.json({ kids: toKidsState(area) })
}, { roles: ["ADMIN", "PARENT"] })

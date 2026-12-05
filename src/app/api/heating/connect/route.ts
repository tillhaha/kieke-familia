// src/app/api/heating/connect/route.ts
// Pairing with a Homematic IP Access Point:
//   POST   { sgtin, pin? } — register a pending client; the user then presses the blue button
//   GET    — check whether the button was pressed; stores the auth token once it was
//   DELETE — disconnect (forget the token)
import { getFamilyFeatures } from "@/lib/familyFeatures"
import { NextResponse } from "next/server"
import { z } from "zod"
import { ApiError, parseBody, withFamily } from "@/lib/api"
import { prisma } from "@/lib/prisma"
import { HomematicError, finishPairing, normalizeSgtin, startPairing } from "@/lib/homematic/client"
import { PAIRING_WINDOW_MS, getHeatingStatus, heatingErrorResponse } from "@/lib/homematic/family"

const StartBody = z.object({ sgtin: z.string(), pin: z.string().trim().optional() })

export const POST = withFamily(async (request, { familyId }) => {
  if (!(await getFamilyFeatures(familyId)).heating) {
    throw new ApiError(403, "UNAVAILABLE", "Heating is turned off for this family")
  }
  const body = await parseBody(request, StartBody)
  const accessPointId = normalizeSgtin(body.sgtin)
  // HeatingSection shows a specific message for this code
  if (!accessPointId) return NextResponse.json({ error: "Invalid SGTIN", code: "INVALID_SGTIN" }, { status: 400 })

  try {
    const { restUrl, deviceId } = await startPairing(accessPointId, body.pin || undefined)
    // Starting a new pairing replaces any previous connection for this family
    const pairing = { accessPointId, restUrl, authToken: null, pairingDeviceId: deviceId, pairingStarted: new Date() }
    await prisma.homematicConnection.upsert({
      where: { familyId },
      create: { familyId, ...pairing },
      update: pairing,
    })
    return NextResponse.json(await getHeatingStatus(familyId))
  } catch (err) {
    const { status, body } = heatingErrorResponse(err)
    return NextResponse.json(body, { status })
  }
})

export const GET = withFamily(async (_req, { familyId }) => {
  const row = await prisma.homematicConnection.findUnique({ where: { familyId } })
  if (!row || row.authToken || !row.pairingDeviceId || !row.pairingStarted) {
    return NextResponse.json(await getHeatingStatus(familyId))
  }
  if (Date.now() - row.pairingStarted.getTime() >= PAIRING_WINDOW_MS) {
    return NextResponse.json({ status: "disconnected", code: "PAIRING_EXPIRED" })
  }

  try {
    const authToken = await finishPairing(row.accessPointId, row.restUrl, row.pairingDeviceId)
    if (authToken) {
      await prisma.homematicConnection.update({
        where: { familyId },
        data: { authToken, pairingDeviceId: null, pairingStarted: null },
      })
    }
    return NextResponse.json(await getHeatingStatus(familyId))
  } catch (err) {
    // A throttled check is not fatal: the client simply polls again
    if (err instanceof HomematicError && err.code === "THROTTLED") {
      return NextResponse.json(await getHeatingStatus(familyId))
    }
    const { status, body } = heatingErrorResponse(err)
    return NextResponse.json(body, { status })
  }
})

export const DELETE = withFamily(async (_req, { familyId }) => {
  await prisma.homematicConnection.deleteMany({ where: { familyId } })
  return NextResponse.json({ status: "disconnected" })
})

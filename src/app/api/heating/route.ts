// src/app/api/heating/route.ts
// GET — connection status plus, when connected, Access Point status and all heating rooms.
import { NextResponse } from "next/server"
import { withFamily } from "@/lib/api"
import { getFamilyHome, getHeatingStatus, heatingErrorResponse } from "@/lib/homematic/family"

export const GET = withFamily(async (_req, { familyId }) => {
  const status = await getHeatingStatus(familyId)
  if (status.status !== "connected") return NextResponse.json(status)

  try {
    const home = await getFamilyHome(familyId)
    return NextResponse.json({ ...status, accessPointOnline: home?.accessPointOnline ?? false, rooms: home?.rooms ?? [] })
  } catch (err) {
    const { body } = heatingErrorResponse(err)
    // Still report "connected" so the UI can show the error next to the rooms
    return NextResponse.json({ ...status, accessPointOnline: null, rooms: [], error: body.code })
  }
})

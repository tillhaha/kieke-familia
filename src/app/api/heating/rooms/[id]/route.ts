// src/app/api/heating/rooms/[id]/route.ts
// PATCH { setPointTemperature?, controlMode?, boost? } — change one heating room; returns its fresh state.
import { NextResponse } from "next/server"
import { parseBody, withFamily } from "@/lib/api"
import { RoomUpdate, heatingErrorResponse, updateFamilyRoom } from "@/lib/homematic/family"

export const PATCH = withFamily<{ id: string }>(async (request, { familyId, params: { id } }) => {
  const update = await parseBody(request, RoomUpdate)
  try {
    const room = await updateFamilyRoom(familyId, id, update)
    return NextResponse.json({ room })
  } catch (err) {
    const { status, body } = heatingErrorResponse(err)
    return NextResponse.json(body, { status })
  }
})

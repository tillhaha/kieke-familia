// src/app/api/settings/calendars/available/route.ts
import { getGoogleCalendarClient } from "@/lib/google/calendar"
import { NextResponse } from "next/server"
import { ApiError, badRequest, forbidden, withUser } from "@/lib/api"

export const GET = withUser(async (_req, { userId }) => {
  try {
    const calendar = await getGoogleCalendarClient(userId)
    const res = await calendar.calendarList.list()

    // backgroundColor is undefined on some calendars (e.g. shared read-only) — coerce to null
    const calendars = (res.data.items ?? []).map((item) => ({
      id: item.id!,
      name: item.summary ?? "Unnamed calendar",
      color: item.backgroundColor ?? null,
    }))

    return NextResponse.json(calendars)
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : ""
    if (msg.includes("no Google account")) {
      throw badRequest("No Google account linked")
    }
    const errObj = error as { code?: number; status?: number } | undefined
    const code = errObj?.code ?? errObj?.status
    if (
      code === 401 ||
      msg.includes("invalid_grant") ||
      msg.includes("No refresh token") ||
      msg.includes("insufficient")
    ) {
      throw forbidden("Google authorization expired. Please sign in again.")
    }
    console.error("Calendar list error:", error)
    throw new ApiError(502, "UNAVAILABLE", "Could not reach Google Calendar")
  }
})

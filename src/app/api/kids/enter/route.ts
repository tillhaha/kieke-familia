// src/app/api/kids/enter/route.ts
// Puts this device into the kids area (see src/lib/kidsMode.ts).
import { NextResponse } from "next/server"
import { withFamily } from "@/lib/api"
import { getKidsArea, toKidsState } from "@/lib/kids"
import { KIDS_COOKIE, inKidsMode } from "@/lib/kidsMode"

export const POST = withFamily(async (req, { familyId }) => {
  const area = await getKidsArea(familyId)
  const res = NextResponse.json({ kids: toKidsState(area), wasActive: inKidsMode(req.headers.get("cookie")) })
  res.cookies.set(KIDS_COOKIE, "1", {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365, secure: process.env.NEXTAUTH_URL?.startsWith("https://"),
  })
  return res
}, { kids: true })

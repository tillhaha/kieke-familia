// src/app/api/calendar/imported/route.ts
// The family's iCal feeds (Settings → Calendar import).
import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/prisma"
import { ApiError, parseBody, text, withFamily, withUser } from "@/lib/api"

const select = { id: true, url: true, name: true, color: true, createdAt: true } as const

function normalizeIcalUrl(url: string): string {
  return url.replace(/^webcal:\/\//i, "https://")
}

const unusable = (message: string) => new ApiError(422, "INVALID_REQUEST", message)

/** Fetch the URL once to make sure it is a real iCal feed */
async function checkFeed(url: string) {
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(8000),
      headers: { "User-Agent": "Familia-Calendar/1.0" },
    })
    if (!res.ok) throw unusable(`Could not fetch URL (HTTP ${res.status})`)
    const first = (await res.text()).trimStart().slice(0, 200)
    const ct = res.headers.get("content-type") ?? ""
    if (!first.includes("BEGIN:VCALENDAR") && !ct.includes("text/calendar") && !ct.includes("application/octet-stream")) {
      throw unusable(`URL does not appear to be a valid iCal feed (content-type: ${ct || "none"})`)
    }
  } catch (err) {
    if (err instanceof ApiError) throw err
    console.error("[imported] fetch error:", err)
    const timedOut = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")
    throw unusable(timedOut ? "Request timed out — check the URL and try again" : `Failed to fetch URL: ${err instanceof Error ? err.message : err}`)
  }
}

export const GET = withUser(async (_req, { familyId }) => {
  if (!familyId) return NextResponse.json([])
  const calendars = await prisma.importedCalendar.findMany({ where: { familyId }, orderBy: { createdAt: "asc" }, select })
  return NextResponse.json(calendars)
})

const Input = z.object({
  url: text(2000),
  name: text(100),
  color: z.string().max(30).optional(),
})

export const POST = withFamily(async (req, { familyId }) => {
  const { url, name, color } = await parseBody(req, Input)
  const normalized = normalizeIcalUrl(url)
  if (!/^https?:\/\//i.test(normalized)) throw unusable("URL must start with https://, http://, or webcal://")
  await checkFeed(normalized)
  const calendar = await prisma.importedCalendar.create({
    data: { familyId, url: normalized, name, color: color ?? "#d8ead8" },
    select,
  })
  return NextResponse.json(calendar, { status: 201 })
})

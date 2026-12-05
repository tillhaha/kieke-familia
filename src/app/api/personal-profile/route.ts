// src/app/api/personal-profile/route.ts
// The signed-in user's private "About me" profile. Scoped by userId only —
// never readable by other family members.
import { NextResponse } from "next/server"
import { z } from "zod"
import { parseBody, withUser } from "@/lib/api"
import { MAX_PROFILE_LENGTH, getProfileText, saveProfileText } from "@/lib/personalProfile"

export const GET = withUser(async (_req, { userId }) => {
  return NextResponse.json({ text: await getProfileText(userId) })
})

const Profile = z.object({ text: z.string().max(MAX_PROFILE_LENGTH, "Text too long") })

// Body: { text } — replaces the whole profile (empty string clears it).
export const PUT = withUser(async (request, { userId }) => {
  const { text } = await parseBody(request, Profile)
  return NextResponse.json(await saveProfileText(userId, text.trim()))
})

// src/app/api/assistant/route.ts
// GET — whether the assistant is set up and whether spoken messages go to an audio model.
import { NextResponse } from "next/server"
import { withFamily } from "@/lib/api"
import { assistantConfig } from "@/lib/assistant/openrouter"

export const GET = withFamily(async () => {
  const cfg = assistantConfig()
  return NextResponse.json({ enabled: !!cfg.apiKey, voice: !!(cfg.apiKey && cfg.audioModel) })
})

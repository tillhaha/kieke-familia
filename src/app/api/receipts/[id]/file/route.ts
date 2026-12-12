// src/app/api/receipts/[id]/file/route.ts
// The receipt file itself — owner only. `?download=1` asks the browser to save it.
import { NextResponse } from "next/server"
import { notFound, withUser } from "@/lib/api"
import { ownReceipt } from "@/lib/travel"
import { readReceipt } from "@/lib/receipts"

export const GET = withUser<{ id: string }>(async (req, { userId, params: { id } }) => {
  const receipt = await ownReceipt(id, userId)
  let data: Buffer
  try {
    data = await readReceipt(receipt.storageKey)
  } catch {
    throw notFound("Receipt file missing")
  }
  const download = new URL(req.url).searchParams.has("download")
  const name = encodeURIComponent(receipt.fileName)
  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": receipt.mimeType,
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${name}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  })
})

// src/app/api/receipts/inbox/route.ts
// POST — a receipt sent from outside the app (iPhone Shortcut in the share sheet).
// Auth: `Authorization: Bearer fam_…` (personal API token from Settings → Integrations).
// Body: multipart with a `file` field, or the raw file with `?name=` for its file name.
// Answers { ok, message, receiptId, tripId } — `message` is shown as the Shortcut's notification.
import { NextResponse } from "next/server"
import { authenticateBearer } from "@/lib/apiTokens"
import { MAX_RECEIPT_BYTES, receiptExtension, sniffReceiptType } from "@/lib/receipts"
import { ingestReceipt } from "@/lib/receiptInbox"
import { inboxMessage } from "@/lib/receiptFields"

function fail(status: number, code: string, error: string) {
  // `message` too, so the Shortcut's notification shows the reason
  return NextResponse.json({ ok: false, error, code, message: error }, { status })
}

export async function POST(req: Request) {
  const url = new URL(req.url)
  const lang = url.searchParams.get("lang") === "en" ? "en" : "de"
  const auth = await authenticateBearer(req)
  if (!auth) return fail(401, "UNAUTHORIZED", lang === "de" ? "Token fehlt oder ist ungültig." : "Missing or invalid token.")

  let data: Buffer
  let fileName: string
  try {
    if ((req.headers.get("content-type") ?? "").startsWith("multipart/form-data")) {
      const form = await req.formData()
      const file = form.get("file") ?? [...form.values()].find((v) => v instanceof File)
      if (!(file instanceof File)) return fail(400, "INVALID_REQUEST", lang === "de" ? "Keine Datei im Feld „file“." : "No file in the “file” field.")
      data = Buffer.from(await file.arrayBuffer())
      fileName = file.name
    } else {
      data = Buffer.from(await req.arrayBuffer())
      fileName = url.searchParams.get("name") ?? ""
    }
  } catch {
    return fail(400, "INVALID_REQUEST", lang === "de" ? "Die Datei konnte nicht gelesen werden." : "Could not read the upload.")
  }

  if (data.length === 0) return fail(400, "INVALID_REQUEST", lang === "de" ? "Leere Datei." : "Empty file.")
  if (data.length > MAX_RECEIPT_BYTES) return fail(400, "INVALID_REQUEST", lang === "de" ? "Datei zu groß (max. 15 MB)." : "File too large (max 15 MB).")
  const mimeType = sniffReceiptType(data)
  if (!mimeType) return fail(400, "INVALID_REQUEST", lang === "de" ? "Nur PDF, JPG, PNG, WebP oder HEIC." : "Only PDF, JPG, PNG, WebP or HEIC.")

  // Shortcuts names shared files oddly (or not at all) — keep a sensible extension
  const base = fileName.replace(/\.[^./]+$/, "").trim() || `beleg-${new Date().toISOString().slice(0, 10)}`
  const result = await ingestReceipt(auth.userId, { data, mimeType, fileName: `${base}.${receiptExtension(mimeType)}` }, "SHARE")
  return NextResponse.json(
    {
      ok: true,
      message: inboxMessage({ destination: result.trip?.destination ?? null, extracted: result.extracted }, lang),
      receiptId: result.receipt.id,
      tripId: result.trip?.id ?? null,
    },
    { status: 201 },
  )
}

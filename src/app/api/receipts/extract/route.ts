// src/app/api/receipts/extract/route.ts
// POST multipart { file } — reads amount, payee, date, currency and category from a receipt.
// Nothing is stored; the expense form uploads the file itself when it is saved.
import { NextResponse } from "next/server"
import { badRequest, withUser } from "@/lib/api"
import { MAX_RECEIPT_BYTES } from "@/lib/receipts"
import { readReceiptFile } from "@/lib/receiptReader"

export const POST = withUser(async (req) => {
  let form: FormData
  try {
    form = await req.formData()
  } catch {
    throw badRequest("Invalid form data")
  }
  const file = form.get("file")
  if (!(file instanceof File)) throw badRequest("No file provided")
  if (file.size > MAX_RECEIPT_BYTES) throw badRequest("File too large (max 15 MB)")
  const extracted = await readReceiptFile(Buffer.from(await file.arrayBuffer()), file.type)
  return NextResponse.json({ extracted })
})

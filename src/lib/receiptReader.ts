// src/lib/receiptReader.ts
// Reads a receipt (PDF or photo) with Claude: total, payee, date, currency and a category guess.
// The file is only sent to the Anthropic API, never stored by this step.
import { anthropic, MODEL_SMART } from "@/lib/ai"
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod"
import { z } from "zod"
import type Anthropic from "@anthropic-ai/sdk"
import { ApiError } from "@/lib/api"
import { EXPENSE_CATEGORIES } from "@/lib/travelTypes"
import { normalizeReceipt, type ReceiptExtraction } from "@/lib/receiptFields"

const ReceiptSchema = z.object({
  merchant: z.string().nullable(),
  total: z.number().nullable(),
  currency: z.string().nullable(),
  date: z.string().nullable(),
  category: z.string().nullable(),
})

// Claude reads these image types; HEIC/HEIF photos are stored but can't be read
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const
type ImageType = (typeof IMAGE_TYPES)[number]

export const canReadReceipt = (mime: string) => mime === "application/pdf" || (IMAGE_TYPES as readonly string[]).includes(mime)

const SYSTEM = `You read receipts, invoices and tickets for a business-travel expense report.
Return:
- merchant: the payee — the business that was paid (e.g. "Deutsche Bahn", "Hotel Adlon", "Lufthansa"), as printed, without legal form noise like "GmbH & Co. KG" unless it is part of the name. null if unreadable.
- total: the final amount actually paid, as a number with a dot as decimal separator — the gross total including VAT, and including a tip if the receipt shows one as paid. Not a subtotal, not the VAT amount, not "given"/change. null if there is no clear total.
- currency: ISO 4217 code of that total (€ → EUR, £ → GBP, $ → USD unless the country says otherwise, Fr./CHF → CHF). null if unknown.
- date: the date of the purchase / service (for a hotel invoice the check-out or invoice date) as YYYY-MM-DD. Receipts are usually German (DD.MM.YYYY). null if missing.
- category: one of ${EXPENSE_CATEGORIES.join(", ")} — FLIGHT flights, TRAIN rail, LOCAL taxi/ride-hailing/public transport/carsharing (e.g. Share Now, Miles, Zipcar), CAR covers only rental cars, fuel, parking and tolls, HOTEL accommodation, MEALS restaurants/food/drinks, OTHER anything else.
Only use what is on the document; never guess numbers.`

export async function readReceiptFile(data: Buffer, mime: string): Promise<ReceiptExtraction> {
  if (!process.env.ANTHROPIC_API_KEY) throw new ApiError(503, "UNAVAILABLE", "Receipt reading is not set up (ANTHROPIC_API_KEY missing)")
  if (!canReadReceipt(mime)) throw new ApiError(400, "INVALID_REQUEST", "This file type can't be read automatically — use PDF, JPG, PNG or WebP")

  const base64 = data.toString("base64")
  const file: Anthropic.ContentBlockParam = mime === "application/pdf"
    ? { type: "document", source: { type: "base64", media_type: "application/pdf", data: base64 } }
    : { type: "image", source: { type: "base64", media_type: mime as ImageType, data: base64 } }

  let response
  try {
    response = await anthropic.messages.parse({
      model: MODEL_SMART,
      max_tokens: 1024,
      output_config: { format: zodOutputFormat(ReceiptSchema) },
      system: SYSTEM,
      messages: [{ role: "user", content: [file, { type: "text", text: "Read this receipt." }] }],
    })
  } catch (err) {
    console.error("[receipts/extract] AI call failed:", err)
    throw new ApiError(502, "UNAVAILABLE", "The receipt could not be read right now")
  }
  if (!response.parsed_output) throw new ApiError(502, "UNAVAILABLE", "The receipt could not be read")
  return normalizeReceipt(response.parsed_output)
}

// src/lib/calendarInputs.ts
// Request schemas shared by the calendar API routes.
import { z } from "zod"
import { text } from "@/lib/api"

export const BirthdayInput = z.object({
  name: text(100),
  month: z.number().int().min(1).max(12),
  day: z.number().int().min(1).max(31),
  year: z.number().int().min(1900).max(2100).nullish().transform((y) => y ?? null),
})

/** A date or date-time string JavaScript can parse */
const dateLike = z
  .string()
  .refine((s) => !isNaN(Date.parse(s)), "not a valid date")
  .transform((s) => new Date(s))

export const TravelInput = z
  .object({ destination: text(200), startDate: dateLike, endDate: dateLike })
  .refine((t) => t.endDate >= t.startDate, { message: "End date must be on or after start date", path: ["endDate"] })

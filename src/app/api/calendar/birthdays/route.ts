// src/app/api/calendar/birthdays/route.ts
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { parseBody, withFamily } from "@/lib/api"
import { BirthdayInput } from "@/lib/calendarInputs"

export const POST = withFamily(async (req, { familyId }) => {
  const { name, month, day, year } = await parseBody(req, BirthdayInput)
  const birthday = await prisma.birthday.create({ data: { name, month, day, year, familyId } })
  return NextResponse.json(birthday)
})

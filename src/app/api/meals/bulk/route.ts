// src/app/api/meals/bulk/route.ts
// Change the category / diet / flags of several recipes at once (recipe list → select).
import { NextResponse } from "next/server"
import { z } from "zod"
import { Diet, MealType } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { badRequest, parseBody, withFamily } from "@/lib/api"

const Input = z.object({
  ids: z.array(z.string().min(1)).min(1, "ids must be a non-empty array of strings").max(500),
  mealType: z.enum(MealType).optional(),
  diet: z.enum(Diet).optional(),
  officeFriendly: z.boolean().optional(),
  thirtyMinute: z.boolean().optional(),
})

export const PATCH = withFamily(async (req, { familyId }) => {
  const { ids, ...data } = await parseBody(req, Input)
  if (Object.values(data).every((v) => v === undefined)) throw badRequest("No fields to update")
  await prisma.meal.updateMany({ where: { id: { in: ids }, familyId }, data })
  return NextResponse.json({ ok: true })
})

// src/app/api/kids/wishes/route.ts
// Colouring pictures drawn from a parent's wish: GET list, POST { wish } draws one (takes up to a
// minute). New ones wait for approval; until then only parents outside the kids area see them.
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { ApiError, parseBody, text, withFamily } from "@/lib/api"
import { inKidsMode } from "@/lib/kidsMode"
import { newPictureKey, writePicture } from "@/lib/kidsPictures"
import { drawWish, MAX_WISHES, MAX_WISH_BYTES } from "@/lib/kidsWishes"
import { sniffReceiptType } from "@/lib/receipts"

const select = { id: true, wish: true, approvedAt: true, createdAt: true } as const

export const GET = withFamily(async (req, { familyId, role }) => {
  const all = role !== "MEMBER" && !inKidsMode(req.headers.get("cookie"))
  const wishes = await prisma.kidsWish.findMany({
    where: { familyId, ...(all ? {} : { approvedAt: { not: null } }) }, select, orderBy: { createdAt: "desc" },
  })
  return NextResponse.json({ wishes })
}, { kids: true })

const Create = z.object({ wish: text(200) })

export const POST = withFamily(async (req, { familyId }) => {
  const { wish } = await parseBody(req, Create)
  const area = await prisma.kidsArea.findUnique({ where: { familyId }, select: { childName: true } })
  if (!area) throw new ApiError(409, "CONFLICT", "The kids area is not set up yet")
  if ((await prisma.kidsWish.count({ where: { familyId } })) >= MAX_WISHES) {
    throw new ApiError(409, "CONFLICT", "Too many pictures", { reason: "TOO_MANY" })
  }
  const data = await drawWish(wish, area.childName)
  if (data.length > MAX_WISH_BYTES || !["image/png", "image/jpeg", "image/webp"].includes(sniffReceiptType(data) ?? "")) {
    throw new ApiError(502, "UNAVAILABLE", "The image model sent something that is not a picture", { reason: "UPSTREAM" })
  }
  const storageKey = newPictureKey()
  await writePicture(storageKey, data)
  return NextResponse.json({ wish: await prisma.kidsWish.create({ data: { familyId, wish, storageKey }, select }) })
}, { roles: ["ADMIN", "PARENT"] })

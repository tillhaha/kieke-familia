// src/app/api/kids/pictures/route.ts
// Painted pictures: GET list (newest first), POST a PNG body (`?id=` overwrites that picture —
// the paint game saves the same sheet again while the child keeps painting).
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { ApiError, badRequest, notFound, withFamily } from "@/lib/api"
import { MAX_PICTURES, MAX_PICTURE_BYTES, newPictureKey, writePicture } from "@/lib/kidsPictures"
import { sniffReceiptType } from "@/lib/receipts"

const select = { id: true, createdAt: true, updatedAt: true } as const

export const GET = withFamily(async (_req, { familyId }) => {
  const pictures = await prisma.kidsPicture.findMany({ where: { familyId }, select, orderBy: { createdAt: "desc" } })
  return NextResponse.json({ pictures })
}, { kids: true })

export const POST = withFamily(async (req, { familyId }) => {
  if (Number(req.headers.get("content-length") ?? 0) > MAX_PICTURE_BYTES) throw badRequest("Picture is too large")
  const data = Buffer.from(await req.arrayBuffer())
  if (data.length > MAX_PICTURE_BYTES) throw badRequest("Picture is too large")
  if (sniffReceiptType(data) !== "image/png") throw badRequest("Expected a PNG picture")

  const id = new URL(req.url).searchParams.get("id")
  if (id) {
    const existing = await prisma.kidsPicture.findFirst({ where: { id, familyId } })
    if (!existing) throw notFound("Picture not found")
    await writePicture(existing.storageKey, data)
    const picture = await prisma.kidsPicture.update({ where: { id }, data: { updatedAt: new Date() }, select })
    return NextResponse.json({ picture })
  }
  if ((await prisma.kidsPicture.count({ where: { familyId } })) >= MAX_PICTURES) {
    throw new ApiError(409, "CONFLICT", "Too many pictures")
  }
  const storageKey = newPictureKey()
  await writePicture(storageKey, data)
  const picture = await prisma.kidsPicture.create({ data: { familyId, storageKey }, select })
  return NextResponse.json({ picture })
}, { kids: true })

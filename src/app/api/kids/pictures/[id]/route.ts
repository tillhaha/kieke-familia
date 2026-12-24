// src/app/api/kids/pictures/[id]/route.ts
// One painted picture: GET the PNG (family only), DELETE (parents, not from the kids area).
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { notFound, withFamily } from "@/lib/api"
import { deletePicture, readPicture } from "@/lib/kidsPictures"

async function find(id: string, familyId: string) {
  const picture = await prisma.kidsPicture.findFirst({ where: { id, familyId } })
  if (!picture) throw notFound("Picture not found")
  return picture
}

export const GET = withFamily<{ id: string }>(async (_req, { familyId, params: { id } }) => {
  const { storageKey } = await find(id, familyId)
  const data = await readPicture(storageKey).catch(() => {
    throw notFound("Picture file missing")
  })
  return new NextResponse(new Uint8Array(data), {
    headers: { "Content-Type": "image/png", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  })
}, { kids: true })

export const DELETE = withFamily<{ id: string }>(async (_req, { familyId, params: { id } }) => {
  const { storageKey } = await find(id, familyId)
  await prisma.kidsPicture.delete({ where: { id } })
  await deletePicture(storageKey)
  return NextResponse.json({ ok: true })
}, { roles: ["ADMIN", "PARENT"] })

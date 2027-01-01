// src/app/api/kids/wishes/[id]/route.ts
// One wish picture: GET the file, PATCH { approved } and DELETE (parents, not from the kids area).
import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { notFound, parseBody, withFamily } from "@/lib/api"
import { inKidsMode } from "@/lib/kidsMode"
import { deletePicture, readPicture } from "@/lib/kidsPictures"
import { sniffReceiptType } from "@/lib/receipts"

async function find(id: string, familyId: string) {
  const wish = await prisma.kidsWish.findFirst({ where: { id, familyId } })
  if (!wish) throw notFound("Picture not found")
  return wish
}

export const GET = withFamily<{ id: string }>(async (req, { familyId, role, params: { id } }) => {
  const { storageKey, approvedAt } = await find(id, familyId)
  if (!approvedAt && (role === "MEMBER" || inKidsMode(req.headers.get("cookie")))) throw notFound("Picture not found")
  const data = await readPicture(storageKey).catch(() => {
    throw notFound("Picture file missing")
  })
  return new NextResponse(new Uint8Array(data), {
    headers: {
      "Content-Type": sniffReceiptType(data) ?? "application/octet-stream",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  })
}, { kids: true })

const Approval = z.object({ approved: z.boolean() })

export const PATCH = withFamily<{ id: string }>(async (req, { familyId, params: { id } }) => {
  const { approved } = await parseBody(req, Approval)
  await find(id, familyId)
  const wish = await prisma.kidsWish.update({
    where: { id }, data: { approvedAt: approved ? new Date() : null }, select: { id: true, wish: true, approvedAt: true, createdAt: true },
  })
  return NextResponse.json({ wish })
}, { roles: ["ADMIN", "PARENT"] })

export const DELETE = withFamily<{ id: string }>(async (_req, { familyId, params: { id } }) => {
  const { storageKey } = await find(id, familyId)
  await prisma.kidsWish.delete({ where: { id } })
  await deletePicture(storageKey)
  return NextResponse.json({ ok: true })
}, { roles: ["ADMIN", "PARENT"] })

// src/app/api/meals/[id]/image/route.ts
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { badRequest, notFound, withFamily } from "@/lib/api"
import { writeFile, mkdir, unlink, readFile } from "fs/promises"
import path from "path"
import { MEAL_IMAGE_UPLOAD_DIR as UPLOAD_DIR, findStoredMealImage as findStoredFile } from "@/lib/mealImages"


// Served through this route handler rather than Next's static /public folder:
// in production, Next's router snapshots public/ once at server boot, so files
// written here at runtime 404 until the next restart. Reading them back via a
// route handler re-reads the filesystem on every request instead.
const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
}
const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
}

export const GET = withFamily<{ id: string }>(async (_req, { familyId, params: { id } }) => {
  const meal = await prisma.meal.findFirst({ where: { id, familyId } })
  if (!meal?.imageUrl) throw notFound()

  const filename = await findStoredFile(id)
  if (!filename) throw notFound()

  const ext = filename.split(".").pop() ?? ""
  const buffer = await readFile(path.join(UPLOAD_DIR, filename))
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": CONTENT_TYPES[ext] ?? "application/octet-stream",
      "Cache-Control": "no-store",
    },
  })
})

export const POST = withFamily<{ id: string }>(async (request, { familyId, params: { id } }) => {
  const meal = await prisma.meal.findFirst({ where: { id, familyId } })
  if (!meal) throw notFound()

  let formData: FormData
  try { formData = await request.formData() } catch {
    throw badRequest("Invalid form data")
  }

  const file = formData.get("image")
  if (!(file instanceof File)) throw badRequest("No image provided")

  const ext = ALLOWED_TYPES[file.type]
  if (!ext) throw badRequest("Unsupported image type")

  if (file.size > 10 * 1024 * 1024) throw badRequest("Image too large (max 10 MB)")

  await mkdir(UPLOAD_DIR, { recursive: true })

  // Remove any previously stored file for this meal
  const existing = await findStoredFile(id)
  if (existing) await unlink(path.join(UPLOAD_DIR, existing)).catch(() => {})

  const filename = `${id}-${Date.now()}.${ext}`
  const filepath = path.join(UPLOAD_DIR, filename)
  const buffer = Buffer.from(await file.arrayBuffer())
  await writeFile(filepath, buffer)

  const imageUrl = `/api/meals/${id}/image`
  const updated = await prisma.meal.update({ where: { id }, data: { imageUrl } })

  return NextResponse.json({ meal: updated })
})

export const DELETE = withFamily<{ id: string }>(async (_req, { familyId, params: { id } }) => {
  const meal = await prisma.meal.findFirst({ where: { id, familyId } })
  if (!meal) throw notFound()

  const existing = await findStoredFile(id)
  if (existing) await unlink(path.join(UPLOAD_DIR, existing)).catch(() => {})

  const updated = await prisma.meal.update({ where: { id }, data: { imageUrl: null } })
  return NextResponse.json({ meal: updated })
})

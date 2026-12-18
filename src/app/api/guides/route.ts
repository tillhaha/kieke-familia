// src/app/api/guides/route.ts
// Guide editor: list all guides (drafts included) and create one. Editors only (GUIDE_EDITORS).
import { NextResponse } from "next/server"
import { Prisma } from "@prisma/client"
import { prisma } from "@/lib/prisma"
import { ApiError, badRequest, parseBody, withUser } from "@/lib/api"
import { CreateGuide, assertGuideEditor, guideListSelect, listGuides } from "@/lib/guides"
import { slugify } from "@/lib/guideRules"

export const GET = withUser(async (_req, { userId }) => {
  await assertGuideEditor(userId)
  return NextResponse.json({ guides: await listGuides(true) })
})

export const POST = withUser(async (req, { userId }) => {
  await assertGuideEditor(userId)
  const body = await parseBody(req, CreateGuide)
  const slug = body.slug || slugify(body.title)
  if (!slug) throw badRequest("Please enter a URL name.")
  try {
    const guide = await prisma.guide.create({
      data: { ...body, slug, summary: body.summary ?? null, authorId: userId },
      select: { ...guideListSelect, markdown: true },
    })
    return NextResponse.json({ guide }, { status: 201 })
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new ApiError(409, "CONFLICT", "A guide with this URL name already exists.", { field: "slug" })
    }
    throw err
  }
})

// src/lib/guides.ts
// Server-side helpers for public guide pages: editor check, zod schemas, loaders.
// Pure rules (slugs, public paths, GUIDE_EDITORS parsing) live in guideRules.ts.
import { z } from "zod"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { forbidden, optionalText, text } from "@/lib/api"
import { RESERVED_SLUGS, SLUG_MAX, SLUG_PATTERN, isGuideEditor, parseGuideEditors } from "@/lib/guideRules"

export async function userIsGuideEditor(userId: string | null | undefined): Promise<boolean> {
  if (!userId) return false
  const editors = parseGuideEditors(process.env.GUIDE_EDITORS)
  if (editors.size === 0) return false
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, username: true } })
  return isGuideEditor(user, editors)
}

/** For API routes: 403 unless the user is listed in GUIDE_EDITORS */
export async function assertGuideEditor(userId: string) {
  if (!(await userIsGuideEditor(userId))) throw forbidden("Only guide editors can do this.")
}

/** For server pages: is the current visitor a guide editor? */
export async function sessionIsGuideEditor(): Promise<boolean> {
  const session = await getServerSession(authOptions)
  return userIsGuideEditor(session?.user?.id)
}

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .max(SLUG_MAX)
  .regex(SLUG_PATTERN, "The URL name may only contain a–z, 0–9 and single hyphens.")
  .refine((s) => !RESERVED_SLUGS.has(s), "This URL name is reserved.")

export const MARKDOWN_MAX = 200_000

export const CreateGuide = z.object({
  title: text(200),
  slug: slug.optional(),
  summary: optionalText(500),
  markdown: z.string().max(MARKDOWN_MAX).default(""),
  published: z.boolean().default(false),
})

export const UpdateGuide = z.object({
  title: text(200).optional(),
  slug: slug.optional(),
  summary: optionalText(500),
  markdown: z.string().max(MARKDOWN_MAX).optional(),
  published: z.boolean().optional(),
})

export const guideListSelect = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  published: true,
  updatedAt: true,
} as const

/** Published guides for the public overview (editors also see drafts) */
export function listGuides(includeDrafts: boolean) {
  return prisma.guide.findMany({
    where: includeDrafts ? {} : { published: true },
    select: guideListSelect,
    orderBy: { updatedAt: "desc" },
  })
}

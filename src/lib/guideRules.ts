// src/lib/guideRules.ts
// Pure helpers for public guide pages (/guides): slugs, who may edit, which paths are public.
// No Prisma / Next imports so they can be unit-tested and used in the proxy.

/** Paths under /guides that belong to the editor, not to a guide */
export const RESERVED_SLUGS = new Set(["edit", "new"])

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const SLUG_MAX = 80

/** "AI Agent OS – Überblick" → "ai-agent-os-ueberblick" */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, SLUG_MAX)
    .replace(/-+$/g, "")
}

/**
 * GUIDE_EDITORS is a comma-separated list of e-mail addresses and/or usernames
 * ("me@example.com, till"). Unset or empty = nobody can edit guides.
 */
export function parseGuideEditors(raw: string | undefined): Set<string> {
  return new Set(
    (raw ?? "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  )
}

export function isGuideEditor(
  user: { email?: string | null; username?: string | null } | null | undefined,
  editors: Set<string>,
): boolean {
  if (!user) return false
  return [user.email, user.username].some((v) => !!v && editors.has(v.toLowerCase()))
}

/**
 * Pages reachable without a session: legal pages, the guides overview and each guide.
 * The guide editor (/guides/edit…) still needs a session.
 */
export function isPublicPage(pathname: string): boolean {
  if (pathname === "/imprint" || pathname === "/privacy" || pathname === "/guides") return true
  const m = pathname.match(/^\/guides\/([^/]+)\/?$/)
  return !!m && !RESERVED_SLUGS.has(m[1])
}

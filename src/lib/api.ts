// src/lib/api.ts
// Shared plumbing for API route handlers: session check (withUser / withFamily), request
// validation with zod (parseBody / parseQuery) and one error format `{ error, code }`.
//
//   export const POST = withFamily(async (req, { familyId }) => {
//     const body = await parseBody(req, CreateTask)
//     ...
//     return NextResponse.json({ task })
//   })
//
// Throwing an ApiError (or the helpers below) answers with that status; any other error is
// logged as "[METHOD /path]" and answered 500 INTERNAL.
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import type { Role } from "@prisma/client"
import { z } from "zod"
import { authOptions } from "@/lib/auth"
import { inKidsMode } from "@/lib/kidsMode"

export type ErrorCode =
  | "UNAUTHORIZED" // not signed in
  | "NO_FAMILY" // signed in but not in a family yet (onboarding)
  | "FORBIDDEN" // wrong role / not the owner
  | "NOT_FOUND"
  | "INVALID_REQUEST" // body / query / params failed validation
  | "CONFLICT"
  | "UNAVAILABLE" // a module is switched off or an upstream service is unreachable
  | "INTERNAL"

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: ErrorCode,
    message: string,
    /** Extra fields merged into the JSON answer */
    public extra?: Record<string, unknown>,
  ) {
    super(message)
  }
}

export const notFound = (what = "Not found") => new ApiError(404, "NOT_FOUND", what)
export const forbidden = (why = "Forbidden") => new ApiError(403, "FORBIDDEN", why)
export const badRequest = (why: string) => new ApiError(400, "INVALID_REQUEST", why)

export function errorResponse(err: ApiError) {
  return NextResponse.json({ error: err.message, code: err.code, ...err.extra }, { status: err.status })
}

type RouteCtx<P> = { params: Promise<P> }

export type UserCtx<P> = {
  userId: string
  /** null while the user hasn't created or joined a family */
  familyId: string | null
  role: Role | null
  params: P
}
export type FamilyCtx<P> = UserCtx<P> & { familyId: string; role: Role }

type Handler<C> = (req: Request, ctx: C) => Promise<Response> | Response

async function run(req: Request, fn: () => Promise<Response> | Response): Promise<Response> {
  try {
    return await fn()
  } catch (err) {
    if (err instanceof ApiError) return errorResponse(err)
    console.error(`[${req.method} ${new URL(req.url).pathname}]`, err)
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL" }, { status: 500 })
  }
}

async function sessionCtx<P>(req: Request, routeCtx: RouteCtx<P> | undefined, kids = false): Promise<UserCtx<P>> {
  // A device in the kids area may only use the routes made for it, whoever is signed in
  if (!kids && inKidsMode(req.headers.get("cookie"))) throw forbidden("Not available in the kids area")
  const session = await getServerSession(authOptions)
  const user = session?.user
  if (!user?.id) throw new ApiError(401, "UNAUTHORIZED", "Unauthorized")
  return {
    userId: user.id,
    familyId: user.familyId ?? null,
    role: user.role ?? null,
    params: (routeCtx ? await routeCtx.params : {}) as P,
  }
}

/** Any signed-in user, with or without a family (onboarding, profile, private data) */
export function withUser<P = Record<string, never>>(handler: Handler<UserCtx<P>>) {
  return (req: Request, routeCtx: RouteCtx<P>) => run(req, async () => handler(req, await sessionCtx(req, routeCtx)))
}

/**
 * A signed-in member of a family; `roles` limits it further (e.g. ["ADMIN", "PARENT"]).
 * `kids: true` also allows it while the device is in the kids area — only for /api/kids routes.
 */
export function withFamily<P = Record<string, never>>(
  handler: Handler<FamilyCtx<P>>,
  opts: { roles?: Role[]; kids?: boolean } = {},
) {
  return (req: Request, routeCtx: RouteCtx<P>) =>
    run(req, async () => {
      const ctx = await sessionCtx(req, routeCtx, opts.kids)
      if (!ctx.familyId) throw new ApiError(403, "NO_FAMILY", "No family")
      const role = ctx.role ?? "MEMBER"
      if (opts.roles && !opts.roles.includes(role)) throw forbidden()
      return handler(req, { ...ctx, familyId: ctx.familyId, role })
    })
}

/**
 * 400 for the first failing field. Messages written in a schema as full sentences
 * ("Password must be at least 8 characters") are passed through for the UI; zod's own
 * generic ones get the field name in front ("dueDate: Invalid input: …").
 */
export function invalid(error: z.ZodError, fallback = "body"): ApiError {
  const issue = error.issues[0]
  const field = issue?.path.join(".") || fallback
  const message = issue?.message ?? "invalid"
  const generic = /^(Invalid|Too (small|big)|Unrecognized|Expected)|^[a-z]/.test(message)
  return new ApiError(400, "INVALID_REQUEST", generic ? `${field}: ${message}` : message, { field })
}

/** JSON body checked against a schema; 400 INVALID_REQUEST naming the failing field otherwise */
export async function parseBody<S extends z.ZodType>(req: Request, schema: S): Promise<z.infer<S>> {
  let raw: unknown
  try {
    raw = await req.json()
  } catch {
    throw badRequest("Invalid JSON body")
  }
  const parsed = schema.safeParse(raw)
  if (!parsed.success) throw invalid(parsed.error)
  return parsed.data
}

/** Query string checked against a schema (values are strings; use z.coerce / transforms) */
export function parseQuery<S extends z.ZodType>(req: Request, schema: S): z.infer<S> {
  const params = Object.fromEntries(new URL(req.url).searchParams)
  const parsed = schema.safeParse(params)
  if (!parsed.success) throw invalid(parsed.error, "query")
  return parsed.data
}

// ── Common field schemas ─────────────────────────────────

/** YYYY-MM-DD that is a real calendar date */
export const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "expected YYYY-MM-DD")
  .refine((s) => {
    const d = new Date(`${s}T00:00:00Z`)
    return !isNaN(d.getTime()) && d.toISOString().startsWith(s)
  }, "not a valid date")

/** "HH:MM", 00:00–23:59 */
export const clockTime = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "expected HH:MM")

/** Trimmed non-empty string up to `max` characters */
export const text = (max: number) => z.string().trim().min(1, "required").max(max)

/**
 * Optional text: "" / whitespace / null → null (clears it); a missing key stays undefined
 * (= leave unchanged), so update schemas don't wipe fields that weren't sent.
 */
export const optionalText = (max: number) =>
  z
    .string()
    .max(max)
    .nullish()
    .transform((s) => (s === undefined ? undefined : s?.trim() ? s.trim() : null))

/** UTC midnight Date for a YYYY-MM-DD (how @db.Date columns are written) */
export const dateFromIso = (s: string) => new Date(`${s}T00:00:00.000Z`)

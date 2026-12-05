import { describe, expect, it } from "vitest"
import { z } from "zod"
import { ApiError, invalid, isoDate, optionalText, parseBody, parseQuery, text } from "@/lib/api"

const req = (body: string) => new Request("http://x/api/test", { method: "POST", body })

describe("parseBody", () => {
  const Schema = z.object({ name: text(10), when: isoDate.optional() })

  it("returns the parsed data", async () => {
    await expect(parseBody(req('{"name":"  Milch "}'), Schema)).resolves.toEqual({ name: "Milch" })
  })

  it("answers 400 for broken JSON", async () => {
    const err = await parseBody(req("{"), Schema).catch((e) => e)
    expect(err).toBeInstanceOf(ApiError)
    expect(err).toMatchObject({ status: 400, code: "INVALID_REQUEST", message: "Invalid JSON body" })
  })

  it("names the failing field", async () => {
    const err = await parseBody(req('{"name":"x","when":"2026-02-30"}'), Schema).catch((e) => e)
    expect(err).toMatchObject({ status: 400, message: "when: not a valid date", extra: { field: "when" } })
  })
})

describe("invalid", () => {
  it("passes full-sentence messages through", () => {
    const r = z.object({ pw: z.string().min(8, "Password must be at least 8 characters") }).safeParse({ pw: "x" })
    expect(invalid(r.error!).message).toBe("Password must be at least 8 characters")
  })
})

describe("field schemas", () => {
  it("isoDate rejects impossible dates", () => {
    expect(isoDate.safeParse("2026-12-04").success).toBe(true)
    expect(isoDate.safeParse("2026-13-01").success).toBe(false)
    expect(isoDate.safeParse("4.12.2026").success).toBe(false)
  })

  it("optionalText turns blanks into null", () => {
    expect(optionalText(5).parse("  ")).toBeNull()
    expect(optionalText(5).parse(null)).toBeNull()
    // a key that wasn't sent must not clear the field in an update
    expect(z.object({ d: optionalText(5).optional() }).parse({})).toEqual({})
    expect(optionalText(5).parse(" ab ")).toBe("ab")
  })

  it("parseQuery reads the search params", () => {
    const q = parseQuery(new Request("http://x/?from=2026-12-01"), z.object({ from: isoDate }))
    expect(q).toEqual({ from: "2026-12-01" })
  })
})

// src/lib/kidsMode.ts
// "This device is in the kids area" = the KIDS_COOKIE is set (httpOnly). It only ever takes
// rights away: src/proxy.ts keeps the browser on /kids and src/lib/api.ts refuses every route
// that isn't made for it. A parent's PIN removes it. No server imports (used by the proxy).

export const KIDS_COOKIE = "kieke-kids"
/** localStorage twin of the cookie, readable by the page: pages restored by "back" reload themselves */
export const KIDS_FLAG = "kieke-kids"

export function inKidsMode(cookieHeader: string | null): boolean {
  return (cookieHeader ?? "").split(";").some((c) => c.trim().startsWith(`${KIDS_COOKIE}=`))
}

/** The kids area itself and its sound files */
export function isKidsPath(pathname: string): boolean {
  return pathname === "/kids" || pathname.startsWith("/kids-audio/")
}

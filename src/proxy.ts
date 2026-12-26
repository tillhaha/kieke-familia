// src/proxy.ts
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"
import { isPublicPage } from "@/lib/guideRules"
import { KIDS_COOKIE, isKidsPath } from "@/lib/kidsMode"

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  // Kids area: the device stays on /kids until a parent enters the PIN (/api/kids/pin)
  if (request.cookies.has(KIDS_COOKIE)) {
    const signedIn = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })
    if (signedIn) {
      return isKidsPath(pathname) ? NextResponse.next() : NextResponse.redirect(new URL("/kids", request.url))
    }
    // Signed out: nothing left to protect, and the sign-in page must stay reachable
    const res = NextResponse.redirect(new URL(pathname === "/kids" ? "/?callbackUrl=/kids" : "/", request.url))
    res.cookies.delete(KIDS_COOKIE)
    return res
  }

  // Legal pages and published guides are for everyone (signed out, or signed in without a family)
  if (isPublicPage(pathname)) return NextResponse.next()

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })

  // Unauthenticated: redirect to sign-in (home page) for protected routes
  if (!token) {
    if (pathname === "/" || pathname === "/onboarding") return NextResponse.next()
    const signInUrl = new URL("/", request.url)
    signInUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(signInUrl)
  }

  // Authenticated but no family: redirect to onboarding
  if (!token.familyId && pathname !== "/onboarding") {
    return NextResponse.redirect(new URL("/onboarding", request.url))
  }

  // Already in a family but on onboarding: redirect home
  if (token.familyId && pathname === "/onboarding") {
    return NextResponse.redirect(new URL("/", request.url))
  }
}

export const config = {
  // App icons and the web manifest must be reachable without a session —
  // iOS/browsers fetch them anonymously when adding the app to the home screen.
  // theme-init.js runs on every page, including the sign-in page.
  matcher: ["/((?!api|_next/static|_next/image|favicon\\.ico|icon\\.svg|apple-icon|manifest\\.webmanifest|kids\\.webmanifest|kieke-icon-|theme-init\\.js).*)"],
}

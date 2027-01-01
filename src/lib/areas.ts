// The app's three areas. The page you are on decides the area, nothing is stored, so links and
// bookmarks always open in the right one. A new page belongs into PAGES.

export const AREAS = ["family", "personal", "kids"] as const
export type Area = (typeof AREAS)[number]

/** Where the switch leads */
export const AREA_HOME: Record<Area, string> = { family: "/", personal: "/personal", kids: "/kids-overview" }

/** First path segment → area; pages that belong to none (settings, guides, legal pages) aren't listed */
const PAGES: Record<string, Area> = {
  "": "family", week: "family", calendar: "family", meals: "family", shopping: "family", tasks: "family", heating: "family",
  personal: "personal", thoughts: "personal", travel: "personal",
  "kids-overview": "kids", "kids-pictures": "kids", "kids-wishes": "kids",
}

const segment = (pathname: string) => pathname.split("/")[1] ?? ""

export function areaOf(pathname: string): Area | null {
  const name = segment(pathname)
  return Object.hasOwn(PAGES, name) ? PAGES[name] : null
}

/** Is `href` the menu entry for this page? Sub-pages count, and the calendar is reached from the week. */
export function isCurrentPage(href: string, pathname: string): boolean {
  const name = segment(pathname)
  return segment(href) === (name === "calendar" ? "week" : name)
}

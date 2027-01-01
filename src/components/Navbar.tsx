// src/components/Navbar.tsx
// The bar at the top: switch between the three areas (src/lib/areas.ts), the pages of the current
// one, assistant and account. On phones the pages are a bar at the bottom of the screen instead.
"use client"

import { useSession, signOut } from "next-auth/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useRef, useEffect } from "react"
import {
  Bot, Brain, CalendarDays, CheckSquare, House, Image, LayoutGrid, Lock, LogOut, Plane, Rabbit, Settings, ShoppingCart, Sparkles, Thermometer, UtensilsCrossed, WandSparkles,
  type LucideIcon,
} from "lucide-react"
import { useTranslation } from "@/lib/i18n/LanguageContext"
import { AREAS, AREA_HOME, areaOf, isCurrentPage, type Area } from "@/lib/areas"
import { useHeatingStatus } from "./heatingStatus"
import { AssistantPanel } from "./assistant/AssistantPanel"
import { useFamilyFeatures } from "./FamilyFeatures"
import { KIDS_FLAG } from "@/lib/kidsMode"
import styles from "./navbar.module.css"

type Page = { href: string; label: string; icon: LucideIcon }

export function Navbar() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  // The panel stays mounted after the first open, so a chat survives closing it and navigating
  const [assistant, setAssistant] = useState<"never" | "open" | "closed">("never")
  const ref = useRef<HTMLDivElement>(null)
  const { t } = useTranslation()
  const { features } = useFamilyFeatures()
  const heating = useHeatingStatus(!!features?.heating && pathname !== "/kids")

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", onClick)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onClick)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  // "Back" out of the kids area may bring this page back from the browser's memory: load it
  // again, so the server decides (src/proxy.ts) whether it may be shown
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted && localStorage.getItem(KIDS_FLAG)) window.location.reload()
    }
    window.addEventListener("pageshow", onShow)
    return () => window.removeEventListener("pageshow", onShow)
  }, [])

  // The kids area has no way into the rest of the app
  if (pathname === "/kids") return null

  const inFamily = !!session?.user?.familyId
  const area = inFamily ? areaOf(pathname) : null
  const name = session?.user?.name || session?.user?.email || "?"

  const areaInfo: Record<Area, { label: string; icon: LucideIcon }> = {
    family: { label: t.nav.family, icon: House },
    personal: { label: t.nav.personal, icon: Lock },
    kids: { label: t.nav.kids, icon: Rabbit },
  }
  // The kids area needs setting up first (Settings → Kids area)
  const areas = AREAS.filter((a) => a !== "kids" || features?.kids || area === "kids")

  const pagesOf: Record<Area, Page[]> = {
    family: [
      { href: "/", label: t.nav.start, icon: House },
      { href: "/week", label: t.nav.week, icon: CalendarDays },
      { href: "/meals", label: t.nav.recipes, icon: UtensilsCrossed },
      { href: "/shopping", label: t.nav.shopping, icon: ShoppingCart },
      { href: "/tasks", label: t.nav.tasks, icon: CheckSquare },
      // Optional module (Settings → Family → Features)
      ...(features?.heating ? [{ href: "/heating", label: t.nav.heating, icon: Thermometer }] : []),
    ],
    personal: [
      { href: "/personal", label: t.nav.start, icon: House },
      { href: "/thoughts", label: t.nav.thoughts, icon: Brain },
      { href: "/travel", label: t.nav.travel, icon: Plane },
    ],
    kids: [
      { href: "/kids-overview", label: t.nav.overview, icon: LayoutGrid },
      { href: "/kids-pictures", label: t.nav.pictures, icon: Image },
      { href: "/kids-wishes", label: t.nav.wishes, icon: WandSparkles },
    ],
  }
  const pages = area ? pagesOf[area] : []

  const heatingLabel = heating && {
    online: t.heating.statusOnline, offline: t.heating.statusOffline, error: t.heating.statusError,
    pairing: t.heating.statusPairing, disconnected: t.heating.statusDisconnected,
  }[heating]
  const pageLink = (className: string, iconSize: number) =>
    pages.map(({ href, label, icon: Icon }) => {
      const status = href === "/heating" ? heatingLabel : null
      return (
        <Link key={href} href={href} className={className} aria-current={isCurrentPage(href, pathname) ? "page" : undefined}
          title={status || undefined} aria-label={status ? `${label}: ${status}` : undefined}>
          <span className={styles.pageIcon}><Icon size={iconSize} strokeWidth={1.9} /></span>
          <span className={styles.pageLabel}>{label}</span>
          {status && <span className={`${styles.heatingDot} ${styles[`heating_${heating}`]}`} />}
        </Link>
      )
    })

  return (
    <>
      <header className={styles.navbar}>
        <div className={styles.inner}>
          <Link href="/" className={`${styles.logo} ${inFamily ? styles.logoSmall : ""}`} aria-label="YourKieke">
            <Bot size={inFamily ? 20 : 17} strokeWidth={2.5} />
            {!inFamily && <span>YourKieke</span>}
          </Link>

          {inFamily && (
            <nav className={styles.areas} aria-label={t.nav.areas}>
              {areas.map((a) => {
                const { label, icon: Icon } = areaInfo[a]
                return (
                  <Link key={a} href={AREA_HOME[a]} className={styles.area} aria-current={a === area ? "true" : undefined}>
                    <Icon size={14} strokeWidth={2.25} />
                    {label}
                  </Link>
                )
              })}
            </nav>
          )}

          {pages.length > 0 && <nav className={styles.pages} aria-label={t.nav.pages}>{pageLink(styles.page, 14)}</nav>}

          {session && (
            <div className={styles.tools}>
              {inFamily && (
                <button
                  type="button"
                  className={`${styles.toolBtn} ${assistant === "open" ? styles.toolBtnActive : ""}`}
                  onClick={() => setAssistant((a) => (a === "open" ? "closed" : "open"))}
                  aria-label={t.assistant.open}
                  aria-expanded={assistant === "open"}
                  title={t.assistant.title}
                >
                  <Sparkles size={18} strokeWidth={2} />
                </button>
              )}
              <div className={styles.account} ref={ref}>
                <button type="button" className={styles.toolBtn} onClick={() => setOpen((v) => !v)} aria-label={t.nav.account} aria-expanded={open} title={name}>
                  <span className={styles.avatar}>{name[0].toUpperCase()}</span>
                </button>
                {open && (
                  <div className={styles.dropdown}>
                    <span className={styles.dropdownName}>{name}</span>
                    {inFamily && (
                      <Link href="/settings" className={styles.dropdownItem} onClick={() => setOpen(false)}>
                        <Settings size={15} strokeWidth={2} />
                        {t.nav.settings}
                      </Link>
                    )}
                    <button type="button" className={`${styles.dropdownItem} ${styles.dropdownItemDanger}`} onClick={() => signOut({ callbackUrl: "/" })}>
                      <LogOut size={15} strokeWidth={2} />
                      {t.nav.signOut}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Phones only; globals.css keeps room for it (--bottom-bar) */}
      {pages.length > 0 && <nav className={styles.bottomBar} data-bottom-bar aria-label={t.nav.pages}>{pageLink(styles.tab, 21)}</nav>}

      {inFamily && assistant !== "never" && (
        <AssistantPanel open={assistant === "open"} onClose={() => setAssistant("closed")} />
      )}
    </>
  )
}

// src/app/kids/layout.tsx
import type { Metadata, Viewport } from "next"
import { Andika } from "next/font/google"

// Made for children learning to read: simple, unmistakable letter and number shapes
const andika = Andika({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-kids" })

// Added to the home screen from /kids, it is an app of its own: own icon, opens the kids area
export const metadata: Metadata = {
  title: "Kieke Kinder",
  manifest: "/kids.webmanifest",
  appleWebApp: { title: "Kieke Kinder" },
  icons: { icon: "/kieke-icon-kids-192.png", apple: "/kieke-icon-kids-180.png" },
}
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, viewportFit: "cover", themeColor: "#7fd0ee" }

export default function KidsLayout({ children }: { children: React.ReactNode }) {
  return <div className={andika.variable} data-kids>{children}</div>
}

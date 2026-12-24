// src/app/kids/layout.tsx
import type { Metadata, Viewport } from "next"
import { Andika } from "next/font/google"

// Made for children learning to read: simple, unmistakable letter and number shapes
const andika = Andika({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-kids" })

export const metadata: Metadata = { title: "Kieke Kinder" }
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, viewportFit: "cover", themeColor: "#7fd0ee" }

export default function KidsLayout({ children }: { children: React.ReactNode }) {
  return <div className={andika.variable} data-kids>{children}</div>
}

// src/app/layout.tsx

import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "YourKieke - Shared Family Management",
  description: "A comprehensive platform for family coordination, calendar, and planning.",
  // Label under the icon when saved to the iOS home screen.
  appleWebApp: { title: "Kieke" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Stops iOS from auto-zooming on input focus (and getting stuck zoomed in).
  // iOS still allows manual pinch-zoom, so accessibility is unaffected there.
  maximumScale: 1,
  // Gives env(safe-area-inset-bottom) a value, so the bottom bar stays above the iPhone's home indicator.
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // theme-init.js sets data-theme before React hydrates; that mismatch is intended
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        {/* Sets data-theme on <html> before first paint; Next injects it into <head> */}
        <Script src="/theme-init.js" strategy="beforeInteractive" />
        <Providers>
          <div className="appShell">
            <Navbar />
            {children}
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  );
}

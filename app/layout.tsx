import type { ReactNode } from "react"
import type { Metadata } from "next"
import { Fraunces, Geist } from "next/font/google"
import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { Providers } from "@/components/providers"
import { Toaster } from "@/components/ui/sonner"

import "@/styles/globals.css"

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" })
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces" })

const description =
  "Search, explore and compare more than 8,000 wines by critic scores, grape, region and producer."
const ogImage =
  "https://res.cloudinary.com/winecompare/image/upload/v1682636470/og.jpg"

export const metadata: Metadata = {
  metadataBase: new URL("https://wine-match.vercel.app"),
  title: { default: "Wine Match", template: "%s - Wine Match" },
  description,
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: "Wine Match",
    description,
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    site: "@wine-match",
    images: [ogImage],
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${fraunces.variable}`}
      suppressHydrationWarning
    >
      <body>
        <Providers>
          <div className="flex min-h-svh flex-col">
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </div>
          <Toaster position="bottom-right" />
        </Providers>
      </body>
    </html>
  )
}

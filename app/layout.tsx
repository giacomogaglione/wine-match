import type { ReactNode } from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import Footer from "@/components/footer"
import Navbar from "@/components/navbar"
import { Providers } from "@/components/providers"

import "@/styles/globals.css"
import "@/styles/index.css"

const fontSans = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const description =
  "The most extensive source of wines, spumanti and champagnes."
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
    <html lang="en" className={fontSans.variable} suppressHydrationWarning>
      <body>
        <Providers>
          <div className="gradient-bg flex min-h-screen flex-col">
            <Navbar />
            <main className="mx-auto w-full max-w-7xl grow px-4">
              {children}
              <Footer />
            </main>
          </div>
        </Providers>
      </body>
    </html>
  )
}

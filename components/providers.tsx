"use client"

import type { ReactNode } from "react"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Analytics } from "@vercel/analytics/react"
import { ThemeProvider } from "next-themes"

export function Providers({ children }: { children: ReactNode }) {
  return (
    // Light unless the visitor picks dark with the header toggle: the bottle
    // photos are made for a white background.
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
      <Analytics />
    </ThemeProvider>
  )
}

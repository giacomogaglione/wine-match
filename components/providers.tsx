"use client"

import { useState, type ReactNode } from "react"
import { MyUserContextProvider } from "@/utils/use-user"
import { Analytics } from "@vercel/analytics/react"
import { ThemeProvider } from "next-themes"

import { createBrowserSupabaseClient } from "@supabase/auth-helpers-nextjs"
import { SessionContextProvider } from "@supabase/auth-helpers-react"

export function Providers({ children }: { children: ReactNode }) {
  const [supabase] = useState(() => createBrowserSupabaseClient())

  return (
    <SessionContextProvider supabaseClient={supabase}>
      <MyUserContextProvider>
        <ThemeProvider attribute="class" defaultTheme="dark">
          <Analytics />
          {children}
        </ThemeProvider>
      </MyUserContextProvider>
    </SessionContextProvider>
  )
}

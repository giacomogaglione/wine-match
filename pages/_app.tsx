import { useState } from "react"
import type { AppProps } from "next/app"
import { Inter as FontSans } from "next/font/google"
import Head from "next/head"
import Layout from "@/components/layout"
import { MyUserContextProvider } from "@/utils/use-user"
import { Analytics } from "@vercel/analytics/react"
import { ThemeProvider } from "next-themes"

import { createBrowserSupabaseClient } from "@supabase/auth-helpers-nextjs"
import { Session, SessionContextProvider } from "@supabase/auth-helpers-react"

import "@/styles/globals.css"
import "@/styles/index.css"

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

function App({
  Component,
  pageProps,
}: AppProps<{
  initialSession: Session
}>) {
  const [supabase] = useState(() => createBrowserSupabaseClient())

  return (
    <>
      <Head>
        <style>{`:root { --font-inter: ${fontSans.style.fontFamily}; }`}</style>
      </Head>
      <SessionContextProvider
        supabaseClient={supabase}
        initialSession={pageProps.initialSession}
      >
        <MyUserContextProvider>
          <ThemeProvider attribute="class" defaultTheme="dark">
            <Analytics />
            <Layout>
              <Component {...pageProps} />
            </Layout>
          </ThemeProvider>
        </MyUserContextProvider>
      </SessionContextProvider>
    </>
  )
}

export default App

import type { Metadata } from "next"
import { AuthForm } from "@/components/auth/auth-form"
import { safeNext } from "@/lib/auth/redirect"

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
}

type Props = { searchParams: Promise<{ next?: string | string[] }> }

export default async function SignInPage({ searchParams }: Props) {
  const next = safeNext((await searchParams).next)
  return <AuthForm mode="sign-in" next={next} />
}

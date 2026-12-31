import type { Metadata } from "next"
import { AuthForm } from "@/components/auth/auth-form"
import { safeNext } from "@/lib/auth/redirect"

export const metadata: Metadata = {
  title: "Create account",
  robots: { index: false },
}

type Props = { searchParams: Promise<{ next?: string | string[] }> }

export default async function SignUpPage({ searchParams }: Props) {
  const next = safeNext((await searchParams).next)
  return <AuthForm mode="sign-up" next={next} />
}

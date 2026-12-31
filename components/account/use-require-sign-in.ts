"use client"

import { usePathname, useRouter } from "next/navigation"
import { signInHref } from "@/lib/auth/redirect"
import { toast } from "sonner"

/** Tells a signed-out visitor why nothing was saved, with a way to sign in. */
export function useRequireSignIn() {
  const router = useRouter()
  const pathname = usePathname()

  return (what: string) =>
    toast(`Sign in to ${what}`, {
      description: "It is free and takes a few seconds.",
      action: {
        label: "Sign in",
        onClick: () => router.push(signInHref(pathname)),
      },
    })
}

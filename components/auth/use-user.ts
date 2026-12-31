"use client"

import { authClient } from "@/lib/auth/client"

/** The signed-in user in client components; null while loading or signed out. */
export function useUser() {
  const { data, isPending } = authClient.useSession()
  return { user: data?.user ?? null, isPending }
}

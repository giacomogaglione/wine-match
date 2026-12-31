"use client"

import { useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { authClient } from "@/lib/auth/client"
import { signInHref } from "@/lib/auth/redirect"
import { useSaved } from "@/store/saved-store"
import { HeartIcon, LogOutIcon, UserIcon, WineIcon } from "lucide-react"
import { toast } from "sonner"

import { useUser } from "./use-user"

/** Header button: a sign-in link, or the account menu when signed in. */
export function UserMenu() {
  const router = useRouter()
  const pathname = usePathname()
  const { user, isPending } = useUser()
  const userId = user?.id ?? null

  // Keep the saved lists in step with who is signed in. The header is on
  // every page, so this is the one place that loads them.
  useEffect(() => {
    if (isPending) return
    if (userId) void useSaved.getState().load(userId)
    else useSaved.getState().clear()
  }, [userId, isPending])

  if (!user) {
    return (
      <Button
        asChild
        variant="ghost"
        size="lg"
        // Hold the space while the session loads, without a flash of "Sign in".
        className={isPending ? "invisible" : undefined}
      >
        <Link href={signInHref(pathname)} prefetch={false}>
          Sign in
        </Link>
      </Button>
    )
  }

  const signOut = async () => {
    try {
      await authClient.signOut()
    } catch {
      toast.error("Could not sign out. Please try again.")
      return
    }
    if (pathname.startsWith("/account")) router.push("/")
    router.refresh()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-lg" aria-label="Your account">
          <UserIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="flex flex-col">
          <span className="truncate text-foreground">{user.name}</span>
          <span className="truncate font-normal">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/account#cellar">
              <WineIcon />
              My cellar
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/account#favourites">
              <HeartIcon />
              Favourites
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => void signOut()}>
          <LogOutIcon />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

"use client"

import { setFavourite } from "@/app/account/actions"
import { useUser } from "@/components/auth/use-user"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useSaved } from "@/store/saved-store"
import { HeartIcon } from "lucide-react"
import { toast } from "sonner"

import { useRequireSignIn } from "./use-require-sign-in"

type Props = {
  wine: { id: number; name?: string | null }
  /** "icon" for cards, "full" for a labelled button on detail pages. */
  variant?: "icon" | "full"
  className?: string
}

export function FavouriteToggle({ wine, variant = "icon", className }: Props) {
  const { user } = useUser()
  const requireSignIn = useRequireSignIn()
  const isFavourite = useSaved((state) => state.favourites.includes(wine.id))
  const active = Boolean(user) && isFavourite

  const toggle = async () => {
    if (!user) {
      requireSignIn("save favourites")
      return
    }
    const wanted = !isFavourite
    const { setFavourite: setLocal } = useSaved.getState()
    // Show the change at once; undo it if the server says no.
    setLocal(wine.id, wanted)
    try {
      const result = await setFavourite(wine.id, wanted)
      if (!result.ok) throw new Error(result.error)
    } catch (error) {
      setLocal(wine.id, !wanted)
      toast.error("Could not update favourites", {
        description: error instanceof Error ? error.message : undefined,
      })
    }
  }

  const label = active ? "Remove from favourites" : "Add to favourites"
  const heart = <HeartIcon className={cn(active && "fill-current")} />

  if (variant === "full") {
    return (
      <Button
        variant={active ? "secondary" : "outline"}
        size="lg"
        aria-pressed={active}
        onClick={toggle}
        className={className}
      >
        <HeartIcon
          data-icon="inline-start"
          className={cn(active && "fill-current text-primary")}
        />
        {active ? "Favourite" : "Add to favourites"}
      </Button>
    )
  }

  return (
    <Button
      variant="secondary"
      size="icon"
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={toggle}
      className={cn(
        "rounded-full border-border shadow-sm",
        active && "text-primary",
        className
      )}
    >
      {heart}
    </Button>
  )
}

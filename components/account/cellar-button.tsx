"use client"

import { useState } from "react"
import { useUser } from "@/components/auth/use-user"
import { Button } from "@/components/ui/button"
import { useSaved } from "@/store/saved-store"
import { CheckIcon, WineIcon } from "lucide-react"

import { CellarDialog } from "./cellar-dialog"
import { useRequireSignIn } from "./use-require-sign-in"

type Props = {
  wine: { id: number; name?: string | null; year?: string | null }
  className?: string
}

/** "Add to cellar" on a wine page; shows the bottle count once it is in. */
export function CellarButton({ wine, className }: Props) {
  const { user } = useUser()
  const requireSignIn = useRequireSignIn()
  const [open, setOpen] = useState(false)
  const saved = useSaved((state) =>
    state.cellar.find((item) => item.wine_id === wine.id)
  )
  const entry = user ? saved : undefined

  return (
    <>
      <Button
        variant={entry ? "secondary" : "outline"}
        size="lg"
        className={className}
        onClick={() =>
          user ? setOpen(true) : requireSignIn("build your cellar")
        }
      >
        {entry ? (
          <CheckIcon data-icon="inline-start" />
        ) : (
          <WineIcon data-icon="inline-start" />
        )}
        {entry
          ? `In your cellar: ${entry.quantity} ${entry.quantity === 1 ? "bottle" : "bottles"}`
          : "Add to cellar"}
      </Button>
      <CellarDialog
        wine={wine}
        entry={entry}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  )
}

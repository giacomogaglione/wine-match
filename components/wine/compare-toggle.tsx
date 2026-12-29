"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { compareHref, MAX_COMPARE } from "@/lib/compare"
import { cn } from "@/lib/utils"
import { useCompareList, useStore } from "@/store/compare-store"
import type { WineSummary } from "@/types/types"
import { CheckIcon, ScaleIcon } from "lucide-react"
import { toast } from "sonner"

type Props = {
  wine: WineSummary
  /** "icon" for cards, "full" for a labelled button on detail pages. */
  variant?: "icon" | "full"
  className?: string
}

export function CompareToggle({ wine, variant = "icon", className }: Props) {
  const router = useRouter()
  const compareList = useCompareList()
  const addItem = useStore((state) => state.addItem)
  const removeItem = useStore((state) => state.removeItem)

  const inList = compareList.some((item) => item.id === wine.id)
  const isFull = !inList && compareList.length >= MAX_COMPARE

  const toggle = () => {
    if (inList) {
      removeItem(wine.id)
      return
    }
    if (isFull) {
      toast.error(`You can compare up to ${MAX_COMPARE} wines`, {
        description: "Remove one from your list to add another.",
      })
      return
    }
    addItem(wine)
    const ids = [...compareList.map((item) => item.id), wine.id]
    toast.success("Added to compare", {
      description:
        ids.length < 2
          ? "Add one more wine to compare them side by side."
          : `${ids.length} of ${MAX_COMPARE} wines selected.`,
      action:
        ids.length < 2
          ? undefined
          : { label: "Compare", onClick: () => router.push(compareHref(ids)) },
    })
  }

  const label = inList ? "Remove from compare" : "Add to compare"

  if (variant === "full") {
    return (
      <Button
        variant={inList ? "secondary" : "outline"}
        size="lg"
        aria-pressed={inList}
        onClick={toggle}
        className={className}
      >
        {inList ? (
          <CheckIcon data-icon="inline-start" />
        ) : (
          <ScaleIcon data-icon="inline-start" />
        )}
        {inList ? "In compare list" : "Compare"}
      </Button>
    )
  }

  return (
    <Button
      variant="secondary"
      size="icon"
      aria-label={label}
      title={label}
      aria-pressed={inList}
      onClick={toggle}
      className={cn(
        "rounded-full border-border shadow-sm",
        inList && "bg-primary text-primary-foreground hover:bg-primary/85",
        className
      )}
    >
      {inList ? <CheckIcon /> : <ScaleIcon />}
    </Button>
  )
}

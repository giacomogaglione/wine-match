"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { compareHref } from "@/lib/compare"
import { useStore } from "@/store/compare-store"
import { XIcon } from "lucide-react"

type Props = {
  wineId: number
  wineName: string
  /** Ids currently shown on the page, in order. */
  ids: number[]
}

/** Removes a wine from the comparison on screen and from the saved list. */
export default function RemoveButton({ wineId, wineName, ids }: Props) {
  const router = useRouter()
  const removeItem = useStore((state) => state.removeItem)

  return (
    <Button
      variant="secondary"
      size="icon"
      aria-label={`Remove ${wineName} from comparison`}
      className="absolute top-3 right-3 rounded-full shadow-sm"
      onClick={() => {
        removeItem(wineId)
        router.replace(compareHref(ids.filter((id) => id !== wineId)))
      }}
    >
      <XIcon />
    </Button>
  )
}

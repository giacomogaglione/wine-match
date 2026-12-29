"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { compareHref } from "@/lib/compare"
import { useStore } from "@/store/compare-store"
import { TrashIcon } from "@heroicons/react/24/outline"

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
      variant="ghost"
      size="icon"
      aria-label={`Remove ${wineName} from comparison`}
      className="absolute right-2 top-2 z-10"
      onClick={() => {
        removeItem(wineId)
        router.replace(compareHref(ids.filter((id) => id !== wineId)))
      }}
    >
      <TrashIcon
        className="h-5 w-5 text-slate-500 hover:text-red-500"
        aria-hidden="true"
      />
    </Button>
  )
}

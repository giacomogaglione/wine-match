"use client"

import { MAX_COMPARE } from "@/lib/compare"
import { useCompareList, useStore } from "@/store/compare-store"
import type { WineSummary } from "@/types/types"
import { StarIcon } from "@heroicons/react/24/outline"
import { StarIcon as StarIconSolid } from "@heroicons/react/24/solid"
import * as TogglePrimitive from "@radix-ui/react-toggle"

export default function CompareToggle({ wine }: { wine: WineSummary }) {
  const compareList = useCompareList()
  const addItem = useStore((state) => state.addItem)
  const removeItem = useStore((state) => state.removeItem)

  const inList = compareList.some((item) => item.id === wine.id)
  const isFull = !inList && compareList.length >= MAX_COMPARE

  return (
    <div className="w-full px-4 pb-4 pt-1 text-sm font-medium text-slate-800 dark:text-slate-300">
      <TogglePrimitive.Root
        pressed={inList}
        disabled={isFull}
        onPressedChange={(pressed) =>
          pressed ? addItem(wine) : removeItem(wine.id)
        }
        title={
          isFull ? `You can compare up to ${MAX_COMPARE} wines` : undefined
        }
        className="absolute bottom-3 right-6 flex cursor-pointer items-center rounded-md border border-transparent bg-slate-200 px-2 py-1 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-none dark:bg-slate-700/50"
      >
        {inList ? (
          <StarIconSolid
            className="h-4 w-4 font-medium text-indigo-500"
            aria-hidden="true"
          />
        ) : (
          <StarIcon
            className="h-4 w-4 text-slate-600 dark:text-slate-400"
            aria-hidden="true"
          />
        )}
        <span className="ml-1 text-xs text-slate-600 dark:text-slate-400">
          {inList ? "In comparison" : isFull ? "List full" : "Compare"}
        </span>
      </TogglePrimitive.Root>
    </div>
  )
}

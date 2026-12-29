"use client"

import Link from "next/link"
import BlurImage from "@/components/blur-image"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { compareHref } from "@/lib/compare"
import { useCompareList, useStore } from "@/store/compare-store"
import { StarIcon, TrashIcon } from "@heroicons/react/24/outline"

export function ComparisonIcon() {
  const compareList = useCompareList()
  const removeItem = useStore((state) => state.removeItem)
  const count = compareList.length

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Wines to compare: ${count}`}
        >
          <span
            aria-hidden="true"
            className="relative top-3 left-3 m-0 items-center justify-center rounded-full border bg-slate-600 px-1 font-mono text-xs font-normal text-white dark:bg-slate-600"
          >
            {count}
          </span>
          <StarIcon className="h-6 w-6" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="mt-2 mr-4 w-72">
        {count === 0 ? (
          <DropdownMenuItem disabled>No wines to compare yet</DropdownMenuItem>
        ) : (
          <>
            <DropdownMenuGroup>
              {compareList.map((wine) => (
                // Keep the menu open when removing a wine from it.
                <DropdownMenuItem
                  key={wine.id}
                  onSelect={(event) => event.preventDefault()}
                  className="gap-2"
                >
                  <BlurImage
                    imgSrc={wine.image}
                    imgAlt={wine.name}
                    height="4rem"
                  />
                  <span className="grow text-slate-600 dark:text-slate-400">
                    {wine.name}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${wine.name} from comparison`}
                    onClick={() => removeItem(wine.id)}
                  >
                    <TrashIcon
                      className="h-4 w-4 text-slate-500 hover:text-red-500"
                      aria-hidden="true"
                    />
                  </Button>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>

            <DropdownMenuSeparator />
            {count > 1 ? (
              <DropdownMenuItem asChild>
                <Link
                  href={compareHref(compareList.map((wine) => wine.id))}
                  className="my-1 w-full cursor-pointer justify-center rounded-md border-2 border-indigo-500 px-3 py-1 text-center text-sm font-semibold text-indigo-500 focus:outline-hidden"
                >
                  Compare Now
                </Link>
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem disabled>
                Add one more wine to compare
              </DropdownMenuItem>
            )}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

"use client"

import Image from "next/image"
import Link from "next/link"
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
import { bottleTile } from "@/components/wine/bottle-image"
import { compareHref, MAX_COMPARE } from "@/lib/compare"
import { cn } from "@/lib/utils"
import { useCompareList, useStore } from "@/store/compare-store"
import { ScaleIcon, XIcon } from "lucide-react"

/** Header button showing the saved compare list. */
export function CompareMenu() {
  const compareList = useCompareList()
  const removeItem = useStore((state) => state.removeItem)
  const count = compareList.length

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          className="relative"
          aria-label={`Compare list: ${count} ${count === 1 ? "wine" : "wines"}`}
        >
          <ScaleIcon />
          {count > 0 && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[0.625rem] font-semibold text-primary-foreground"
            >
              {count}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>
          Compare list ({count}/{MAX_COMPARE})
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {count === 0 ? (
          <p className="px-2 py-4 text-sm text-muted-foreground">
            Nothing here yet. Use the compare button on any wine to add it.
          </p>
        ) : (
          <>
            <DropdownMenuGroup>
              {compareList.map((wine) => (
                // Keep the menu open when removing a wine from it.
                <DropdownMenuItem
                  key={wine.id}
                  onSelect={(event) => event.preventDefault()}
                  className="gap-3"
                >
                  <span
                    className={cn(
                      "relative size-10 shrink-0 overflow-hidden rounded-md",
                      bottleTile(wine.image)
                    )}
                  >
                    {wine.image && (
                      <Image
                        src={wine.image}
                        alt=""
                        fill
                        sizes="40px"
                        className="object-contain p-1"
                      />
                    )}
                  </span>
                  <span className="grow text-sm leading-snug">{wine.name}</span>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${wine.name} from compare list`}
                    onClick={() => removeItem(wine.id)}
                  >
                    <XIcon />
                  </Button>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <div className="p-1">
              {count > 1 ? (
                <Button asChild className="w-full">
                  <Link href={compareHref(compareList.map((wine) => wine.id))}>
                    Compare {count} wines
                  </Link>
                </Button>
              ) : (
                <p className="px-1 py-1 text-sm text-muted-foreground">
                  Add one more wine to compare.
                </p>
              )}
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

import Link from "next/link"
import { FavouriteToggle } from "@/components/account/favourite-toggle"
import { cn } from "@/lib/utils"
import { wineTypeColor } from "@/lib/wine-facts"
import type { WineSummary } from "@/types/types"

import { BottleImage } from "./bottle-image"
import { CompareToggle } from "./compare-toggle"
import { CountryFlag } from "./country-flag"
import { RatingBadge } from "./rating"

type Props = {
  wine: WineSummary
  /** Load the image eagerly; set for the first cards on a page. */
  priority?: boolean
  className?: string
}

/**
 * A wine in a grid. Used for database rows and for search hits, which share
 * the same field names.
 */
export function WineCard({ wine, priority, className }: Props) {
  const href = `/wines/${wine.slug}`

  return (
    <article className={cn("group/card relative flex flex-col", className)}>
      <div className="relative">
        <Link href={href} prefetch={false} tabIndex={-1} aria-hidden="true">
          <BottleImage
            src={wine.image}
            priority={priority}
            className="aspect-[4/5]"
          />
        </Link>
        <RatingBadge wine={wine} className="absolute top-3 left-3" />
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <CompareToggle wine={wine} />
          <FavouriteToggle wine={wine} />
        </div>
      </div>

      <div className="flex flex-col gap-1 px-1 pt-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {wine.type && (
            <span className="flex items-center gap-1.5">
              <span
                className={cn("size-2 rounded-full", wineTypeColor(wine.type))}
                aria-hidden="true"
              />
              {wine.type}
            </span>
          )}
          {wine.year && <span>{wine.year}</span>}
        </div>
        <h3 className="font-display text-lg leading-snug font-medium">
          <Link
            href={href}
            prefetch={false}
            className="decoration-primary/40 underline-offset-4 hover:underline"
          >
            {wine.name}
          </Link>
        </h3>
        {wine.producer && (
          <Link
            href={`/producers/${wine.producer_slug}`}
            prefetch={false}
            className="w-fit text-sm text-muted-foreground hover:text-foreground"
          >
            {wine.producer}
          </Link>
        )}
        {(wine.region || wine.country) && (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CountryFlag src={wine.country_flag} />
            {wine.region && (
              <Link
                href={`/regions/${wine.region_slug}`}
                prefetch={false}
                className="hover:text-foreground"
              >
                {wine.region}
              </Link>
            )}
            {wine.region && wine.country && <span aria-hidden="true">·</span>}
            {wine.country && (
              <Link
                href={`/countries/${wine.country_slug}`}
                prefetch={false}
                className="hover:text-foreground"
              >
                {wine.country}
              </Link>
            )}
          </div>
        )}
      </div>
    </article>
  )
}

/** The grid every list of wine cards uses. */
export function WineGrid({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4",
        className
      )}
    >
      {children}
    </div>
  )
}

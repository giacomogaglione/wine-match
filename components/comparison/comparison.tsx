import Link from "next/link"
import { Button } from "@/components/ui/button"
import { BottleImage } from "@/components/wine/bottle-image"
import { CountryFlag } from "@/components/wine/country-flag"
import type { Wine } from "@/db/schema"
import { cn } from "@/lib/utils"
import { ArrowRightIcon } from "lucide-react"

import RemoveButton from "./remove-button"
import Sections from "./sections"

const COLUMN_WIDTH: Record<number, string> = {
  2: "lg:w-1/2",
  3: "lg:w-1/3",
  4: "lg:w-1/4",
}

/** Wines side by side, one column each. Scrolls sideways on narrow screens. */
export default function Comparison({ wines }: { wines: Wine[] }) {
  const ids = wines.map((wine) => wine.id)

  return (
    <div className="container-page">
      <div className="-mx-4 overflow-x-auto overscroll-x-none px-4 pb-4 lg:snap-x lg:snap-mandatory">
        <div className="flex gap-4">
          {wines.map((wine) => (
            <article
              key={wine.id}
              aria-label={wine.name}
              className={cn(
                "relative flex w-72 flex-none flex-col gap-5 rounded-2xl border bg-card p-4 lg:snap-start",
                COLUMN_WIDTH[wines.length]
              )}
            >
              <RemoveButton wineId={wine.id} wineName={wine.name} ids={ids} />
              <BottleImage
                src={wine.image}
                alt={wine.name}
                sizes="(max-width: 1024px) 288px, 25vw"
                className="aspect-square"
              />
              <header>
                <h2
                  title={wine.name}
                  className="line-clamp-2 min-h-14 font-display text-xl leading-7 font-medium"
                >
                  {wine.name}
                </h2>
                <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                  <CountryFlag src={wine.country_flag} />
                  <span className="truncate">
                    {[wine.producer, wine.region].filter(Boolean).join(" · ")}
                  </span>
                </div>
              </header>
              <div className="grow">
                <Sections wine={wine} />
              </div>
              <Button asChild variant="outline">
                <Link href={`/wines/${wine.slug}`}>
                  Full details
                  <ArrowRightIcon data-icon="inline-end" />
                </Link>
              </Button>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}

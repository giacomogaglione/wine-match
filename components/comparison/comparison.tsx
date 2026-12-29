import Link from "next/link"
import BaseWineCard from "@/components/cards/base-wine-card"
import type { Wine } from "@/db/schema"
import { cn } from "@/lib/utils"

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
    <div className="-mx-4 mt-3 overflow-x-auto overscroll-x-none px-4 pb-5 lg:snap-x lg:snap-mandatory">
      <div className="flex gap-3">
        {wines.map((wine) => (
          <article
            key={wine.id}
            aria-label={wine.name}
            className={cn(
              "relative flex w-64 flex-none flex-col lg:snap-start",
              COLUMN_WIDTH[wines.length]
            )}
          >
            <RemoveButton wineId={wine.id} wineName={wine.name} ids={ids} />
            <h2
              title={wine.name}
              className="mb-2 flex min-h-20 items-center rounded-xl bg-slate-100/60 p-3 pr-12 text-lg font-semibold text-slate-800 shadow-xl dark:bg-slate-800/60 dark:text-slate-300"
            >
              <span className="line-clamp-2">{wine.name}</span>
            </h2>
            <div className="mb-2">
              <BaseWineCard wine={wine} />
            </div>
            <div className="grow">
              <Sections wine={wine} />
            </div>
            <Link
              href={`/wines/${wine.slug}`}
              className="block rounded-xl bg-slate-100/60 p-3 text-center text-slate-800 shadow-xl hover:bg-slate-50 hover:font-semibold dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Details →
            </Link>
          </article>
        ))}
      </div>
    </div>
  )
}

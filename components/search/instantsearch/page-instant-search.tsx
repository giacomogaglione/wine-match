"use client"

import { InfiniteHits } from "@/components/search/instantsearch/infinite-hits"
import { SearchBox } from "@/components/search/search-box"
import { indexName, searchClient } from "@/lib/search-client"
import { cn } from "@/lib/utils"
import { Configure, InstantSearch, useMenu } from "react-instantsearch"

/** A row of pills to narrow by one attribute, e.g. the regions of a country. */
function FacetPills({ attribute }: { attribute: string }) {
  const { items, refine } = useMenu({
    attribute,
    limit: 12,
    sortBy: ["count:desc"],
  })

  if (items.length < 2) return null

  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item.value}>
          <button
            type="button"
            aria-pressed={item.isRefined}
            onClick={() => refine(item.value)}
            className={cn(
              "flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium transition-colors",
              item.isRefined
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-card hover:border-primary/40"
            )}
          >
            {item.label}
            <span
              className={cn(
                "text-xs font-normal tabular-nums",
                item.isRefined
                  ? "text-primary-foreground/80"
                  : "text-muted-foreground"
              )}
            >
              {item.count}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

type Props = {
  /** Algolia filter that scopes the page, e.g. `country:"Italy"`. */
  filters: string
  /** Attribute to offer as quick pills above the results. */
  pillsAttribute?: string
  placeholder: string
}

/** Search limited to one country or region. */
export default function PageInstantSearch({
  filters,
  pillsAttribute,
  placeholder,
}: Props) {
  return (
    <InstantSearch
      searchClient={searchClient}
      indexName={indexName}
      future={{ preserveSharedStateOnUnmount: true }}
    >
      <Configure filters={filters} />
      <div className="container-page flex flex-col gap-4">
        <SearchBox placeholder={placeholder} />
        {pillsAttribute && <FacetPills attribute={pillsAttribute} />}
        <InfiniteHits className="mt-4" />
      </div>
    </InstantSearch>
  )
}

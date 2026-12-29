"use client"

import { useState } from "react"
import {
  ActiveFilters,
  Filters,
  VirtualFilters,
} from "@/components/search/instantsearch/filters"
import { InfiniteHits } from "@/components/search/instantsearch/infinite-hits"
import getRouting from "@/components/search/routing"
import { SearchBox } from "@/components/search/search-box"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { indexName, searchClient } from "@/lib/search-client"
import { SlidersHorizontalIcon } from "lucide-react"
import { InstantSearch, useStats } from "react-instantsearch"

const number = new Intl.NumberFormat("en")

function ResultCount() {
  const { nbHits } = useStats()
  return (
    <p className="text-sm text-muted-foreground" aria-live="polite">
      {number.format(nbHits)} {nbHits === 1 ? "wine" : "wines"}
    </p>
  )
}

/** The full search page: search field, facet filters and results. */
export function ExploreSearch() {
  const [routing] = useState(() => getRouting(indexName))

  return (
    <InstantSearch
      searchClient={searchClient}
      indexName={indexName}
      routing={routing}
      future={{ preserveSharedStateOnUnmount: true }}
    >
      {/* Keeps the facets registered while the sidebar or sheet is hidden. */}
      <VirtualFilters />
      <div className="container-page grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100svh-7rem)] overflow-y-auto pr-2 pb-8">
            <Filters />
          </div>
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex gap-2">
            <div className="grow">
              <SearchBox placeholder="Search by wine, producer, grape or region" />
            </div>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="lg" className="h-11 lg:hidden">
                  <SlidersHorizontalIcon data-icon="inline-start" />
                  Filters
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="px-4 pb-8">
                  <Filters />
                </div>
              </SheetContent>
            </Sheet>
          </div>
          <ResultCount />
          <ActiveFilters />
          <InfiniteHits className="mt-2" />
        </div>
      </div>
    </InstantSearch>
  )
}

"use client"

import { useState } from "react"
import {
  ActiveFilters,
  Filters,
  PopularDenominations,
  VirtualFilters,
} from "@/components/search/instantsearch/filters"
import { InfiniteHits } from "@/components/search/instantsearch/infinite-hits"
import getRouting from "@/components/search/routing"
import { SearchBox } from "@/components/search/search-box"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { indexName, searchClient } from "@/lib/search-client"
import { sortIndex, SORTS } from "@/lib/search-sorts"
import { SlidersHorizontalIcon } from "lucide-react"
import { InstantSearch, useSortBy, useStats } from "react-instantsearch"

const number = new Intl.NumberFormat("en")

/** Closes the mobile filter sheet, saying how many wines are left. */
function ShowResults() {
  const { nbHits } = useStats()
  return (
    <SheetFooter className="sticky bottom-0 border-t bg-background">
      <SheetClose asChild>
        <Button size="lg">
          Show {number.format(nbHits)} {nbHits === 1 ? "wine" : "wines"}
        </Button>
      </SheetClose>
    </SheetFooter>
  )
}

const SORT_ITEMS = SORTS.map((sort) => ({
  label: sort.label,
  value: sortIndex(indexName, sort.key),
}))

/** The order of the results. */
function SortMenu() {
  const { currentRefinement, options, refine } = useSortBy({
    items: SORT_ITEMS,
  })

  return (
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      Sort by
      <select
        value={currentRefinement}
        onChange={(event) => refine(event.target.value)}
        className="h-9 rounded-md border bg-card px-2 text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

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
                <div className="grow px-4 pb-4">
                  <Filters />
                </div>
                <ShowResults />
              </SheetContent>
            </Sheet>
          </div>
          <PopularDenominations />
          <div className="flex items-center justify-between gap-4">
            <ResultCount />
            <SortMenu />
          </div>
          <ActiveFilters />
          <InfiniteHits className="mt-2" />
        </div>
      </div>
    </InstantSearch>
  )
}

"use client"

import { useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"
import {
  RefinementList,
  useClearRefinements,
  useCurrentRefinements,
  useInstantSearch,
  useRefinementList,
} from "react-instantsearch"

const FACETS = [
  { label: "Type", attribute: "type", search: undefined },
  { label: "Country", attribute: "country", search: "Search countries" },
  { label: "Region", attribute: "region", search: "Search regions" },
  { label: "Grape", attribute: "_tags", search: "Search grapes" },
  { label: "Producer", attribute: "producer", search: "Search producers" },
]

export function Filters() {
  const { uiState, setUiState } = useInstantSearch()
  const uiStateRef = useRef(uiState)

  // Keep up to date uiState in a reference
  useEffect(() => {
    uiStateRef.current = uiState
  }, [uiState])

  // Apply latest uiState to InstantSearch as the component is unmounted, so
  // refinements survive closing the mobile filters sheet.
  useEffect(() => {
    return () => {
      setTimeout(() => {
        try {
          setUiState(uiStateRef.current)
        } catch {
          // The whole search page was unmounted (navigation), so InstantSearch
          // is already stopped and there is no state left to restore.
        }
      })
    }
  }, [setUiState])

  return (
    <div className="flex flex-col gap-6">
      {FACETS.map((facet) => (
        <fieldset key={facet.attribute}>
          <legend className="mb-2 text-sm font-semibold">{facet.label}</legend>
          <RefinementList
            attribute={facet.attribute}
            limit={5}
            showMore={Boolean(facet.search)}
            showMoreLimit={15}
            sortBy={["isRefined", "count:desc"]}
            searchable={Boolean(facet.search)}
            searchablePlaceholder={facet.search}
            classNames={{
              searchBox: "mb-2",
              list: "flex flex-col gap-0.5",
              label:
                "flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-sm hover:bg-muted",
              checkbox: "accent-primary size-4 shrink-0",
              labelText: "grow truncate",
              count: "text-muted-foreground text-xs tabular-nums",
              selectedItem: "font-medium",
              showMore:
                "text-primary mt-1 px-1.5 text-sm hover:underline disabled:hidden",
              noResults: "text-muted-foreground px-1.5 text-sm",
            }}
            translations={{
              showMoreButtonText: ({ isShowingMore }) =>
                isShowingMore ? "Show fewer" : "Show more",
            }}
          />
        </fieldset>
      ))}
    </div>
  )
}

/** Registers the facets with InstantSearch while the real list is hidden. */
export function VirtualFilters() {
  useRefinementList({ attribute: "type" })
  useRefinementList({ attribute: "_tags" })
  useRefinementList({ attribute: "region" })
  useRefinementList({ attribute: "country" })
  useRefinementList({ attribute: "producer" })

  return null
}

/** Chips for the filters in use, each removable, plus "Clear all". */
export function ActiveFilters() {
  const { items } = useCurrentRefinements()
  const { refine: clearAll } = useClearRefinements()
  const refinements = items.flatMap((item) =>
    item.refinements.map((refinement) => ({ item, refinement }))
  )

  if (refinements.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-2">
      {refinements.map(({ item, refinement }) => (
        <Button
          key={`${item.attribute}:${refinement.label}`}
          variant="secondary"
          size="sm"
          className="rounded-full"
          onClick={() => item.refine(refinement)}
          aria-label={`Remove filter ${refinement.label}`}
        >
          {refinement.label}
          <XIcon data-icon="inline-end" />
        </Button>
      ))}
      <Button variant="ghost" size="sm" onClick={() => clearAll()}>
        Clear all
      </Button>
    </div>
  )
}

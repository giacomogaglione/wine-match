"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ChevronDownIcon, XIcon } from "lucide-react"
import {
  RefinementList,
  useClearRefinements,
  useCurrentRefinements,
  useInstantSearch,
  useNumericMenu,
  useRefinementList,
} from "react-instantsearch"

type Facet = {
  label: string
  attribute: string
  /** Placeholder of the search box; lists without one are short enough. */
  search?: string
  /** Open when the page loads. The others open on demand. */
  open?: boolean
  /** Newest first, for vintages. Default: most wines first. */
  newestFirst?: boolean
  /** Show every value at once: for the short, fixed lists of taste tags. */
  all?: boolean
}

const FACETS: Facet[] = [
  { label: "Type", attribute: "type", open: true },
  { label: "Country", attribute: "country", search: "Search countries" },
  { label: "Region", attribute: "region", search: "Search regions" },
  {
    label: "Denomination",
    attribute: "classification",
    search: "Search denominations",
  },
  { label: "Grape", attribute: "_tags", search: "Search grapes" },
  // The taste tags of lib/wine-tags.ts.
  { label: "Body", attribute: "body", all: true },
  { label: "Sweetness", attribute: "sweetness", all: true },
  { label: "Aromas", attribute: "aromas", all: true },
  { label: "Goes with", attribute: "food_groups", all: true },
  { label: "Vintage", attribute: "year", newestFirst: true },
  { label: "Producer", attribute: "producer", search: "Search producers" },
]

/** The critic rating filter: the average score shown on each card. */
const RATING = "rating"
const RATING_ITEMS = [
  { label: "Any" },
  { label: "85+", start: 85 },
  { label: "90+", start: 90 },
  { label: "95+", start: 95 },
]

/** How many filters are set per attribute, for the group headings. */
function useActiveCounts() {
  const { items } = useCurrentRefinements()
  return new Map(items.map((item) => [item.attribute, item.refinements.length]))
}

/** A filter group that folds away. Its content stays mounted when closed. */
function Group({
  label,
  active = 0,
  open,
  children,
}: {
  label: string
  active?: number
  open?: boolean
  children: ReactNode
}) {
  return (
    // A group with a filter set starts open, so the choice is never hidden.
    <details open={open || active > 0} className="group/filter border-b py-1">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md py-2 text-sm font-semibold select-none [&::-webkit-details-marker]:hidden">
        <span className="grow">{label}</span>
        {active > 0 && (
          <span className="rounded-full bg-primary px-1.5 text-xs font-medium text-primary-foreground tabular-nums">
            {active}
          </span>
        )}
        <ChevronDownIcon
          className="size-4 text-muted-foreground transition-transform group-open/filter:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="pt-1 pb-3">{children}</div>
    </details>
  )
}

function RatingFilter() {
  const { items, refine } = useNumericMenu({
    attribute: RATING,
    items: RATING_ITEMS,
  })

  return (
    <div className="flex flex-wrap gap-1.5" role="radiogroup">
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          role="radio"
          aria-checked={item.isRefined}
          onClick={() => refine(item.value)}
          className={cn(
            "rounded-full border px-3 py-1 text-sm transition-colors",
            item.isRefined
              ? "border-primary bg-primary text-primary-foreground"
              : "bg-card hover:border-primary/40"
          )}
        >
          {item.label !== "Any" && (
            <span
              className={cn("mr-1", !item.isRefined && "text-gold")}
              aria-hidden="true"
            >
              ★
            </span>
          )}
          {item.label}
        </button>
      ))}
    </div>
  )
}

export function Filters() {
  const { uiState, setUiState } = useInstantSearch()
  const uiStateRef = useRef(uiState)
  const active = useActiveCounts()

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

  const list = (facet: Facet) => (
    <Group
      key={facet.attribute}
      label={facet.label}
      active={active.get(facet.attribute)}
      open={facet.open}
    >
      <RefinementList
        attribute={facet.attribute}
        limit={facet.all ? 10 : 6}
        showMore={!facet.open && !facet.all}
        showMoreLimit={facet.newestFirst ? 40 : 15}
        sortBy={
          facet.newestFirst
            ? ["isRefined", "name:desc"]
            : ["isRefined", "count:desc"]
        }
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
    </Group>
  )

  const [type, ...others] = FACETS

  return (
    <div className="flex flex-col">
      {list(type)}
      <Group label="Critic rating" active={active.get(RATING)} open>
        <RatingFilter />
      </Group>
      {others.map(list)}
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
  useRefinementList({ attribute: "classification" })
  useRefinementList({ attribute: "year" })
  useRefinementList({ attribute: "body" })
  useRefinementList({ attribute: "sweetness" })
  useRefinementList({ attribute: "aromas" })
  useRefinementList({ attribute: "food_groups" })
  useNumericMenu({ attribute: RATING, items: RATING_ITEMS })

  return null
}

/**
 * One-tap shortcuts above the results: the denominations with most wines in
 * the current results. Each one switches its filter on or off.
 */
export function PopularDenominations() {
  const { items, refine } = useRefinementList({
    attribute: "classification",
    limit: 8,
    sortBy: ["count:desc"],
  })

  if (items.length < 2) return null

  return (
    <div
      className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
      aria-label="Popular denominations"
    >
      {items.map((item) => (
        <Button
          key={item.value}
          variant={item.isRefined ? "default" : "outline"}
          size="sm"
          className="shrink-0 rounded-full"
          aria-pressed={item.isRefined}
          onClick={() => refine(item.value)}
        >
          {item.label}
        </Button>
      ))}
    </div>
  )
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
      {refinements.map(({ item, refinement }) => {
        // A bare "≥ 90" says little on its own.
        const label =
          item.attribute === RATING
            ? `Rating ${refinement.label}`
            : refinement.label
        return (
          <Button
            key={`${item.attribute}:${refinement.label}`}
            variant="secondary"
            size="sm"
            className="rounded-full"
            onClick={() => item.refine(refinement)}
            aria-label={`Remove filter ${label}`}
          >
            {label}
            <XIcon data-icon="inline-end" />
          </Button>
        )
      })}
      <Button variant="ghost" size="sm" onClick={() => clearAll()}>
        Clear all
      </Button>
    </div>
  )
}

"use client"

import { useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { WineCard, WineGrid } from "@/components/wine/wine-card"
import { cn } from "@/lib/utils"
import { SearchXIcon } from "lucide-react"
import { useInfiniteHits, useInstantSearch } from "react-instantsearch"

/** Search results as wine cards; loads the next page as you reach the end. */
export function InfiniteHits({ className }: { className?: string }) {
  const { items, isLastPage, showMore } = useInfiniteHits()
  const { status, results } = useInstantSearch()
  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !isLastPage) {
          showMore()
        }
      },
      { rootMargin: "600px" }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [isLastPage, showMore])

  // Before the first response arrives.
  if (
    items.length === 0 &&
    (status === "loading" || !results?.processingTimeMS)
  ) {
    return (
      <WineGrid className={className}>
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="flex flex-col gap-3">
            <Skeleton className="aspect-[4/5] rounded-xl" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </WineGrid>
    )
  }

  if (items.length === 0) {
    return (
      <Empty className="py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <SearchXIcon />
          </EmptyMedia>
          <EmptyTitle>No wines match</EmptyTitle>
          <EmptyDescription>
            Try a different search, or remove some filters.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    )
  }

  return (
    <div className={cn("flex flex-col items-center gap-8", className)}>
      <WineGrid className="w-full">
        {items.map((hit, index) => (
          <WineCard key={hit.objectID} wine={hit as any} priority={index < 4} />
        ))}
      </WineGrid>
      <div ref={sentinelRef} aria-hidden="true" />
      {!isLastPage && (
        <Button variant="outline" size="lg" onClick={showMore}>
          Show more wines
        </Button>
      )}
    </div>
  )
}

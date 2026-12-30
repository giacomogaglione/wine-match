"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { bottleTile } from "@/components/wine/bottle-image"
import { indexName, searchClient } from "@/lib/search-client"
import { cn } from "@/lib/utils"
import { ArrowRightIcon, SearchIcon } from "lucide-react"

type Result = {
  objectID: string
  slug: string
  name: string
  producer?: string
  region?: string
  country?: string
  image?: string
}

/** Site-wide search palette. Opens from the header or with Cmd/Ctrl + K. */
export function SearchCommand() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<Result[]>([])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  useEffect(() => {
    const text = query.trim()
    let cancelled = false
    // A short delay keeps fast typing from firing a request per keystroke.
    const timer = setTimeout(async () => {
      if (!text) {
        if (!cancelled) setResults([])
        return
      }
      try {
        const { results } = await searchClient.search<Result>([
          {
            indexName,
            query: text,
            params: {
              hitsPerPage: 6,
              attributesToRetrieve: [
                "slug",
                "name",
                "producer",
                "region",
                "country",
                "image",
              ],
              attributesToHighlight: [],
            },
          },
        ])
        const first = results[0]
        if (!cancelled && "hits" in first) setResults(first.hits)
      } catch {
        if (!cancelled) setResults([])
      }
    }, 150)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [query])

  const go = (href: string) => {
    setOpen(false)
    setQuery("")
    router.push(href)
  }

  const text = query.trim()

  return (
    <>
      <Button
        variant="outline"
        size="lg"
        onClick={() => setOpen(true)}
        className="hidden w-56 justify-start text-muted-foreground sm:flex lg:w-72"
      >
        <SearchIcon data-icon="inline-start" />
        Search wines…
        <kbd className="ml-auto rounded bg-muted px-1.5 font-sans text-xs">
          ⌘K
        </kbd>
      </Button>
      <Button
        variant="ghost"
        size="icon-lg"
        onClick={() => setOpen(true)}
        className="sm:hidden"
        aria-label="Search wines"
      >
        <SearchIcon />
      </Button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Search wines"
        description="Search by wine, producer, grape or region"
        className="sm:max-w-xl"
      >
        {/* Results come from Algolia already ranked; don't filter them again. */}
        <Command shouldFilter={false}>
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder="Search by wine, producer, grape or region…"
          />
          <CommandList>
            {text && results.length === 0 && (
              <CommandEmpty>No wines found for “{text}”.</CommandEmpty>
            )}
            {results.length > 0 && (
              <CommandGroup heading="Wines">
                {results.map((wine) => (
                  <CommandItem
                    key={wine.objectID}
                    value={wine.objectID}
                    onSelect={() => go(`/wines/${wine.slug}`)}
                  >
                    <div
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
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-medium">{wine.name}</div>
                      <div className="truncate text-xs text-muted-foreground">
                        {[wine.producer, wine.region, wine.country]
                          .filter(Boolean)
                          .join(" · ")}
                      </div>
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {text && (
              <CommandGroup>
                <CommandItem
                  value="all-results"
                  onSelect={() =>
                    go(`/explore?query=${encodeURIComponent(text)}`)
                  }
                >
                  <ArrowRightIcon />
                  See all results for “{text}”
                </CommandItem>
              </CommandGroup>
            )}
            {!text && (
              <CommandGroup heading="Browse">
                <CommandItem value="explore" onSelect={() => go("/explore")}>
                  <ArrowRightIcon />
                  All wines
                </CommandItem>
                <CommandItem
                  value="red"
                  onSelect={() => go("/explore?types=Red")}
                >
                  <ArrowRightIcon />
                  Red wines
                </CommandItem>
                <CommandItem
                  value="white"
                  onSelect={() => go("/explore?types=White")}
                >
                  <ArrowRightIcon />
                  White wines
                </CommandItem>
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}

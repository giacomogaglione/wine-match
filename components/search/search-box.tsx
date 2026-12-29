"use client"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { SearchIcon, XIcon } from "lucide-react"
import { useSearchBox } from "react-instantsearch"

/** Search field wired to the surrounding <InstantSearch>. */
export function SearchBox({ placeholder }: { placeholder: string }) {
  const { query, refine, clear } = useSearchBox()

  return (
    <InputGroup className="h-11 bg-card">
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        value={query}
        onChange={(event) => refine(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
        className="text-base [&::-webkit-search-cancel-button]:hidden"
      />
      {query && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label="Clear search"
            onClick={clear}
          >
            <XIcon />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}

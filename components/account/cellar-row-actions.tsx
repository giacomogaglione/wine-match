"use client"

import { Button } from "@/components/ui/button"
import type { CellarItem } from "@/lib/cellar"
import { PencilIcon } from "lucide-react"

import { CellarDialogButton } from "./cellar-dialog"

type Props = {
  wine: { id: number; name?: string | null; year?: string | null }
  entry: CellarItem
}

/** The edit button of a row in the cellar list. */
export function CellarRowActions({ wine, entry }: Props) {
  return (
    <CellarDialogButton wine={wine} entry={entry}>
      {(open) => (
        <Button variant="outline" size="sm" onClick={open}>
          <PencilIcon data-icon="inline-start" />
          Edit
        </Button>
      )}
    </CellarDialogButton>
  )
}

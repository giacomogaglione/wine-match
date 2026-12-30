"use client"

import { useState } from "react"
import { cn } from "@/lib/utils"

/** Above this many characters the text is cut to a few lines with a toggle. */
const LONG = 520

/**
 * A paragraph that shows its first lines and opens on request. The whole text
 * is always in the page, so search engines and screen readers get all of it.
 */
export function ExpandableText({
  text,
  className,
}: {
  text: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const long = text.length > LONG

  return (
    <div>
      <p className={cn(className, long && !open && "line-clamp-4")}>{text}</p>
      {long && (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="mt-2 text-sm font-medium text-primary hover:underline"
        >
          {open ? "Show less" : "Read more"}
        </button>
      )}
    </div>
  )
}

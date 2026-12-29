import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

type Props = {
  title: string
  description?: string
  /** Optional "see all" link on the right. */
  href?: string
  linkLabel?: string
}

export function SectionHeading({ title, description, href, linkLabel }: Props) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-2xl font-semibold sm:text-3xl">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            {description}
          </p>
        )}
      </div>
      {href && (
        <Link
          href={href}
          className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          {linkLabel ?? "See all"}
          <ArrowRightIcon className="size-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  )
}

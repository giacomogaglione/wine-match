import { cn } from "@/lib/utils"
import {
  RATING_LABELS,
  recentVintages,
  type VintageChart,
  type VintageRating,
} from "@/lib/vintage-charts"

const STEPS = [1, 2, 3, 4, 5] as const

/** Five dots, as many filled as the rating. */
export function VintageDots({
  rating,
  labelClassName,
  className,
}: {
  rating: VintageRating | null
  /** Shows "Very good" and the like next to the dots, with these classes. */
  labelClassName?: string
  className?: string
}) {
  if (rating === null) {
    return (
      <span className={cn("text-sm text-muted-foreground", className)}>
        Too early
      </span>
    )
  }

  return (
    <span className={cn("flex items-center gap-2", className)}>
      <span
        role="img"
        aria-label={`${rating} out of 5`}
        className="flex shrink-0 gap-1"
      >
        {STEPS.map((step) => (
          <span
            key={step}
            className={cn(
              "size-2.5 rounded-full",
              step <= rating ? "bg-primary" : "bg-border"
            )}
          />
        ))}
      </span>
      {labelClassName !== undefined && (
        <span className={cn("text-sm text-muted-foreground", labelClassName)}>
          {RATING_LABELS[rating]}
        </span>
      )}
    </span>
  )
}

/** Stronger colour for a better year. */
const TONES: Record<VintageRating, string> = {
  5: "bg-primary text-primary-foreground",
  4: "bg-primary/70 text-primary-foreground",
  3: "bg-primary/30",
  2: "bg-primary/15",
  1: "bg-muted",
}

/** The newest years of a chart at a glance: each year over its rating. */
export function VintageStrip({
  chart,
  className,
}: {
  chart: VintageChart
  className?: string
}) {
  return (
    <ul className={cn("flex gap-1.5", className)}>
      {recentVintages(chart).map(({ year, rating }) => (
        <li key={year} className="flex flex-col items-center gap-1">
          <span className="text-xs text-muted-foreground tabular-nums">
            {year}
          </span>
          <span
            className={cn(
              "flex size-8 items-center justify-center rounded-md text-sm font-semibold tabular-nums",
              rating === null
                ? "border border-dashed text-muted-foreground"
                : TONES[rating]
            )}
          >
            {rating ?? <span aria-hidden="true">–</span>}
            <span className="sr-only">
              {rating === null
                ? "too early to rate"
                : `out of 5: ${RATING_LABELS[rating]}`}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

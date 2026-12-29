import { cn } from "@/lib/utils"
import { wineRating } from "@/lib/wine-facts"

type Props = {
  wine: Parameters<typeof wineRating>[0]
  className?: string
}

/** The headline critic rating of a wine, out of 100. Nothing when unrated. */
export function RatingBadge({ wine, className }: Props) {
  const rating = wineRating(wine)
  if (!rating) return null

  return (
    <span
      title={`Average of ${rating.critics} critic ${rating.critics === 1 ? "score" : "scores"}`}
      className={cn(
        "inline-flex items-baseline gap-1 rounded-full bg-background/90 px-2 py-0.5 text-sm font-semibold text-foreground shadow-sm backdrop-blur",
        className
      )}
    >
      <span className="text-gold" aria-hidden="true">
        ★
      </span>
      {rating.score}
      <span className="sr-only">out of 100</span>
    </span>
  )
}

import { Progress } from "@/components/ui/progress"
import { wineAwards, wineRating } from "@/lib/wine-facts"

type Props = { wine: Parameters<typeof wineAwards>[0] }

/** Critic scores as labelled bars, with the average on top. */
export function Awards({ wine }: Props) {
  const awards = wineAwards(wine)
  const rating = wineRating(wine)

  if (!rating) {
    return (
      <p className="text-sm text-muted-foreground">
        No critic scores recorded for this wine.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-baseline gap-2">
        <span className="font-display text-5xl font-semibold">
          {rating.score}
        </span>
        <span className="text-sm text-muted-foreground">
          / 100 · average of {rating.critics}{" "}
          {rating.critics === 1 ? "critic" : "critics"}
        </span>
      </div>
      <ul className="flex flex-col gap-3">
        {awards.map((award) => (
          <li key={award.label} className="flex flex-col gap-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{award.name}</span>
              <span className="font-medium tabular-nums">
                {award.score}
                <span className="text-muted-foreground"> / {award.max}</span>
              </span>
            </div>
            <Progress
              value={(award.score / award.max) * 100}
              aria-label={`${award.name}: ${award.score} out of ${award.max}`}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

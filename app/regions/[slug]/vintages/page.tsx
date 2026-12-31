import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/page-header"
import { getRegionBySlug, getRegionVintageCounts } from "@/lib/queries"
import { cn } from "@/lib/utils"
import {
  countWines,
  DRINK_AS_OF,
  DRINK_LABELS,
  getVintageCharts,
  RATING_LABELS,
  VINTAGE_CHARTS,
  vintageWinesHref,
  type VintageRating,
} from "@/lib/vintage-charts"
import { ArrowLeftIcon } from "lucide-react"

type Props = { params: Promise<{ slug: string }> }

export const dynamic = "force-static"
export const dynamicParams = false

const RATINGS = [5, 4, 3, 2, 1] as const

export function generateStaticParams() {
  return Object.keys(VINTAGE_CHARTS).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const charts = getVintageCharts(slug)
  const region = charts.length ? await getRegionBySlug(slug) : null

  if (!region) return {}

  const years = charts.flatMap((chart) => chart.vintages.map((v) => v.year))

  return {
    title: `${region.name} vintage chart`,
    description: `How each vintage turned out in ${region.name}, from ${Math.min(...years)} to ${Math.max(...years)}: ${charts.map((chart) => chart.title).join(", ")}.`,
  }
}

/** Five dots, as many filled as the rating. */
function RatingDots({ rating }: { rating: VintageRating | null }) {
  if (rating === null) {
    return <span className="text-sm text-muted-foreground">Too early</span>
  }

  return (
    <span className="flex items-center gap-2">
      <span
        role="img"
        aria-label={`${rating} out of 5`}
        className="flex shrink-0 gap-1"
      >
        {RATINGS.toReversed().map((step) => (
          <span
            key={step}
            className={cn(
              "size-2.5 rounded-full",
              step <= rating ? "bg-primary" : "bg-border"
            )}
          />
        ))}
      </span>
      <span className="hidden text-sm text-muted-foreground lg:inline">
        {RATING_LABELS[rating]}
      </span>
    </span>
  )
}

export default async function RegionVintagesPage({ params }: Props) {
  const { slug } = await params
  const charts = getVintageCharts(slug)
  const region = charts.length ? await getRegionBySlug(slug) : null

  if (!region) notFound()

  const counts = await getRegionVintageCounts(slug)

  return (
    <>
      <PageHeader
        eyebrow="Vintage chart"
        title={region.name}
        description={`How each year turned out in ${region.name}, and which of its wines we list from that vintage.`}
      >
        <Link
          href={`/regions/${region.slug}`}
          className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          All wines from {region.name}
        </Link>
      </PageHeader>

      <div className="container-page flex flex-col gap-12">
        {charts.length > 1 && (
          <nav aria-label="Charts on this page">
            <ul className="flex flex-wrap gap-2">
              {charts.map((chart) => (
                <li key={chart.id}>
                  <a
                    href={`#${chart.id}`}
                    className="flex rounded-full border bg-card px-3 py-1 text-sm font-medium transition-colors hover:border-primary/40"
                  >
                    {chart.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {charts.map((chart) => (
          <section
            key={chart.id}
            id={chart.id}
            aria-labelledby={`${chart.id}-title`}
            className="scroll-mt-24"
          >
            <h2
              id={`${chart.id}-title`}
              className="font-display text-2xl font-semibold sm:text-3xl"
            >
              {chart.title}
            </h2>
            <p className="mt-1 max-w-2xl text-muted-foreground">
              {chart.description}
            </p>
            {chart.source && (
              <p className="mt-1 text-sm text-muted-foreground">
                Ratings follow the vintage assessments of the{" "}
                <a
                  href={chart.source.url}
                  rel="noopener"
                  className="text-primary hover:underline"
                >
                  {chart.source.name}
                </a>
                .
              </p>
            )}

            <table className="mt-5 w-full border-t text-left">
              <thead className="sr-only">
                <tr>
                  <th scope="col">Vintage</th>
                  <th scope="col">Rating</th>
                  <th scope="col">The year</th>
                  <th scope="col">Drink or hold</th>
                  <th scope="col">Wines</th>
                </tr>
              </thead>
              <tbody>
                {chart.vintages.map((vintage) => {
                  const wines = countWines(counts, chart, vintage.year)

                  return (
                    <tr key={vintage.year} className="border-b align-baseline">
                      <th
                        scope="row"
                        className="py-3 pr-4 font-display text-xl font-semibold tabular-nums"
                      >
                        {vintage.year}
                      </th>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <RatingDots rating={vintage.rating} />
                      </td>
                      <td className="w-full py-3 pr-4 text-sm sm:text-base">
                        {vintage.note}
                        {vintage.drink && (
                          <span className="mt-1 block text-xs font-medium tracking-wide text-muted-foreground uppercase sm:hidden">
                            {DRINK_LABELS[vintage.drink]}
                          </span>
                        )}
                      </td>
                      <td className="hidden py-3 pr-4 text-sm font-medium whitespace-nowrap sm:table-cell">
                        {vintage.drink && DRINK_LABELS[vintage.drink]}
                      </td>
                      <td className="py-3 text-right text-sm whitespace-nowrap">
                        {wines > 0 && (
                          <Link
                            href={vintageWinesHref(
                              region.name,
                              chart,
                              vintage.year
                            )}
                            className="font-medium text-primary hover:underline"
                          >
                            {wines} {wines === 1 ? "wine" : "wines"}
                          </Link>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </section>
        ))}

        <footer className="max-w-2xl text-sm text-muted-foreground">
          <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1">
            {RATINGS.map((rating) => (
              <li key={rating} className="flex items-center gap-2">
                <span className="font-medium text-foreground tabular-nums">
                  {rating}
                </span>
                {RATING_LABELS[rating]}
              </li>
            ))}
          </ul>
          <p>
            The ratings are Wine Match&apos;s own summary of the growing season.
            They describe the year in general, not any single bottle: good
            producers make good wine in difficult years too. The advice to drink
            or hold is for well-stored bottles, as of {DRINK_AS_OF}.
          </p>
        </footer>
      </div>
    </>
  )
}

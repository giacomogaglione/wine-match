import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/page-header"
import PageInstantSearch from "@/components/search/instantsearch/page-instant-search"
import { VintageStrip } from "@/components/wine/vintage-rating"
import { getRegionBySlug, getRegions } from "@/lib/queries"
import { getVintageCharts } from "@/lib/vintage-charts"
import { ArrowRightIcon } from "lucide-react"

type Props = { params: Promise<{ slug: string }> }

export const dynamic = "force-static"
export const dynamicParams = false

const number = new Intl.NumberFormat("en")

export async function generateStaticParams() {
  const regions = await getRegions()
  return regions.map((region) => ({ slug: region.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const region = await getRegionBySlug(slug)

  if (!region) return {}

  return {
    title: `Wines from ${region.name}`,
    description: `Browse ${number.format(region.count_wines)} wines from ${region.name}${region.country ? `, ${region.country}` : ""}, with critic scores.`,
  }
}

export default async function RegionPage({ params }: Props) {
  const { slug } = await params
  const region = await getRegionBySlug(slug)

  if (!region) notFound()

  const charts = getVintageCharts(region.slug)

  return (
    <>
      <PageHeader
        eyebrow="Region"
        title={region.name}
        description={
          <>
            {number.format(region.count_wines)} wines
            {region.country && (
              <>
                {" "}
                from{" "}
                <Link
                  href={`/countries/${region.country_slug}`}
                  className="text-primary hover:underline"
                >
                  {region.country}
                </Link>
              </>
            )}
            .
          </>
        }
      >
        {charts.length > 0 && (
          <Link
            href={`/regions/${region.slug}/vintages`}
            className="group mt-6 flex w-fit max-w-full flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border bg-card px-5 py-4 transition-colors hover:border-primary/40"
          >
            <span>
              <span className="flex items-center gap-1 font-medium text-primary group-hover:underline">
                Consult the vintage chart for this region
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                {charts.map((chart) => chart.title).join(" · ")}
              </span>
            </span>
            <VintageStrip chart={charts[0]} />
          </Link>
        )}
      </PageHeader>
      <PageInstantSearch
        filters={`region:"${region.name}"`}
        pillsAttribute="type"
        placeholder={`Search wines from ${region.name}`}
      />
    </>
  )
}

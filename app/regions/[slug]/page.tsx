import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/page-header"
import PageInstantSearch from "@/components/search/instantsearch/page-instant-search"
import { getRegionBySlug, getRegions } from "@/lib/queries"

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
      />
      <PageInstantSearch
        filters={`region:"${region.name}"`}
        pillsAttribute="type"
        placeholder={`Search wines from ${region.name}`}
      />
    </>
  )
}

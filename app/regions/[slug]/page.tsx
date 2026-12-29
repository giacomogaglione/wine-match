import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { RegionSearch } from "@/components/search/region-search"
import { getRegionBySlug, getRegions } from "@/lib/queries"

type Props = { params: Promise<{ slug: string }> }

export const dynamic = "force-static"
export const dynamicParams = false

export async function generateStaticParams() {
  const regions = await getRegions()
  return regions.map((region) => ({ slug: region.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const region = await getRegionBySlug(slug)

  return region ? { title: region.name } : {}
}

export default async function RegionPage({ params }: Props) {
  const { slug } = await params
  const region = await getRegionBySlug(slug)

  if (!region) notFound()

  return <RegionSearch region={{ name: region.name }} />
}

import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PageHeader } from "@/components/page-header"
import PageInstantSearch from "@/components/search/instantsearch/page-instant-search"
import { getCountries, getCountryBySlug } from "@/lib/queries"

type Props = { params: Promise<{ slug: string }> }

export const dynamic = "force-static"
export const dynamicParams = false

const number = new Intl.NumberFormat("en")

export async function generateStaticParams() {
  const countries = await getCountries()
  return countries.map((country) => ({ slug: country.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const country = await getCountryBySlug(slug)

  if (!country) return {}

  return {
    title: `Wines from ${country.name}`,
    description: `Browse ${number.format(country.count_wines)} wines from ${country.name} across ${country.count_regions} ${country.count_regions === 1 ? "region" : "regions"}, with critic scores.`,
  }
}

export default async function CountryPage({ params }: Props) {
  const { slug } = await params
  const country = await getCountryBySlug(slug)

  if (!country) notFound()

  return (
    <>
      <PageHeader
        eyebrow="Country"
        title={country.name}
        description={`${number.format(country.count_wines)} wines from ${country.count_regions} ${country.count_regions === 1 ? "region" : "regions"}.`}
      />
      <PageInstantSearch
        filters={`country:"${country.name}"`}
        pillsAttribute="region"
        placeholder={`Search wines from ${country.name}`}
      />
    </>
  )
}

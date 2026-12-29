import type { Metadata } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import PageInstantSearch from "@/components/search/instantsearch/page-instant-search"
import { getCountries, getCountryBySlug } from "@/lib/queries"
import { FlagIcon } from "@heroicons/react/24/outline"

type Props = { params: Promise<{ slug: string }> }

export const dynamic = "force-static"
export const dynamicParams = false

export async function generateStaticParams() {
  const countries = await getCountries()
  return countries.map((country) => ({ slug: country.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const country = await getCountryBySlug(slug)

  if (!country) return {}

  return {
    title: country.name,
    openGraph: country.flag ? { images: [country.flag] } : undefined,
  }
}

export default async function CountryPage({ params }: Props) {
  const { slug } = await params
  const country = await getCountryBySlug(slug)

  if (!country) notFound()

  return (
    <>
      <div className="my-3 flex items-center py-2">
        {country.flag && (
          <Image
            width={120}
            height={72}
            src={country.flag}
            alt={country.name}
            className="mx-3 rounded-md opacity-70"
          />
        )}
        <div className="w-full text-2xl font-bold text-slate-800 dark:text-slate-300">
          {country.name}
          <div className="text-medium my-1 flex items-center font-medium text-slate-600 dark:text-slate-400">
            <FlagIcon className="mr-1 h-5 w-5" />
            {country.count_regions} regions and {country.count_wines} wines
          </div>
        </div>
      </div>
      <PageInstantSearch
        attribute="region"
        filters={`country: "${country.name}"`}
      />
    </>
  )
}

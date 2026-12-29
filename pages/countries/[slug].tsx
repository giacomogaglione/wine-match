import Image from "next/image"
import PageInstantSearch from "@/components/search/instantsearch/page-instant-search"
import Seo from "@/components/seo"
import { getCountries, getCountryBySlug } from "@/lib/queries"
import { FlagIcon } from "@heroicons/react/24/outline"

export default function Countries({ country }) {
  return (
    <>
      <Seo title={`${country.name} - Wine Match`} image={country.flag} />
      <div className="my-3 flex items-center py-2">
        <Image
          width={120}
          height={72}
          src={country.flag}
          alt={country.name}
          className="mx-3 rounded-md opacity-70"
        />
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

export const getStaticPaths = async () => {
  const countries = await getCountries()

  return {
    paths: countries.map((country) => ({ params: { slug: country.slug } })),
    fallback: false,
  }
}

export async function getStaticProps({ params }) {
  const country = await getCountryBySlug(params.slug)

  if (!country) return { notFound: true }

  return {
    props: { country },
  }
}

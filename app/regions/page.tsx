import type { Metadata } from "next"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { CountryFlag } from "@/components/wine/country-flag"
import { getRegions } from "@/lib/queries"

export const metadata: Metadata = {
  title: "Wine regions",
  description:
    "Browse wines by region: Piedmont, Tuscany, Bordeaux, Burgundy and more than 100 others.",
}
export const dynamic = "force-static"

const number = new Intl.NumberFormat("en")

export default async function RegionsPage() {
  const regions = await getRegions()

  // Group by country, keeping countries in order of their biggest region.
  const byCountry = new Map<string, typeof regions>()
  for (const region of regions) {
    const key = region.country ?? "Other"
    byCountry.set(key, [...(byCountry.get(key) ?? []), region])
  }

  return (
    <>
      <PageHeader
        eyebrow="Browse"
        title="Regions"
        description={`${regions.length} wine regions, grouped by country.`}
      />
      <div className="container-page flex flex-col gap-10">
        {[...byCountry].map(([country, list]) => (
          <section key={country}>
            <h2 className="mb-3 flex items-center gap-2 font-display text-2xl font-medium">
              <CountryFlag src={list[0].country_flag} className="size-5" />
              {country}
            </h2>
            <ul className="flex flex-wrap gap-2">
              {list.map((region) => (
                <li key={region.id}>
                  <Link
                    href={`/regions/${region.slug}`}
                    className="flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-medium transition-colors hover:border-primary/40"
                  >
                    {region.name}
                    <span className="font-normal text-muted-foreground">
                      {number.format(region.count_wines)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}

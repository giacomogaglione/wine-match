import type { Metadata } from "next"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { CountryFlag } from "@/components/wine/country-flag"
import { VintageStrip } from "@/components/wine/vintage-rating"
import { getRegions } from "@/lib/queries"
import { getVintageCharts, hasVintageChart } from "@/lib/vintage-charts"

export const metadata: Metadata = {
  title: "Vintage charts",
  description:
    "How each year turned out in the main wine regions of Italy and France: ratings, notes on the growing season and advice on when to drink.",
}
export const dynamic = "force-static"

export default async function VintagesPage() {
  const regions = (await getRegions()).filter((region) =>
    hasVintageChart(region.slug)
  )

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
        title="Vintage charts"
        description="How each year turned out, region by region: a rating, a note on the growing season and advice on when to drink."
      />
      <div className="container-page flex flex-col gap-10">
        {[...byCountry].map(([country, list]) => (
          <section key={country}>
            <h2 className="mb-4 flex items-center gap-2 font-display text-2xl font-medium">
              <CountryFlag src={list[0].country_flag} className="size-5" />
              {country}
            </h2>
            <ul className="grid gap-4 lg:grid-cols-2">
              {list.map((region) => (
                <li key={region.id} className="rounded-2xl border bg-card p-5">
                  <h3 className="font-display text-xl font-semibold">
                    <Link
                      href={`/regions/${region.slug}/vintages`}
                      className="hover:text-primary hover:underline"
                    >
                      {region.name}
                    </Link>
                  </h3>
                  <ul className="mt-3 flex flex-col gap-3">
                    {getVintageCharts(region.slug).map((chart) => (
                      <li key={chart.id}>
                        <Link
                          href={`/regions/${region.slug}/vintages#${chart.id}`}
                          className="group flex flex-wrap items-end justify-between gap-x-4 gap-y-2"
                        >
                          <span className="font-medium group-hover:text-primary group-hover:underline">
                            {chart.title}
                          </span>
                          <VintageStrip chart={chart} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}

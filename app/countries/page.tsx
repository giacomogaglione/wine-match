import type { Metadata } from "next"
import Link from "next/link"
import { PageHeader } from "@/components/page-header"
import { CountryFlag } from "@/components/wine/country-flag"
import { getCountries } from "@/lib/queries"

export const metadata: Metadata = {
  title: "Wine countries",
  description: "Browse wines by country, from Italy and France to Argentina.",
}
export const dynamic = "force-static"

const number = new Intl.NumberFormat("en")

export default async function CountriesPage() {
  const countries = await getCountries()

  return (
    <>
      <PageHeader
        eyebrow="Browse"
        title="Countries"
        description={`Wines from ${countries.length} countries, ordered by how many we list.`}
      />
      <ul className="container-page grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {countries.map((country) => (
          <li key={country.id}>
            <Link
              href={`/countries/${country.slug}`}
              className="flex items-center gap-4 rounded-xl border bg-card p-5 transition-colors hover:border-primary/40"
            >
              <CountryFlag src={country.flag} className="size-10" />
              <span className="min-w-0 grow">
                <span className="block truncate font-display text-xl font-medium">
                  {country.name}
                </span>
                <span className="text-sm text-muted-foreground">
                  {number.format(country.count_wines)} wines ·{" "}
                  {country.count_regions}{" "}
                  {country.count_regions === 1 ? "region" : "regions"}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}

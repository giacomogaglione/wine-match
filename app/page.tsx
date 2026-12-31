import Link from "next/link"
import { FindWine } from "@/components/find-wine/find-wine"
import { JsonLd } from "@/components/json-ld"
import { SectionHeading } from "@/components/section-heading"
import { Button } from "@/components/ui/button"
import { CountryFlag } from "@/components/wine/country-flag"
import { WineCard, WineGrid } from "@/components/wine/wine-card"
import {
  getCountries,
  getRegions,
  getStats,
  getTopRatedWines,
  getWineCardsByIds,
} from "@/lib/queries"
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site"
import { cn } from "@/lib/utils"
import { wineTypeColor } from "@/lib/wine-facts"
import { ArrowRightIcon, ScaleIcon, SearchIcon } from "lucide-react"

export const dynamic = "force-static"

// Hand-picked wines for the "Editor's picks" row.
const EDITOR_PICK_IDS = [188, 38, 7116, 7062]

const TYPES = [
  { label: "Red", href: "/explore?types=Red" },
  { label: "White", href: "/explore?types=White" },
  { label: "Dessert", href: "/explore?types=Dessert" },
]

const number = new Intl.NumberFormat("en")

export default async function HomePage() {
  const [stats, topRated, picks, countries, regions] = await Promise.all([
    getStats(),
    getTopRatedWines(8),
    getWineCardsByIds(EDITOR_PICK_IDS),
    getCountries(),
    getRegions(12),
  ])

  const facts = [
    { value: stats.wines, label: "wines" },
    { value: stats.producers, label: "producers" },
    { value: stats.regions, label: "regions" },
    { value: stats.countries, label: "countries" },
  ]

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: SITE_NAME,
          url: SITE_URL,
          description: SITE_DESCRIPTION,
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: `${SITE_URL}/explore?query={search_term_string}`,
            },
            "query-input": "required name=search_term_string",
          },
        }}
      />
      <section className="border-b">
        <div className="container-page py-16 text-center sm:py-24">
          <p className="text-sm font-medium tracking-widest text-primary uppercase">
            The wine directory
          </p>
          <h1 className="mx-auto mt-4 max-w-3xl font-display text-5xl leading-none font-semibold text-balance sm:text-7xl">
            Find the bottle worth opening.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-balance text-muted-foreground">
            Search {number.format(stats.wines)} wines, read what the critics
            scored them, and compare your shortlist side by side.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" className="h-11 px-5 text-base">
              <Link href="/explore">
                <SearchIcon data-icon="inline-start" />
                Explore wines
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-11 px-5 text-base"
            >
              <Link href="/compare">
                <ScaleIcon data-icon="inline-start" />
                Compare
              </Link>
            </Button>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="text-muted-foreground">Browse by type</span>
            {TYPES.map((type) => (
              <Link
                key={type.label}
                href={type.href}
                className="flex items-center gap-2 rounded-full border px-3 py-1 font-medium transition-colors hover:bg-muted"
              >
                <span
                  className={cn(
                    "size-2 rounded-full",
                    wineTypeColor(type.label)
                  )}
                  aria-hidden="true"
                />
                {type.label}
              </Link>
            ))}
          </div>
        </div>
        <dl className="container-page grid grid-cols-2 border-t sm:grid-cols-4">
          {facts.map((fact) => (
            <div
              key={fact.label}
              className="flex flex-col-reverse items-center gap-1 py-6"
            >
              <dt className="text-sm text-muted-foreground">{fact.label}</dt>
              <dd className="font-display text-3xl font-semibold tabular-nums">
                {number.format(fact.value)}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="container-page mt-16">
        <FindWine />
      </section>

      <section className="container-page mt-20">
        <SectionHeading
          title="Top rated"
          description="The highest average critic scores, among wines rated by at least five critics."
          href="/explore"
          linkLabel="Explore all"
        />
        <WineGrid>
          {topRated.map((wine, index) => (
            <WineCard key={wine.id} wine={wine} priority={index < 4} />
          ))}
        </WineGrid>
      </section>

      <section className="container-page mt-20">
        <SectionHeading
          title="Browse by country"
          description={`Wines from ${stats.countries} countries.`}
          href="/countries"
          linkLabel="All countries"
        />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {countries.slice(0, 8).map((country) => (
            <li key={country.id}>
              <Link
                href={`/countries/${country.slug}`}
                className="flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40"
              >
                <CountryFlag src={country.flag} className="size-8" />
                <span className="min-w-0">
                  <span className="block truncate font-medium">
                    {country.name}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {number.format(country.count_wines)} wines
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page mt-20">
        <SectionHeading
          title="Editor's picks"
          description="Four bottles we keep coming back to."
        />
        <WineGrid>
          {picks.map((wine) => (
            <WineCard key={wine.id} wine={wine} />
          ))}
        </WineGrid>
      </section>

      <section className="container-page mt-20">
        <SectionHeading
          title="Popular regions"
          href="/regions"
          linkLabel="All regions"
        />
        <ul className="flex flex-wrap gap-2">
          {regions.map((region) => (
            <li key={region.id}>
              <Link
                href={`/regions/${region.slug}`}
                className="flex items-center gap-2 rounded-full border bg-card py-2 pr-4 pl-3 text-sm font-medium transition-colors hover:border-primary/40"
              >
                <CountryFlag src={region.country_flag} />
                {region.name}
                <span className="font-normal text-muted-foreground">
                  {number.format(region.count_wines)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-page mt-20">
        <div className="flex flex-col items-start gap-6 rounded-3xl bg-brand p-8 text-brand-foreground sm:p-12 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">
              Can&rsquo;t decide? Compare them.
            </h2>
            <p className="mt-3 text-brand-foreground/80">
              Add up to four wines to your list and see grapes, alcohol, tasting
              notes and every critic score next to each other. Each comparison
              has its own link to share.
            </p>
          </div>
          <Button
            asChild
            size="lg"
            variant="secondary"
            className="h-11 px-5 text-base"
          >
            <Link href="/explore">
              Start exploring
              <ArrowRightIcon data-icon="inline-end" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  )
}

import { cache } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CellarButton } from "@/components/account/cellar-button"
import { FavouriteToggle } from "@/components/account/favourite-toggle"
import { JsonLd } from "@/components/json-ld"
import { SectionHeading } from "@/components/section-heading"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Awards } from "@/components/wine/awards"
import { BottleImage } from "@/components/wine/bottle-image"
import { CompareToggle } from "@/components/wine/compare-toggle"
import { CountryFlag } from "@/components/wine/country-flag"
import { FactList } from "@/components/wine/fact-list"
import { VintageDots } from "@/components/wine/vintage-rating"
import { WineCard, WineGrid } from "@/components/wine/wine-card"
import { WineProfile } from "@/components/wine/wine-profile"
import type { Wine } from "@/db/schema"
import {
  getOtherVintages,
  getPairingFoods,
  getSimilarWines,
  getWineBySlug,
  getWinesByProducer,
} from "@/lib/queries"
import { absoluteUrl } from "@/lib/site"
import { cn, truncate } from "@/lib/utils"
import { DRINK_LABELS, findWineVintage } from "@/lib/vintage-charts"
import {
  EnjoySection,
  MainSection,
  OrganolepticSection,
  presentFacts,
  wineRating,
  wineTypeColor,
} from "@/lib/wine-facts"
import { ArrowRightIcon } from "lucide-react"

type Props = { params: Promise<{ slug: string }> }

// Wine pages are rendered on first visit and then cached, instead of
// building all ~8,000 of them on every deploy.
export const dynamic = "force-static"

export function generateStaticParams() {
  return []
}

const getWine = cache(getWineBySlug)

/** Meta description: the wine's own summary, or one built from its facts. */
function wineDescription(wine: Wine): string {
  if (wine.desc_short) return truncate(wine.desc_short, 160)

  const rating = wineRating(wine)
  const origin = [wine.region, wine.country].filter(Boolean).join(", ")
  return [
    `${wine.name}${wine.producer ? ` by ${wine.producer}` : ""}`,
    [wine.type?.toLowerCase(), "wine", origin && `from ${origin}`]
      .filter(Boolean)
      .join(" "),
    rating && `Critic score ${rating.score}/100`,
  ]
    .filter(Boolean)
    .join(". ")
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const wine = await getWine(decodeURIComponent(slug))

  if (!wine) return {}

  return {
    title: wine.name,
    description: wineDescription(wine),
  }
}

export default async function WinePage({ params }: Props) {
  const { slug } = await params
  const wine = await getWine(decodeURIComponent(slug))

  if (!wine) notFound()

  const rating = wineRating(wine)
  const vintageYear = findWineVintage(wine)
  const [vintages, pairings, producerWines, similar] = await Promise.all([
    getOtherVintages(wine),
    getPairingFoods(wine.pairing_id),
    getWinesByProducer(wine.producer_slug ?? "", 5),
    getSimilarWines(wine, rating?.score ?? null),
  ])
  // Grapes, strength and size at a glance; the full list is further down.
  const keyFacts = [wine.vine, wine.alcohol, wine.bottle_size].filter(Boolean)
  const moreFromProducer = producerWines
    .filter((other) => other.id !== wine.id)
    .slice(0, 4)

  // Producer, region and type are already shown above the title.
  const facts = presentFacts(MainSection, wine).filter(
    (fact) => !["Producer", "Region", "Category"].includes(fact.label)
  )
  const tasting = presentFacts(OrganolepticSection, wine)
  const serving = presentFacts(EnjoySection, wine)

  const url = absoluteUrl(`/wines/${encodeURIComponent(wine.slug)}`)
  const crumbs = [
    { name: "Wines", path: "/explore" },
    wine.country && {
      name: wine.country,
      path: `/countries/${wine.country_slug}`,
    },
    wine.region && { name: wine.region, path: `/regions/${wine.region_slug}` },
  ].filter((crumb): crumb is { name: string; path: string } => Boolean(crumb))

  return (
    <div className="container-page pt-6">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: wine.name,
          url,
          description: wineDescription(wine),
          category: wine.type ? `${wine.type} wine` : "Wine",
          ...(wine.image && { image: wine.image }),
          ...(wine.producer && {
            brand: { "@type": "Brand", name: wine.producer },
          }),
          ...(wine.country && { countryOfOrigin: wine.country }),
          ...(rating && {
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: rating.score,
              bestRating: 100,
              worstRating: 0,
              ratingCount: rating.critics,
            },
          }),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [...crumbs, { name: wine.name, path: null }].map(
            (crumb, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: crumb.name,
              item: crumb.path ? absoluteUrl(crumb.path) : url,
            })
          ),
        }}
      />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/explore">Wines</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          {wine.country && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href={`/countries/${wine.country_slug}`}>
                    {wine.country}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
            </>
          )}
          {wine.region && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href={`/regions/${wine.region_slug}`}>
                    {wine.region}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
            </>
          )}
          <BreadcrumbSeparator className="hidden sm:block" />
          <BreadcrumbItem className="hidden sm:block">
            <BreadcrumbPage>{wine.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <BottleImage
            src={wine.image}
            alt={wine.name}
            priority
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="aspect-square lg:sticky lg:top-24 lg:aspect-[4/5]"
          />
        </div>

        <div className="flex flex-col gap-8 lg:col-span-7">
          <header>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
              {wine.type && (
                <span className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "size-2 rounded-full",
                      wineTypeColor(wine.type)
                    )}
                    aria-hidden="true"
                  />
                  {wine.type}
                </span>
              )}
              {wine.year && <span>{wine.year}</span>}
              {wine.classification && <span>{wine.classification}</span>}
            </div>
            <h1 className="mt-2 font-display text-4xl leading-tight font-semibold text-balance sm:text-5xl">
              {wine.name}
            </h1>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              {wine.producer && (
                <Link
                  href={`/producers/${wine.producer_slug}`}
                  className="font-medium text-primary hover:underline"
                >
                  {wine.producer}
                </Link>
              )}
              {(wine.region || wine.country) && (
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <CountryFlag src={wine.country_flag} />
                  {[wine.region, wine.country].filter(Boolean).join(" · ")}
                </span>
              )}
            </div>
            {keyFacts.length > 0 && (
              <ul className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
                {keyFacts.map((fact, index) => (
                  <li key={fact} className="flex items-center gap-2.5">
                    {index > 0 && (
                      <span
                        className="text-muted-foreground/50"
                        aria-hidden="true"
                      >
                        ·
                      </span>
                    )}
                    {fact}
                  </li>
                ))}
              </ul>
            )}
            {wine.desc_short && (
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
                {wine.desc_short}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-2">
              <CellarButton
                wine={{ id: wine.id, name: wine.name, year: wine.year }}
              />
              <FavouriteToggle
                wine={{ id: wine.id, name: wine.name }}
                variant="full"
              />
              <CompareToggle wine={wine} variant="full" />
            </div>
          </header>

          <section
            aria-labelledby="scores"
            className="rounded-2xl border bg-card p-6"
          >
            <h2 id="scores" className="mb-4 font-display text-2xl font-medium">
              Critic scores
            </h2>
            <Awards wine={wine} />
          </section>

          {vintageYear && (
            <section
              aria-labelledby="vintage-year"
              className="rounded-2xl border bg-card p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2
                  id="vintage-year"
                  className="font-display text-2xl font-medium"
                >
                  The {vintageYear.vintage.year} vintage
                </h2>
                <VintageDots
                  rating={vintageYear.vintage.rating}
                  labelClassName="font-medium text-foreground"
                />
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {vintageYear.chart.title}
                {vintageYear.vintage.drink &&
                  ` · ${DRINK_LABELS[vintageYear.vintage.drink]}`}
              </p>
              <p className="mt-3">{vintageYear.vintage.note}</p>
              <Link
                href={`/regions/${vintageYear.regionSlug}/vintages#${vintageYear.chart.id}`}
                className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                See every year in the vintage chart
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
            </section>
          )}

          {vintages.length > 0 && (
            <section aria-labelledby="vintages">
              <h2
                id="vintages"
                className="mb-3 font-display text-2xl font-medium"
              >
                Other vintages
              </h2>
              <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-6">
                {vintages.map((vintage) => {
                  const score = wineRating(vintage)?.score
                  return (
                    <li key={vintage.id}>
                      <Link
                        href={`/wines/${vintage.slug}`}
                        prefetch={false}
                        className="flex flex-col items-center gap-1 rounded-xl border bg-card px-4 py-3 transition-colors hover:border-primary/40"
                      >
                        <span className="font-display text-xl leading-none font-medium">
                          {vintage.year}
                        </span>
                        <span className="flex items-center gap-1 text-sm leading-none text-muted-foreground">
                          {score ? (
                            <>
                              <span className="text-gold" aria-hidden="true">
                                ★
                              </span>
                              {score}
                              <span className="sr-only"> out of 100</span>
                            </>
                          ) : (
                            "Not rated"
                          )}
                        </span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          {facts.length > 0 && (
            <section aria-labelledby="facts">
              <h2 id="facts" className="mb-3 font-display text-2xl font-medium">
                About this wine
              </h2>
              <FactList facts={facts} />
            </section>
          )}

          <WineProfile profile={wine.profile} />

          {tasting.length > 0 && (
            <section aria-labelledby="tasting">
              <h2
                id="tasting"
                className="mb-3 font-display text-2xl font-medium"
              >
                Tasting notes
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {tasting.map((note) => (
                  <div
                    key={note.label}
                    className="rounded-xl border bg-card p-4"
                  >
                    <div className="text-xs font-medium tracking-widest text-primary uppercase">
                      {note.label}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed">{note.value}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(serving.length > 0 || pairings.length > 0) && (
            <section aria-labelledby="serving">
              <h2
                id="serving"
                className="mb-3 font-display text-2xl font-medium"
              >
                Serving and pairing
              </h2>
              {serving.length > 0 && <FactList facts={serving} />}
              {pairings.length > 0 && (
                <div className="mt-4">
                  <div className="mb-2 text-sm text-muted-foreground">
                    Goes well with
                  </div>
                  <ul className="flex flex-wrap gap-2">
                    {pairings.map((food) => (
                      <li key={food}>
                        <Badge
                          variant="secondary"
                          className="h-auto px-3 py-1 text-sm"
                        >
                          {food}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {wine.desc_long && (
            <section aria-labelledby="story">
              <h2 id="story" className="mb-3 font-display text-2xl font-medium">
                The story
              </h2>
              <p className="leading-relaxed text-muted-foreground">
                {wine.desc_long}
              </p>
            </section>
          )}
        </div>
      </div>

      {moreFromProducer.length > 0 && (
        <section className="mt-20">
          <SectionHeading
            title={`More from ${wine.producer}`}
            href={`/producers/${wine.producer_slug}`}
            linkLabel="Producer page"
          />
          <WineGrid>
            {moreFromProducer.map((other) => (
              <WineCard key={other.id} wine={other} />
            ))}
          </WineGrid>
        </section>
      )}

      {similar.length > 0 && (
        <section className="mt-20">
          <SectionHeading
            title="Similar wines"
            description={`Other ${wine.classification ?? wine.region} ${wine.type?.toLowerCase()} wines with a similar rating.`}
          />
          <WineGrid>
            {similar.map((other) => (
              <WineCard key={other.id} wine={other} />
            ))}
          </WineGrid>
        </section>
      )}
    </div>
  )
}

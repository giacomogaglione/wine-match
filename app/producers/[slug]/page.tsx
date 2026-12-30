import { cache } from "react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ExpandableText } from "@/components/expandable-text"
import { SectionHeading } from "@/components/section-heading"
import { CountryFlag } from "@/components/wine/country-flag"
import { FactList } from "@/components/wine/fact-list"
import { WineCard, WineGrid } from "@/components/wine/wine-card"
import {
  getProducerBySlug,
  getProducerRating,
  getWinesByProducer,
} from "@/lib/queries"

type Props = { params: Promise<{ slug: string }> }

// Rendered on first visit and then cached (there are ~1,700 producers).
export const dynamic = "force-static"

export function generateStaticParams() {
  return []
}

const getProducer = cache(getProducerBySlug)

// Enough for almost every producer; the rest are reachable through search.
const WINE_LIMIT = 24

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const producer = await getProducer(decodeURIComponent(slug))

  if (!producer) return {}

  return {
    title: producer.name,
    description:
      producer.subtitle ??
      `${producer.count_wines} ${producer.count_wines === 1 ? "wine" : "wines"} by ${producer.name}${producer.region ? `, ${producer.region}` : ""}${producer.country ? `, ${producer.country}` : ""}, with critic scores.`,
  }
}

export default async function ProducerPage({ params }: Props) {
  const { slug } = await params
  const producer = await getProducer(decodeURIComponent(slug))

  if (!producer) notFound()

  const [wines, rating] = await Promise.all([
    getWinesByProducer(producer.slug, WINE_LIMIT),
    getProducerRating(producer.slug),
  ])

  const facts = [
    { label: "Founded", value: producer.foundation_year },
    {
      label: "Vineyards",
      value: producer.hectares && `${producer.hectares} ha`,
    },
    { label: "Own grapes", value: producer.grapes_own },
    { label: "Yearly production", value: producer.production_yearly },
    { label: "Main wines", value: producer.main_wines },
    { label: "Enologist", value: producer.enologist },
    { label: "Address", value: producer.address },
  ].flatMap((fact) =>
    fact.value ? [{ label: fact.label, value: fact.value }] : []
  )

  return (
    <div className="container-page pt-10">
      <header className="flex flex-col gap-6 sm:flex-row sm:items-center">
        {/* Producer logos are drawn for a light background. */}
        <div className="relative size-28 shrink-0 overflow-hidden rounded-2xl border bg-white">
          {producer.image && (
            <Image
              src={producer.image}
              alt={`${producer.name} logo`}
              fill
              priority
              sizes="112px"
              className="object-contain p-3"
            />
          )}
        </div>
        <div>
          <p className="text-sm font-medium tracking-widest text-primary uppercase">
            Producer
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold sm:text-5xl">
            {producer.name}
          </h1>
          <div className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <CountryFlag src={producer.country_flag} />
            {producer.region && (
              <Link
                href={`/regions/${producer.region_slug}`}
                className="hover:text-foreground"
              >
                {producer.region}
              </Link>
            )}
            {producer.region && producer.country && (
              <span aria-hidden="true">·</span>
            )}
            {producer.country && (
              <Link
                href={`/countries/${producer.country_slug}`}
                className="hover:text-foreground"
              >
                {producer.country}
              </Link>
            )}
          </div>
          <p className="mt-2 flex flex-wrap items-center gap-x-2.5 text-sm">
            <span>
              {producer.count_wines}{" "}
              {producer.count_wines === 1 ? "wine" : "wines"}
            </span>
            {rating && (
              <>
                <span className="text-muted-foreground/50" aria-hidden="true">
                  ·
                </span>
                <span
                  title={`Average of ${rating.wines} rated ${rating.wines === 1 ? "wine" : "wines"}`}
                >
                  <span className="text-gold" aria-hidden="true">
                    ★
                  </span>{" "}
                  {rating.score} average rating
                </span>
              </>
            )}
          </p>
        </div>
      </header>

      {(producer.desc || facts.length > 0) && (
        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          {producer.desc && (
            <div className="lg:col-span-7">
              {producer.subtitle && (
                <p className="mb-3 font-display text-xl font-medium">
                  {producer.subtitle}
                </p>
              )}
              <ExpandableText
                text={producer.desc}
                className="leading-relaxed text-muted-foreground"
              />
            </div>
          )}
          {facts.length > 0 && (
            <aside className="lg:col-span-5">
              <h2 className="mb-3 font-display text-2xl font-medium">
                At a glance
              </h2>
              <FactList facts={facts} />
            </aside>
          )}
        </div>
      )}

      {wines.length > 0 && (
        <section className="mt-16">
          <SectionHeading
            title={`Wines by ${producer.name}`}
            description={
              producer.count_wines > wines.length
                ? `Showing the ${wines.length} best rated of ${producer.count_wines}.`
                : undefined
            }
            href={`/explore?producers=${encodeURIComponent(producer.name)}`}
            linkLabel="Open in search"
          />
          <WineGrid>
            {wines.map((wine) => (
              <WineCard key={wine.id} wine={wine} />
            ))}
          </WineGrid>
        </section>
      )}
    </div>
  )
}

import { db } from "@/db"
import {
  countries,
  pairings,
  producers,
  regions,
  wines,
  type Wine,
} from "@/db/schema"
import { and, asc, count, desc, eq, inArray, ne, sql } from "drizzle-orm"

import { AWARDS } from "./wine-facts"

/** Columns a wine card needs; the same fields a search hit carries. */
export const wineCard = {
  id: wines.id,
  type: wines.type,
  year: wines.year,
  name: wines.name,
  slug: wines.slug,
  image: wines.image,
  region: wines.region,
  region_slug: wines.region_slug,
  country: wines.country,
  country_slug: wines.country_slug,
  country_flag: wines.country_flag,
  producer: wines.producer,
  producer_slug: wines.producer_slug,
  veronelli_score: wines.veronelli_score,
  wine_enthusiast_score: wines.wine_enthusiast_score,
  luca_maroni_score: wines.luca_maroni_score,
  james_suckling_score: wines.james_suckling_score,
  gambero_rosso_score: wines.gambero_rosso_score,
  bibenda_score: wines.bibenda_score,
  wine_spectator_score: wines.wine_spectator_score,
  robert_parker_score: wines.robert_parker_score,
  slowine_score: wines.slowine_score,
  vitae_ais_score: wines.vitae_ais_score,
}

// Mean critic score on a 0-100 scale, and how many critics scored the wine.
// Mirrors wineRating() in lib/wine-facts.ts.
const scoreTerms = AWARDS.map(
  (award) => sql`(${wines[award.key]}::numeric / ${award.max} * 100)`
)
const criticCount = sql<number>`num_nonnulls(${sql.join(scoreTerms, sql`, `)})`
const ratingSum = sql`(${sql.join(
  scoreTerms.map((term) => sql`coalesce(${term}, 0)`),
  sql` + `
)})`

/** Mean critic score of a wine, 0-100; null when no critic scored it. */
const meanRating = sql<number>`(${ratingSum} / nullif(${criticCount}, 0))`

/** The best-rated wines among those scored by at least `minCritics`. */
export function getTopRatedWines(limit: number, minCritics = 5) {
  return db
    .select(wineCard)
    .from(wines)
    .where(sql`${criticCount} >= ${minCritics}`)
    .orderBy(sql`${ratingSum} / ${criticCount} desc`, asc(wines.id))
    .limit(limit)
}

export async function getStats() {
  const [[w], [p], [r], [c]] = await Promise.all([
    db.select({ value: count() }).from(wines),
    db.select({ value: count() }).from(producers),
    db.select({ value: count() }).from(regions),
    db.select({ value: count() }).from(countries),
  ])
  return {
    wines: w.value,
    producers: p.value,
    regions: r.value,
    countries: c.value,
  }
}

export function getAllWineSlugs() {
  return db.select({ slug: wines.slug }).from(wines)
}

export function getAllProducerSlugs() {
  return db.select({ slug: producers.slug }).from(producers)
}

export function getWineCardsByIds(ids: number[]) {
  return db.select(wineCard).from(wines).where(inArray(wines.id, ids))
}

export function getWineCardsByCountry(country: string, limit: number) {
  return db
    .select(wineCard)
    .from(wines)
    .where(eq(wines.country, country))
    .orderBy(asc(wines.id))
    .limit(limit)
}

/** Full wine records, in the order the ids were given. */
export async function getWinesByIds(ids: number[]) {
  if (ids.length === 0) return []
  const rows = await db.select().from(wines).where(inArray(wines.id, ids))
  return ids.flatMap((id) => rows.find((wine) => wine.id === id) ?? [])
}

export async function getWineBySlug(slug: string) {
  const [wine] = await db.select().from(wines).where(eq(wines.slug, slug))
  return wine ?? null
}

/** The foods of a pairing, without empty slots. */
export async function getPairingFoods(pairingId: number | null) {
  if (pairingId === null) return []
  const [pairing] = await db
    .select()
    .from(pairings)
    .where(eq(pairings.id, pairingId))
  if (!pairing) return []
  return [
    pairing.food_1,
    pairing.food_2,
    pairing.food_3,
    pairing.food_4,
    pairing.food_5,
  ].filter((food): food is string => Boolean(food))
}

/** A producer's wines, best rated first; unrated wines follow. */
export function getWinesByProducer(producerSlug: string, limit: number) {
  return db
    .select(wineCard)
    .from(wines)
    .where(eq(wines.producer_slug, producerSlug))
    .orderBy(sql`${meanRating} desc nulls last`, asc(wines.id))
    .limit(limit)
}

/** The average rating of a producer's rated wines, and how many those are. */
export async function getProducerRating(producerSlug: string) {
  const [row] = await db
    .select({
      rating: sql<string | null>`round(avg(${meanRating}))`,
      rated: sql<number>`count(${meanRating})::int`,
    })
    .from(wines)
    .where(eq(wines.producer_slug, producerSlug))
  return row?.rating ? { score: Number(row.rating), wines: row.rated } : null
}

/**
 * Wines to show next to one: same type and denomination (or region, for a
 * wine without one) from other producers, closest in rating first, at most
 * one per producer.
 */
export async function getSimilarWines(
  wine: Pick<
    Wine,
    "id" | "type" | "classification" | "region_slug" | "producer_slug"
  >,
  rating: number | null,
  limit = 4
) {
  const place = wine.classification
    ? eq(wines.classification, wine.classification)
    : wine.region_slug
      ? eq(wines.region_slug, wine.region_slug)
      : null
  if (!place || !wine.type) return []

  const candidates = await db
    .select(wineCard)
    .from(wines)
    .where(
      and(
        place,
        eq(wines.type, wine.type),
        ne(wines.id, wine.id),
        ne(wines.producer_slug, wine.producer_slug ?? ""),
        sql`${criticCount} > 0`
      )
    )
    .orderBy(
      rating === null
        ? sql`${meanRating} desc`
        : sql`abs(${meanRating} - ${rating})`,
      sql`${criticCount} desc`,
      asc(wines.id)
    )
    .limit(limit * 6)

  const producersSeen = new Set<string | null>()
  return candidates
    .filter((candidate) => {
      if (producersSeen.has(candidate.producer_slug)) return false
      producersSeen.add(candidate.producer_slug)
      return true
    })
    .slice(0, limit)
}

/**
 * Other vintages of a wine: same producer and the same name once the year is
 * taken out, newest first. Covers the usual "Solaia Antinori 2016" naming.
 */
export function getOtherVintages(
  wine: { id: number; name: string; producer_slug: string | null },
  limit = 12
) {
  if (!wine.producer_slug) return Promise.resolve([])
  const withoutYear = (name: unknown) =>
    sql`lower(btrim(regexp_replace(${name}, '\\s*\\m(19|20)\\d{2}\\M', '', 'g')))`
  return db
    .select(wineCard)
    .from(wines)
    .where(
      and(
        eq(wines.producer_slug, wine.producer_slug),
        ne(wines.id, wine.id),
        sql`${wines.year} ~ '^(19|20)[0-9]{2}$'`,
        sql`${withoutYear(wines.name)} = ${withoutYear(sql`${wine.name}::text`)}`
      )
    )
    .orderBy(desc(wines.year), asc(wines.id))
    .limit(limit)
}

export function getProducers(limit: number) {
  return db
    .select()
    .from(producers)
    .orderBy(desc(producers.count_wines), asc(producers.name))
    .limit(limit)
}

export async function getProducerBySlug(slug: string) {
  const [producer] = await db
    .select()
    .from(producers)
    .where(eq(producers.slug, slug))
  return producer ?? null
}

export function getRegions(limit?: number) {
  const query = db
    .select()
    .from(regions)
    .orderBy(desc(regions.count_wines), asc(regions.name))
  return limit ? query.limit(limit) : query
}

export async function getRegionBySlug(slug: string) {
  const [region] = await db.select().from(regions).where(eq(regions.slug, slug))
  return region ?? null
}

export function getCountries() {
  return db
    .select()
    .from(countries)
    .orderBy(desc(countries.count_wines), asc(countries.name))
}

export async function getCountryBySlug(slug: string) {
  const [country] = await db
    .select()
    .from(countries)
    .where(eq(countries.slug, slug))
  return country ?? null
}

/**
 * A region's wines counted by vintage, denomination and type: what the
 * vintage chart needs to say how many wines each of its rows covers.
 */
export function getRegionVintageCounts(regionSlug: string) {
  return db
    .select({
      year: wines.year,
      classification: wines.classification,
      type: wines.type,
      count: count(),
    })
    .from(wines)
    .where(eq(wines.region_slug, regionSlug))
    .groupBy(wines.year, wines.classification, wines.type)
}

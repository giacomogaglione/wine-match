import { db } from "@/db"
import { countries, pairings, producers, regions, wines } from "@/db/schema"
import { asc, desc, eq, inArray } from "drizzle-orm"

/** Columns a wine card needs; the same fields a search hit carries. */
const wineCard = {
  id: wines.id,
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

export function getWinesByProducer(producerSlug: string, limit: number) {
  return db
    .select()
    .from(wines)
    .where(eq(wines.producer_slug, producerSlug))
    .orderBy(asc(wines.id))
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

export function getRegions() {
  return db
    .select()
    .from(regions)
    .orderBy(desc(regions.count_wines), asc(regions.name))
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

/**
 * Seeds the database from two local exports (both gitignored, in data/):
 *
 * - algolia-wines.json: the Algolia search index. Every wine, with the fields
 *   the search UI shows.
 * - site-export/{wines,producers}.jsonl: page data saved from the 2023 static
 *   build of the site, after its Supabase database was deleted. Adds
 *   descriptions, tasting and serving details, food pairings, and producer
 *   photos and facts. Optional: without it those columns are left untouched.
 *
 *   pnpm db:seed
 *
 * Safe to re-run: everything is upserted.
 */
import { existsSync, readFileSync } from "node:fs"
import { config } from "dotenv"
import { sql } from "drizzle-orm"

import { AWARDS, parseScore } from "../lib/wine-facts"

config({ path: ".env.local" })

type Hit = Record<string, string | number | null | undefined>

const text = (value: unknown): string | null => {
  if (value === null || value === undefined) return null
  const s = String(value).trim()
  return s === "" ? null : s
}

/** A score as text, or null when missing or not valid on its scale. */
function score(hit: Hit, key: (typeof AWARDS)[number]["key"]): string | null {
  const max = AWARDS.find((award) => award.key === key)!.max
  const value = parseScore(hit[key], max)
  return value === null ? null : String(value)
}

/** Most frequent non-empty value of `key` among rows. */
function mostCommon(rows: Hit[], key: string): string | null {
  const counts = new Map<string, number>()
  for (const row of rows) {
    const value = text(row[key])
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  let best: string | null = null
  let bestCount = 0
  for (const [value, count] of counts) {
    if (count > bestCount) {
      best = value
      bestCount = count
    }
  }
  return best
}

/** Reads a site-export .jsonl file into a map of slug -> page props. */
function readExport(file: string): Map<string, Record<string, any>> {
  const records = new Map<string, Record<string, any>>()
  if (!existsSync(file)) return records
  for (const line of readFileSync(file, "utf8").split("\n")) {
    if (!line) continue
    const { slug, props } = JSON.parse(line)
    records.set(slug, props)
  }
  return records
}

/** Text from the old site, where missing values were stored as "None". */
const siteText = (value: unknown): string | null => {
  const s = text(value)
  return s === "None" ? null : s
}

const wholeNumber = (value: unknown): number | null => {
  const s = text(value)
  return s && /^\d+$/.test(s) ? Number(s) : null
}

function groupBy(rows: Hit[], key: string): Map<string, Hit[]> {
  const groups = new Map<string, Hit[]>()
  for (const row of rows) {
    const value = text(row[key])
    if (!value) continue
    const group = groups.get(value)
    if (group) group.push(row)
    else groups.set(value, [row])
  }
  return groups
}

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = []
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size))
  }
  return chunks
}

async function main() {
  const { db } = await import("../db")
  const { countries, pairings, producers, regions, wines } =
    await import("../db/schema")

  const file = process.argv[2] ?? "data/algolia-wines.json"
  const hits: Hit[] = JSON.parse(readFileSync(file, "utf8"))
  console.log(`Read ${hits.length} wines from ${file}`)

  const siteWines = readExport("data/site-export/wines.jsonl")
  const siteProducers = readExport("data/site-export/producers.jsonl")
  console.log(
    `Read ${siteWines.size} wines and ${siteProducers.size} producers from data/site-export`
  )

  const wineDetails = (slug: string) => {
    if (siteWines.size === 0) return {}
    const wine = siteWines.get(slug)?.wine ?? {}
    return {
      desc_short: siteText(wine.desc_short),
      desc_long: siteText(wine.desc_long),
      colour: siteText(wine.colour),
      scent: siteText(wine.scent),
      taste: siteText(wine.taste),
      alcohol: siteText(wine.alcohol),
      bottle_size: siteText(wine.bottle_size),
      serving_temp: siteText(wine.serving_temp),
      glass: siteText(wine.glass),
      aging: siteText(wine.aging),
      vinification: siteText(wine.vinification),
      vineyards: siteText(wine.vineyards),
      production_philosophy: siteText(wine.filosofia_produttiva),
      note: siteText(wine.note),
      pairing_id: wholeNumber(wine.pairing_id),
    }
  }

  const wineRows = hits.map((hit) => ({
    id: Number(hit.id),
    slug: String(hit.slug),
    name: String(hit.name),
    type: text(hit.type),
    year: text(hit.year),
    image: text(hit.image),
    classification: text(hit.classification),
    vine: text(hit.vine),
    grapes: text(hit._tags),
    producer: text(hit.producer),
    producer_slug: text(hit.producer_slug),
    region: text(hit.region),
    region_slug: text(hit.region_slug),
    country: text(hit.country),
    country_slug: text(hit.country_slug),
    country_flag: text(hit.country_flag),
    veronelli_score: score(hit, "veronelli_score"),
    wine_enthusiast_score: score(hit, "wine_enthusiast_score"),
    luca_maroni_score: score(hit, "luca_maroni_score"),
    james_suckling_score: score(hit, "james_suckling_score"),
    gambero_rosso_score: score(hit, "gambero_rosso_score"),
    bibenda_score: score(hit, "bibenda_score"),
    wine_spectator_score: score(hit, "wine_spectator_score"),
    robert_parker_score: score(hit, "robert_parker_score"),
    slowine_score: score(hit, "slowine_score"),
    vitae_ais_score: score(hit, "vitae_ais_score"),
    ...wineDetails(String(hit.slug)),
  }))

  // Pairings first: wines point at them.
  const pairingRows = new Map<number, typeof pairings.$inferInsert>()
  for (const props of siteWines.values()) {
    const pairing = props.relatedProducts
    if (typeof pairing?.pairing_id !== "number") continue
    pairingRows.set(pairing.pairing_id, {
      id: pairing.pairing_id,
      food_1: siteText(pairing.food_1),
      food_2: siteText(pairing.food_2),
      food_3: siteText(pairing.food_3),
      food_4: siteText(pairing.food_4),
      food_5: siteText(pairing.food_5),
    })
  }
  for (const batch of chunk([...pairingRows.values()], 1000)) {
    await db
      .insert(pairings)
      .values(batch)
      .onConflictDoUpdate({
        target: pairings.id,
        set: {
          food_1: sql`excluded.food_1`,
          food_2: sql`excluded.food_2`,
          food_3: sql`excluded.food_3`,
          food_4: sql`excluded.food_4`,
          food_5: sql`excluded.food_5`,
        },
      })
  }
  console.log(`Upserted ${pairingRows.size} pairings`)

  // Only the columns present in the rows are updated, so running without the
  // site export does not wipe the detail fields.
  const wineColumns = Object.keys(wineRows[0]).filter((key) => key !== "id")
  const set = Object.fromEntries(
    wineColumns.map((key) => [key, sql.raw(`excluded."${key}"`)])
  )
  for (const batch of chunk(wineRows, 500)) {
    await db
      .insert(wines)
      .values(batch)
      .onConflictDoUpdate({ target: wines.id, set })
  }
  console.log(`Upserted ${wineRows.length} wines`)

  const producerRows = [...groupBy(hits, "producer_slug")].map(
    ([slug, rows]) => {
      const site = siteProducers.get(slug)?.producer ?? {}
      const firstWine = [...rows].sort((a, b) => Number(a.id) - Number(b.id))[0]
      return {
        slug,
        name: mostCommon(rows, "producer") ?? slug,
        // Without a producer photo, fall back to the bottle of its first wine.
        image: siteText(site.image) ?? text(firstWine.image),
        region: siteText(site.region) ?? mostCommon(rows, "region"),
        region_slug:
          siteText(site.region_slug) ?? mostCommon(rows, "region_slug"),
        country: siteText(site.country) ?? mostCommon(rows, "country"),
        country_slug:
          siteText(site.country_slug) ?? mostCommon(rows, "country_slug"),
        country_flag:
          siteText(site.country_flag) ?? mostCommon(rows, "country_flag"),
        count_wines: rows.length,
        ...(siteProducers.size > 0 && {
          subtitle: siteText(site.subtitle),
          desc: siteText(site.desc),
          main_wines: siteText(site.main_wines),
          foundation_year: siteText(site.foundation_year),
          hectares: siteText(site.hectares),
          grapes_own: siteText(site.grapes_own),
          production_yearly: siteText(site.production_yearly),
          enologist: siteText(site.enologist),
          address: siteText(site.address),
        }),
      }
    }
  )
  const producerSet = Object.fromEntries(
    Object.keys(producerRows[0])
      .filter((key) => key !== "slug")
      .map((key) => [key, sql.raw(`excluded."${key}"`)])
  )
  for (const batch of chunk(producerRows, 500)) {
    await db
      .insert(producers)
      .values(batch)
      .onConflictDoUpdate({ target: producers.slug, set: producerSet })
  }
  console.log(`Upserted ${producerRows.length} producers`)

  const regionRows = [...groupBy(hits, "region_slug")].map(([slug, rows]) => ({
    slug,
    name: mostCommon(rows, "region") ?? slug,
    country: mostCommon(rows, "country"),
    country_slug: mostCommon(rows, "country_slug"),
    country_flag: mostCommon(rows, "country_flag"),
    count_wines: rows.length,
  }))
  await db
    .insert(regions)
    .values(regionRows)
    .onConflictDoUpdate({
      target: regions.slug,
      set: {
        name: sql`excluded.name`,
        country: sql`excluded.country`,
        country_slug: sql`excluded.country_slug`,
        country_flag: sql`excluded.country_flag`,
        count_wines: sql`excluded.count_wines`,
      },
    })
  console.log(`Upserted ${regionRows.length} regions`)

  const countryRows = [...groupBy(hits, "country_slug")].map(
    ([slug, rows]) => ({
      slug,
      name: mostCommon(rows, "country") ?? slug,
      flag: mostCommon(rows, "country_flag"),
      count_regions: regionRows.filter((r) => r.country_slug === slug).length,
      count_wines: rows.length,
    })
  )
  await db
    .insert(countries)
    .values(countryRows)
    .onConflictDoUpdate({
      target: countries.slug,
      set: {
        name: sql`excluded.name`,
        flag: sql`excluded.flag`,
        count_regions: sql`excluded.count_regions`,
        count_wines: sql`excluded.count_wines`,
      },
    })
  console.log(`Upserted ${countryRows.length} countries`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})

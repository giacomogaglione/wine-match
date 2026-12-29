/**
 * Seeds the database from an export of the Algolia wine index.
 *
 *   pnpm db:seed            # reads data/algolia-wines.json
 *
 * Safe to re-run: wines are upserted by id, and producers, regions and
 * countries are rebuilt from the wines.
 */
import { readFileSync } from "node:fs"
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
  const { countries, producers, regions, wines } = await import("../db/schema")

  const file = process.argv[2] ?? "data/algolia-wines.json"
  const hits: Hit[] = JSON.parse(readFileSync(file, "utf8"))
  console.log(`Read ${hits.length} wines from ${file}`)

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
  }))

  // Upsert only the columns Algolia knows about, so detail fields filled in
  // later are not wiped by a re-seed.
  const algoliaColumns = Object.keys(wineRows[0]).filter((key) => key !== "id")
  const set = Object.fromEntries(
    algoliaColumns.map((key) => [key, sql.raw(`excluded."${key}"`)])
  )
  for (const batch of chunk(wineRows, 500)) {
    await db
      .insert(wines)
      .values(batch)
      .onConflictDoUpdate({ target: wines.id, set })
  }
  console.log(`Upserted ${wineRows.length} wines`)

  const producerRows = [...groupBy(hits, "producer_slug")].map(
    ([slug, rows]) => ({
      slug,
      name: mostCommon(rows, "producer") ?? slug,
      // The producer photos were lost with the old database. Use the bottle
      // of the producer's first wine as a stand-in.
      image: text(
        [...rows].sort((a, b) => Number(a.id) - Number(b.id))[0].image
      ),
      region: mostCommon(rows, "region"),
      region_slug: mostCommon(rows, "region_slug"),
      country: mostCommon(rows, "country"),
      country_slug: mostCommon(rows, "country_slug"),
      country_flag: mostCommon(rows, "country_flag"),
      count_wines: rows.length,
    })
  )
  for (const batch of chunk(producerRows, 500)) {
    await db
      .insert(producers)
      .values(batch)
      .onConflictDoUpdate({
        target: producers.slug,
        set: {
          name: sql`excluded.name`,
          region: sql`excluded.region`,
          region_slug: sql`excluded.region_slug`,
          country: sql`excluded.country`,
          country_slug: sql`excluded.country_slug`,
          country_flag: sql`excluded.country_flag`,
          count_wines: sql`excluded.count_wines`,
          image: sql`coalesce(${producers.image}, excluded.image)`,
        },
      })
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

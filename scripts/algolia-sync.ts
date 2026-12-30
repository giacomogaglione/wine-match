/**
 * Builds the Algolia search index from the database, which is the source of
 * truth for wines.
 *
 *   pnpm algolia:sync           # dry run: reads the database, reports, writes nothing
 *   pnpm algolia:sync --write   # applies the index settings and saves every record
 *
 * Needs in .env.local (the target is named explicitly so a run can never land
 * on the application the live site reads by accident):
 *   ALGOLIA_APP_ID       application to write to
 *   ALGOLIA_WRITE_KEY    the application's Write API key (adds records, edits settings)
 *   ALGOLIA_INDEX_NAME   index to write to
 *
 * Records use the wine id as objectID, so re-running updates in place. Grapes
 * are stored as a list: a blend is then found under each of its grapes.
 */
import { config } from "dotenv"

import { AWARDS, parseScore, type ScoreKey } from "../lib/wine-facts"

config({ path: ".env.local" })

const write = process.argv.includes("--write")

/** Record shape: the same fields the search UI already reads from a hit. */
export function toRecord(wine: Record<string, unknown>) {
  const text = (key: string) => (wine[key] as string | null) ?? ""
  const year = Number(wine.year)
  return {
    objectID: String(wine.id),
    id: wine.id as number,
    slug: text("slug"),
    name: text("name"),
    type: text("type"),
    year: wine.year && Number.isInteger(year) ? year : "",
    image: text("image"),
    classification: text("classification"),
    vine: text("vine"),
    _tags: text("grapes")
      .split(",")
      .map((grape) => grape.trim())
      .filter(Boolean),
    producer: text("producer"),
    producer_slug: text("producer_slug"),
    region: text("region"),
    region_slug: text("region_slug"),
    country: text("country"),
    country_slug: text("country_slug"),
    country_flag: text("country_flag"),
    ...(Object.fromEntries(
      AWARDS.map((award) => [
        award.key,
        parseScore(wine[award.key], award.max) ?? "",
      ])
    ) as Record<ScoreKey, number | "">),
  }
}

// Based on the settings of the old index (exported 2026-12-30), plus country,
// classification and grape text as searchable.
const SETTINGS = {
  searchableAttributes: [
    "unordered(name)",
    "unordered(producer)",
    "unordered(region)",
    "unordered(_tags)",
    "unordered(country)",
    "unordered(classification)",
    "unordered(vine)",
  ],
  // The five filters of the explore page; `searchable` powers their search boxes.
  attributesForFaceting: [
    "type",
    "searchable(country)",
    "searchable(region)",
    "searchable(_tags)",
    "searchable(producer)",
  ],
  customRanking: ["desc(robert_parker_score)"],
  maxValuesPerFacet: 1000,
  maxFacetHits: 6,
}

async function main() {
  const { db } = await import("../db")
  const { wines } = await import("../db/schema")

  const rows = await db.select().from(wines)
  const records = rows.map(toRecord)
  const largest = Math.max(
    ...records.map((record) => Buffer.byteLength(JSON.stringify(record)))
  )
  const grapes = new Set(records.flatMap((record) => record._tags))
  console.log(
    `${records.length} wines in the database -> ${records.length} records, ` +
      `${grapes.size} distinct grapes, largest record ${largest} bytes`
  )

  const appId = process.env.ALGOLIA_APP_ID
  const adminKey = process.env.ALGOLIA_WRITE_KEY
  const indexName = process.env.ALGOLIA_INDEX_NAME
  console.log(
    `Target: application ${appId ?? "(ALGOLIA_APP_ID not set)"}, index ${indexName ?? "(ALGOLIA_INDEX_NAME not set)"}` +
      (appId && appId === process.env.NEXT_PUBLIC_ALGOLIA_APPLICATION_ID
        ? " - this is the application the site currently reads"
        : "")
  )
  if (!write) {
    console.log("Dry run: nothing was sent to Algolia. Add --write to sync.")
    return
  }
  if (!appId || !adminKey || !indexName) {
    throw new Error(
      "Set ALGOLIA_APP_ID, ALGOLIA_WRITE_KEY and ALGOLIA_INDEX_NAME in .env.local"
    )
  }

  const { default: algoliasearch } = await import("algoliasearch")
  const index = algoliasearch(appId, adminKey).initIndex(indexName)

  // An index filled by hand has ids this script does not know: saving into it
  // would add every wine a second time.
  const { hits, nbHits } = await index
    .search("", { hitsPerPage: 20, attributesToRetrieve: ["id"] })
    .catch(() => ({ hits: [] as { objectID: string }[], nbHits: 0 }))
  if (hits.some((hit) => !/^\d+$/.test(hit.objectID))) {
    throw new Error(
      `Index ${indexName} already holds ${nbHits} records with other ids. Use an empty index.`
    )
  }

  await index.setSettings(SETTINGS).wait()
  await index.saveObjects(records).wait()
  console.log(`Saved ${records.length} records to ${indexName}`)
}

if (process.argv[1]?.endsWith("algolia-sync.ts")) {
  main().catch((error) => {
    console.error(error.message ?? error)
    process.exit(1)
  })
}

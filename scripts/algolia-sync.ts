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
 *
 * The sort orders of the explore page (lib/search-sorts.ts) are replicas of
 * the index: copies Algolia keeps in step with it, each sorted its own way.
 * The script declares them and sets their order; it never writes records to
 * them directly.
 */
import { config } from "dotenv"

import { SORTS } from "../lib/search-sorts"
import {
  AWARDS,
  parseScore,
  wineAwards,
  wineRating,
  type ScoreKey,
} from "../lib/wine-facts"
import { foodGroups } from "../lib/wine-tags"

config({ path: ".env.local" })

const write = process.argv.includes("--write")

/**
 * Rating used to order results: the average pulled towards a typical score
 * when few critics rated the wine, so one perfect award does not outrank
 * several very high scores. Null when no critic scored it.
 */
export function rankScore(wine: Record<string, unknown>): number | null {
  const TYPICAL = 85
  const WEIGHT = 2
  const scores = wineAwards(wine).map((a) => (a.score / a.max) * 100)
  if (scores.length === 0) return null
  const total = scores.reduce((sum, score) => sum + score, 0)
  const weighted = (total + TYPICAL * WEIGHT) / (scores.length + WEIGHT)
  return Math.round(weighted * 10) / 10
}

/**
 * Record shape: the same fields the search UI already reads from a hit.
 * `foods` are the foods of the wine's pairing; the record carries the groups
 * they fall under rather than the foods themselves.
 */
export function toRecord(
  wine: Record<string, unknown>,
  foods: readonly (string | null)[] = []
) {
  const text = (key: string) => (wine[key] as string | null) ?? ""
  const year = Number(wine.year)
  const rating = wineRating(wine)
  const rank = rankScore(wine)
  const hasYear = Boolean(wine.year) && Number.isInteger(year)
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
    // Taste tags, for the "Find your wine" quiz and its explore filters. An
    // untagged wine has none, so it simply never matches those filters.
    ...(wine.body ? { body: text("body") } : {}),
    ...(wine.sweetness ? { sweetness: text("sweetness") } : {}),
    aromas: (wine.aromas as string[] | null | undefined) ?? [],
    food_groups: foodGroups(foods),
    ...(Object.fromEntries(
      AWARDS.map((award) => [
        award.key,
        parseScore(wine[award.key], award.max) ?? "",
      ])
    ) as Record<ScoreKey, number | "">),
    // The average shown on the cards, for the "Critic rating" filter. Left
    // out when no critic scored the wine.
    ...(rating && { rating: rating.score }),
    ...(rank !== null && { rank }),
    // Sort keys for the vintage orders; wines without a year come last in both.
    sort_newest: hasYear ? year : 0,
    sort_oldest: hasYear ? year : 9999,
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
  // The checkbox filters of the explore page; `searchable` powers their search boxes.
  attributesForFaceting: [
    "type",
    "searchable(country)",
    "searchable(region)",
    "searchable(_tags)",
    "searchable(producer)",
    "searchable(classification)",
    "year",
    "body",
    "sweetness",
    "aromas",
    "food_groups",
  ],
  // Best rated first, by the weighted rating; the plain average shown on the
  // cards breaks ties. Wines no critic scored come last.
  customRanking: ["desc(rank)", "desc(rating)"],
  maxValuesPerFacet: 1000,
  maxFacetHits: 6,
}

/** Algolia's default ranking criteria, in order. */
const DEFAULT_RANKING = [
  "typo",
  "geo",
  "words",
  "filters",
  "proximity",
  "attribute",
  "exact",
  "custom",
]

async function main() {
  const { db } = await import("../db")
  const { pairings, wines } = await import("../db/schema")

  const rows = await db.select().from(wines)
  const foods = new Map(
    (await db.select().from(pairings)).map((pairing) => [
      pairing.id,
      [
        pairing.food_1,
        pairing.food_2,
        pairing.food_3,
        pairing.food_4,
        pairing.food_5,
      ],
    ])
  )
  const records = rows.map((wine) =>
    toRecord(wine, foods.get(wine.pairing_id ?? -1))
  )
  const tagged = records.filter((record) => record.body).length
  const largest = Math.max(
    ...records.map((record) => Buffer.byteLength(JSON.stringify(record)))
  )
  const grapes = new Set(records.flatMap((record) => record._tags))
  console.log(
    `${records.length} wines in the database -> ${records.length} records, ` +
      `${grapes.size} distinct grapes, ${tagged} with taste tags, ` +
      `largest record ${largest} bytes`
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
  const client = algoliasearch(appId, adminKey)
  const index = client.initIndex(indexName)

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

  const replicas = SORTS.filter((sort) => sort.sortBy !== null)
  await index
    .setSettings(
      {
        ...SETTINGS,
        replicas: replicas.map((sort) => indexName + sort.suffix),
      },
      { forwardToReplicas: true }
    )
    .wait()
  // A replica sorts by its own attribute first, then by the usual criteria.
  for (const sort of replicas) {
    await client
      .initIndex(indexName + sort.suffix)
      .setSettings({ ranking: [sort.sortBy, ...DEFAULT_RANKING] })
      .wait()
  }
  await index.saveObjects(records).wait()
  console.log(
    `Saved ${records.length} records to ${indexName} ` +
      `(+ ${replicas.length} sorted copies: ${replicas.map((sort) => sort.key).join(", ")})`
  )
}

if (process.argv[1]?.endsWith("algolia-sync.ts")) {
  main().catch((error) => {
    console.error(error.message ?? error)
    process.exit(1)
  })
}

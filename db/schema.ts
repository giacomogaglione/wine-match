import { index, integer, pgTable, text } from "drizzle-orm/pg-core"

// Column names are snake_case on purpose: they match the Algolia records the
// search UI already renders, so a wine from the database and a search hit have
// the same shape.

export const wines = pgTable(
  "wines",
  {
    id: integer().primaryKey(),
    slug: text().notNull().unique(),
    name: text().notNull(),
    type: text(),
    year: text(),
    image: text(),
    classification: text(),
    vine: text(),
    // Comma-separated grape names (Algolia facet `_tags`)
    grapes: text(),

    producer: text(),
    producer_slug: text(),
    region: text(),
    region_slug: text(),
    country: text(),
    country_slug: text(),
    country_flag: text(),

    veronelli_score: text(),
    wine_enthusiast_score: text(),
    luca_maroni_score: text(),
    james_suckling_score: text(),
    gambero_rosso_score: text(),
    bibenda_score: text(),
    wine_spectator_score: text(),
    robert_parker_score: text(),
    slowine_score: text(),
    vitae_ais_score: text(),

    // Detail fields shown on the wine and compare pages. Recovered from the
    // 2023 static build of the site (see scripts/seed.ts).
    desc_short: text(),
    desc_long: text(),
    colour: text(),
    scent: text(),
    taste: text(),
    alcohol: text(),
    bottle_size: text(),
    serving_temp: text(),
    glass: text(),
    aging: text(),
    vinification: text(),
    vineyards: text(),
    production_philosophy: text(),
    note: text(),
    pairing_id: integer(),
  },
  (t) => [
    index("wines_producer_slug_idx").on(t.producer_slug),
    index("wines_region_slug_idx").on(t.region_slug),
    index("wines_country_slug_idx").on(t.country_slug),
  ]
)

export const producers = pgTable("producers", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  image: text(),
  region: text(),
  region_slug: text(),
  country: text(),
  country_slug: text(),
  country_flag: text(),
  count_wines: integer().notNull().default(0),

  // Recovered from the 2023 static build of the site (see scripts/seed.ts).
  subtitle: text(),
  desc: text(),
  main_wines: text(),
  foundation_year: text(),
  hectares: text(),
  grapes_own: text(),
  production_yearly: text(),
  enologist: text(),
  address: text(),
})

/** Foods that go well with a wine; many wines share one pairing. */
export const pairings = pgTable("pairings", {
  id: integer().primaryKey(),
  food_1: text(),
  food_2: text(),
  food_3: text(),
  food_4: text(),
  food_5: text(),
})

export const regions = pgTable("regions", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  country: text(),
  country_slug: text(),
  country_flag: text(),
  count_wines: integer().notNull().default(0),
})

export const countries = pgTable("countries", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  flag: text(),
  count_regions: integer().notNull().default(0),
  count_wines: integer().notNull().default(0),
})

export type Wine = typeof wines.$inferSelect
export type Producer = typeof producers.$inferSelect
export type Pairing = typeof pairings.$inferSelect
export type Region = typeof regions.$inferSelect
export type Country = typeof countries.$inferSelect

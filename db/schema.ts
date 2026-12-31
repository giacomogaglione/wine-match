import { sql } from "drizzle-orm"
import {
  check,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgSchema,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core"

import type { WineProfile } from "../lib/wine-profile"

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

    // Taste tags behind the "Find your wine" quiz and the explore filters:
    // values of BODIES, SWEETNESSES and AROMAS in lib/wine-tags.ts, read from
    // the tasting text by scripts/tag-wines.ts. Null or empty when unknown.
    body: text(),
    sweetness: text(),
    aromas: text()
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),

    // How marked each taste and aroma is, 0 to 5 (see lib/wine-profile.ts).
    profile: jsonb().$type<WineProfile>(),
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

/**
 * The users table of Neon's managed auth. Neon creates and upgrades it; it is
 * declared here only so our tables can reference it, and drizzle-kit is told
 * to leave the `neon_auth` schema alone (see drizzle.config.ts).
 */
export const authUsers = pgSchema("neon_auth").table("user", {
  id: uuid().primaryKey(),
})

/** Wines a user marked with the heart. */
export const favourites = pgTable(
  "favourites",
  {
    user_id: uuid()
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    wine_id: integer()
      .notNull()
      .references(() => wines.id, { onDelete: "cascade" }),
    created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.user_id, t.wine_id] })]
)

/** Bottles a user owns. One row per wine; more bottles raise `quantity`. */
export const cellarEntries = pgTable(
  "cellar_entries",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    user_id: uuid()
      .notNull()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    wine_id: integer()
      .notNull()
      .references(() => wines.id, { onDelete: "cascade" }),
    quantity: integer().notNull().default(1),
    // One of BOTTLE_SIZES in lib/cellar.ts, e.g. "75cl".
    bottle_size: text(),
    // The year on the bottle, when it differs from or is missing on the wine.
    vintage: integer(),
    // Per bottle, in euro.
    purchase_price: numeric({ precision: 10, scale: 2 }),
    purchase_date: date(),
    purchase_place: text(),
    // Where the bottles are kept: a cellar name, rack or shelf.
    location: text(),
    tags: text()
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    note: text(),
    created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updated_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique("cellar_entries_user_wine_key").on(t.user_id, t.wine_id),
    check("cellar_entries_quantity_check", sql`${t.quantity} > 0`),
  ]
)

export type Wine = typeof wines.$inferSelect
export type CellarEntry = typeof cellarEntries.$inferSelect
export type Producer = typeof producers.$inferSelect
export type Pairing = typeof pairings.$inferSelect
export type Region = typeof regions.$inferSelect
export type Country = typeof countries.$inferSelect

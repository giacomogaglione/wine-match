import type { Country, Producer, Region, Wine } from "@/db/schema"
import type { ScoreKey } from "@/lib/wine-facts"

export type { Country, Producer, Region, Wine }

/**
 * The fields a wine card needs. Database rows, Algolia search hits and the
 * items in the compare list all satisfy it.
 */
export type WineSummary = { id: number } & Partial<
  Pick<
    Wine,
    | "slug"
    | "name"
    | "type"
    | "year"
    | "image"
    | "producer"
    | "producer_slug"
    | "region"
    | "region_slug"
    | "country"
    | "country_slug"
    | "country_flag"
  >
> &
  // Search hits carry scores as numbers or "", database rows as text.
  Partial<Record<ScoreKey, string | number | null>>

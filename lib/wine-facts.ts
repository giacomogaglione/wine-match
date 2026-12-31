import type { Wine } from "@/db/schema"

type Facts = Partial<Wine>
type Fact = {
  label: string
  content: (wine: Facts) => string | null | undefined
}

export const MainSection: Fact[] = [
  { label: "Year", content: (wine) => wine.year },
  { label: "Region", content: (wine) => wine.region },
  { label: "Producer", content: (wine) => wine.producer },
  { label: "Category", content: (wine) => wine.type },
  { label: "Grapes", content: (wine) => wine.vine },
  { label: "Classification", content: (wine) => wine.classification },
  { label: "Alcohol", content: (wine) => wine.alcohol },
  { label: "Vinification", content: (wine) => wine.vinification },
  { label: "Aging", content: (wine) => wine.aging },
  {
    label: "Production philosophy",
    content: (wine) => wine.production_philosophy,
  },
  { label: "Vineyards", content: (wine) => wine.vineyards },
  { label: "Note", content: (wine) => wine.note },
]

export const OrganolepticSection: Fact[] = [
  { label: "Colour", content: (wine) => wine.colour },
  { label: "Taste", content: (wine) => wine.taste },
  { label: "Scent", content: (wine) => wine.scent },
]

export const EnjoySection: Fact[] = [
  { label: "Bottle size", content: (wine) => wine.bottle_size },
  { label: "Serving temp.", content: (wine) => wine.serving_temp },
  { label: "Glass", content: (wine) => wine.glass },
]

/** Facts of a section that actually have a value for this wine. */
export function presentFacts(section: Fact[], wine: Facts) {
  return section.flatMap((fact) => {
    const value = fact.content(wine)
    return value ? [{ label: fact.label, value }] : []
  })
}

export type ScoreKey = Extract<keyof Wine, `${string}_score`>

export const AWARDS: {
  label: string
  name: string
  key: ScoreKey
  max: number
}[] = [
  { label: "VR", name: "Veronelli", key: "veronelli_score", max: 100 },
  {
    label: "WE",
    name: "Wine Enthusiast",
    key: "wine_enthusiast_score",
    max: 100,
  },
  { label: "LM", name: "Luca Maroni", key: "luca_maroni_score", max: 100 },
  {
    label: "JS",
    name: "James Suckling",
    key: "james_suckling_score",
    max: 100,
  },
  { label: "GR", name: "Gambero Rosso", key: "gambero_rosso_score", max: 3 },
  { label: "Bi", name: "Bibenda", key: "bibenda_score", max: 5 },
  {
    label: "WS",
    name: "Wine Spectator",
    key: "wine_spectator_score",
    max: 100,
  },
  { label: "RP", name: "Robert Parker", key: "robert_parker_score", max: 100 },
  { label: "SW", name: "Slowine", key: "slowine_score", max: 5 },
  { label: "VA", name: "Vitae Ais", key: "vitae_ais_score", max: 5 },
]

/**
 * A score as a number, or null when it is missing or not a valid score on
 * its scale. The source data has a few years ("2019") and stray text in score
 * fields; those are treated as missing.
 */
export function parseScore(value: unknown, max: number): number | null {
  if (value === null || value === undefined || value === "") return null
  const score = Number(value)
  if (!Number.isFinite(score) || score <= 0 || score > max) return null
  return score
}

/** The awards a wine actually has, in display order. */
export function wineAwards(wine: Partial<Record<ScoreKey, unknown>>) {
  return AWARDS.flatMap((award) => {
    const score = parseScore(wine[award.key], award.max)
    return score === null ? [] : [{ ...award, score }]
  })
}

/**
 * One headline rating for a wine: the mean of its critic scores, each put on
 * a 0-100 scale. Null when no critic has scored it.
 */
export function wineRating(wine: Partial<Record<ScoreKey, unknown>>) {
  const awards = wineAwards(wine)
  if (awards.length === 0) return null
  const total = awards.reduce((sum, a) => sum + (a.score / a.max) * 100, 0)
  return { score: Math.round(total / awards.length), critics: awards.length }
}

const TYPE_COLORS: Record<string, string> = {
  red: "bg-wine-red",
  white: "bg-wine-white",
  rosé: "bg-wine-rose",
  rose: "bg-wine-rose",
  dessert: "bg-wine-dessert",
  sparkling: "bg-wine-sparkling",
  fortified: "bg-wine-fortified",
}

/** Tailwind class for the colour dot of a wine type. */
export function wineTypeColor(type: string | null | undefined): string {
  return TYPE_COLORS[type?.toLowerCase() ?? ""] ?? "bg-muted-foreground"
}

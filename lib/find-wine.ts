/**
 * The "Find your wine" quiz: its questions, and how answers become a search.
 * Everything here is plain logic; the home page section that shows it is
 * components/find-wine/find-wine.tsx.
 */
import { AROMAS, BODIES, FOOD_GROUPS, SWEETNESSES } from "@/lib/wine-tags"

const KEYS = ["type", "body", "sweetness", "aroma", "food"] as const
export type AnswerKey = (typeof KEYS)[number]
/** One value per question; a skipped question has no entry. */
export type Answers = Partial<Record<AnswerKey, string>>

export type Question = {
  key: AnswerKey
  title: string
  /** Lower-case name used in "we left out your … choice". */
  name: string
  options: readonly string[]
}

const QUESTIONS: Question[] = [
  {
    key: "type",
    title: "What kind of wine?",
    name: "type",
    options: ["Red", "White", "Rosé", "Sparkling", "Dessert", "Fortified"],
  },
  {
    key: "body",
    title: "How full should it feel?",
    name: "body",
    options: BODIES,
  },
  {
    key: "sweetness",
    title: "Dry or sweet?",
    name: "sweetness",
    options: SWEETNESSES,
  },
  {
    key: "aroma",
    title: "Which aromas do you like?",
    name: "aroma",
    options: AROMAS,
  },
  {
    key: "food",
    title: "What are you eating?",
    name: "food",
    options: FOOD_GROUPS.map((group) => group.label),
  },
]

/** Dessert and fortified wines are sweet, so asking would only empty the results. */
const ALWAYS_SWEET = ["Dessert", "Fortified"]

/** The questions to ask, given the answers so far. */
export function questionsFor(answers: Answers): Question[] {
  return QUESTIONS.filter(
    (question) =>
      question.key !== "sweetness" || !ALWAYS_SWEET.includes(answers.type ?? "")
  )
}

export function questionName(key: AnswerKey): string {
  return QUESTIONS.find((question) => question.key === key)!.name
}

/** Index attribute and explore-page URL parameter of each answer. */
const FIELDS: Record<AnswerKey, { attribute: string; param: string }> = {
  type: { attribute: "type", param: "types" },
  body: { attribute: "body", param: "body" },
  sweetness: { attribute: "sweetness", param: "sweetness" },
  aroma: { attribute: "aromas", param: "aromas" },
  food: { attribute: "food_groups", param: "food" },
}

/** Algolia `facetFilters` for the answers given: all of them must hold. */
export function toFacetFilters(answers: Answers): string[] {
  return KEYS.flatMap((key) =>
    answers[key] ? [`${FIELDS[key].attribute}:${answers[key]}`] : []
  )
}

/** The explore page showing every wine that matches the answers. */
export function exploreHref(answers: Answers): string {
  const query = KEYS.flatMap((key) =>
    answers[key]
      ? [`${FIELDS[key].param}=${encodeURIComponent(answers[key])}`]
      : []
  ).join("&")
  return query ? `/explore?${query}` : "/explore"
}

/** Fewer matches than this and the least important answer is left out. */
export const MIN_WINES = 3
/** How many wines the quiz shows. */
export const MAX_WINES = 4

/**
 * Answers are given up in this order when too few wines match. The type is
 * never given up: a red is not an answer to someone who asked for a white.
 */
const DROP_ORDER: AnswerKey[] = ["aroma", "food", "body", "sweetness"]

export type Search<T> = (facetFilters: string[]) => Promise<T[]>

export type Result<T> = {
  wines: T[]
  /** The answers the wines actually match. */
  answers: Answers
  /** The answers left out to get there, in the order they were dropped. */
  dropped: AnswerKey[]
}

/**
 * The best-rated wines for the answers. `search` returns the top wines for a
 * set of filters, best first (the index's own order).
 */
export async function findWines<T>(
  search: Search<T>,
  answers: Answers
): Promise<Result<T>> {
  let current = { ...answers }
  const dropped: AnswerKey[] = []
  const toDrop = DROP_ORDER.filter((key) => answers[key])

  for (;;) {
    const wines = await search(toFacetFilters(current))
    const next = toDrop.shift()
    if (wines.length >= MIN_WINES || !next) {
      return { wines, answers: current, dropped }
    }
    current = { ...current }
    delete current[next]
    dropped.push(next)
  }
}

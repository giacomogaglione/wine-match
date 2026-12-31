/**
 * The taste tags of a wine: the fixed lists behind the "Find your wine" quiz
 * and the matching filters of the explore page. The values are stored as
 * written here, so they double as the labels the filters show.
 *
 * Body, sweetness and aromas are read from each wine's tasting text once
 * (scripts/tag-wines.ts). Food groups need no reading: they follow from the
 * wine's pairing, which uses a fixed list of foods.
 */

export const BODIES = ["Light", "Medium", "Full"] as const
export const SWEETNESSES = ["Dry", "Sweet"] as const
export const AROMAS = [
  "Fruity",
  "Floral",
  "Spicy",
  "Mineral",
  "Herbal",
  // Oak, vanilla, nuts, bread crust.
  "Toasty",
] as const

/** A wine carries at most this many aromas: its most marked ones. */
export const MAX_AROMAS = 2

export type Body = (typeof BODIES)[number]
export type Sweetness = (typeof SWEETNESSES)[number]
export type Aroma = (typeof AROMAS)[number]

/** Each food of the `pairings` table, under the groups the quiz offers. */
export const FOOD_GROUPS = [
  {
    label: "Red meat & game",
    foods: ["Roast and grilled meat", "Stewed red meat", "Game"],
  },
  { label: "White meat", foods: ["White meat"] },
  {
    label: "Cured meats & aperitif",
    foods: ["Cold cuts and cured meats", "Snack", "Pizza"],
  },
  {
    label: "Fish & seafood",
    foods: [
      "Fish appetizers",
      "Fish and steam crustaceans",
      "Grilled fish",
      "Smoked fish",
      "Fish tartare",
      "Sushi and sashimi",
      "Stewed fish",
      "Fish fry",
      "Fish soup without tomato",
      "Fish soup with tomato",
    ],
  },
  {
    label: "Pasta & risotto",
    foods: [
      "Pasta meat sauce",
      "Pasta with white fish",
      "Pasta with fish with tomato",
      "Vegetable sauce pasta",
      "Risotto with meat",
      "Risotto with seafood",
      "Risotto with vegetables",
      "Mushroom risotto",
    ],
  },
  {
    label: "Vegetarian",
    foods: [
      "Vegetable sauce pasta",
      "Risotto with vegetables",
      "Mushroom risotto",
      "Eggs and savory cakes",
    ],
  },
  {
    label: "Cheese",
    // "Herbal cheeses" is how the data names blue cheeses.
    foods: ["Seasoned cheeses", "Fresh cheeses", "Herbal cheeses"],
  },
  {
    label: "Dessert & chocolate",
    foods: [
      "Dry pastry or cream",
      "Dark chocolate",
      "Milk chocolate",
      "Fruit and cream cakes",
      "Desserts",
      "Spoon desserts",
      "Panettone and pandoro",
    ],
  },
] as const

export type FoodGroup = (typeof FOOD_GROUPS)[number]["label"]

/** The groups a wine's pairing foods fall under, in the order of FOOD_GROUPS. */
export function foodGroups(
  foods: readonly (string | null | undefined)[]
): FoodGroup[] {
  return FOOD_GROUPS.filter((group) =>
    (group.foods as readonly string[]).some((food) => foods.includes(food))
  ).map((group) => group.label)
}

export type WineTags = {
  id: number
  /** Null when the wine has no tasting text and its kind does not settle it. */
  body: Body | null
  sweetness: Sweetness | null
  aromas: Aroma[]
}

const oneOf = <T extends string>(
  list: readonly T[],
  value: unknown
): value is T =>
  typeof value === "string" && (list as readonly string[]).includes(value)

/** Checks one entry of a tags file. Throws naming the field that is wrong. */
export function parseTags(raw: unknown): WineTags {
  const entry = (raw ?? {}) as Record<string, unknown>
  const { id, body = null, sweetness = null, aromas = [] } = entry
  if (!Number.isInteger(id)) {
    throw new Error(`id must be a whole number, got ${JSON.stringify(id)}`)
  }
  const fail = (field: string, value: unknown) =>
    new Error(`wine ${id}: ${field} is not valid: ${JSON.stringify(value)}`)

  if (body !== null && !oneOf(BODIES, body)) throw fail("body", body)
  if (sweetness !== null && !oneOf(SWEETNESSES, sweetness)) {
    throw fail("sweetness", sweetness)
  }
  if (
    !Array.isArray(aromas) ||
    aromas.length > MAX_AROMAS ||
    new Set(aromas).size !== aromas.length ||
    !aromas.every((aroma) => oneOf(AROMAS, aroma))
  ) {
    throw fail("aromas", aromas)
  }
  return { id: id as number, body, sweetness, aromas: aromas as Aroma[] }
}

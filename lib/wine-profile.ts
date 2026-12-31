/**
 * The tasting profile of a wine: how marked each taste and aroma is, from 0
 * (absent) to 5 (most pronounced). Stored on the wine as one JSON value, with
 * only the characteristics that were rated.
 */

/** Every characteristic a profile can hold, in the order the page shows them. */
export const PROFILE_GROUPS = [
  {
    key: "taste",
    label: "Taste",
    marks: [
      "Sweetness",
      "Acidity",
      "Salinity",
      "Minerality",
      "Tannins",
      "Body",
      "Alcohol",
      "Length",
    ],
  },
  {
    key: "aroma",
    label: "Aroma",
    marks: [
      "Intensity",
      "Complexity",
      "Aromatic",
      "Flower",
      "Fruity",
      "Spicy",
      "Herbs",
    ],
  },
] as const

export const MAX_MARK = 5

type GroupKey = (typeof PROFILE_GROUPS)[number]["key"]

export type WineProfile = Partial<Record<GroupKey, Record<string, number>>>

/** A mark on the 0-5 scale, or null when missing or off the scale ("43/5"). */
export function parseMark(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null
  const mark = Number(value)
  return Number.isInteger(mark) && mark >= 0 && mark <= MAX_MARK ? mark : null
}

/** The groups a wine has marks for, in display order. Unknown names are left out. */
export function presentProfile(profile: WineProfile | null | undefined) {
  return PROFILE_GROUPS.map((group) => ({
    key: group.key,
    label: group.label,
    marks: group.marks.flatMap((label) => {
      const mark = parseMark(profile?.[group.key]?.[label])
      return mark === null ? [] : [{ label, mark }]
    }),
  })).filter((group) => group.marks.length > 0)
}

export type ProfileEntry = { id: number; slug: string; profile: WineProfile }

/** Checks one entry of a profiles file. Throws naming what is wrong. */
export function parseProfileEntry(raw: unknown): ProfileEntry {
  const { id, slug, profile } = (raw ?? {}) as Record<string, unknown>
  if (!Number.isInteger(id)) {
    throw new Error(`id must be a whole number, got ${JSON.stringify(id)}`)
  }
  const fail = (reason: string) => new Error(`wine ${id}: ${reason}`)
  if (typeof slug !== "string" || !slug) throw fail("slug is missing")

  const checked: WineProfile = {}
  for (const [key, marks] of Object.entries(profile ?? {})) {
    const group = PROFILE_GROUPS.find((g) => g.key === key)
    if (!group) throw fail(`unknown group ${JSON.stringify(key)}`)
    for (const [label, value] of Object.entries(marks ?? {})) {
      if (!(group.marks as readonly string[]).includes(label)) {
        throw fail(`unknown ${key} mark ${JSON.stringify(label)}`)
      }
      const mark = parseMark(value)
      if (mark === null) {
        throw fail(`${label} is not 0 to 5: ${JSON.stringify(value)}`)
      }
      checked[group.key] = { ...checked[group.key], [label]: mark }
    }
  }
  if (Object.keys(checked).length === 0) throw fail("no marks")
  return { id: id as number, slug, profile: checked }
}

/** A cellar entry as the browser sees it. Only `quantity` is required. */
export type CellarItem = {
  wine_id: number
  quantity: number
  /** A `value` of BOTTLE_SIZES. */
  bottle_size: string | null
  vintage: number | null
  /** Per bottle, in euro, as typed: "24.50". */
  purchase_price: string | null
  /** ISO date, "2026-12-31". */
  purchase_date: string | null
  purchase_place: string | null
  /** Where the bottles are kept: a cellar name, rack or shelf. */
  location: string | null
  tags: string[]
  note: string | null
}

export type CellarInput = Omit<CellarItem, "wine_id">

export const BOTTLE_SIZES = [
  { value: "37.5cl", label: "Half 37.5cl" },
  { value: "50cl", label: "50cl" },
  { value: "75cl", label: "Standard 75cl" },
  { value: "100cl", label: "Litre 1L" },
  { value: "150cl", label: "Magnum 1.5L" },
  { value: "300cl", label: "Double magnum 3L" },
  { value: "600cl", label: "Imperial 6L" },
] as const

export const bottleSizeLabel = (value: string | null | undefined) =>
  BOTTLE_SIZES.find((size) => size.value === value)?.label ?? null

export const MAX_QUANTITY = 9999
export const MAX_NOTE_LENGTH = 1000
export const MAX_TEXT_LENGTH = 80
export const MAX_TAGS = 10
export const MAX_TAG_LENGTH = 30
export const MIN_VINTAGE = 1900

type Parsed = { ok: true; value: CellarInput } | { ok: false; error: string }

const blank = (value: unknown) =>
  value === null || value === undefined || String(value).trim() === ""

/** The year a wine's `year` text names, if it is a plain year. */
export function vintageOf(year: string | null | undefined): number | null {
  return year && /^\d{4}$/.test(year.trim()) ? Number(year.trim()) : null
}

/** Splits "gift, to age" into tags: trimmed, no repeats, no empty ones. */
export function parseTags(raw: unknown): string[] {
  const parts = Array.isArray(raw) ? raw : String(raw ?? "").split(",")
  const tags: string[] = []
  for (const part of parts) {
    const tag = String(part).trim().replace(/\s+/g, " ")
    if (!tag) continue
    if (tags.some((known) => known.toLowerCase() === tag.toLowerCase()))
      continue
    tags.push(tag)
  }
  return tags
}

/** Checks what the cellar form sent. Used by the server action. */
export function parseCellarInput(raw: {
  [key in keyof CellarInput]?: unknown
}): Parsed {
  const fail = (error: string): Parsed => ({ ok: false, error })

  const quantity = Number(raw.quantity)
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
    return fail("Bottles must be a whole number, 1 or more.")
  }

  let bottle_size: string | null = null
  if (!blank(raw.bottle_size)) {
    bottle_size = String(raw.bottle_size)
    if (!bottleSizeLabel(bottle_size)) return fail("Unknown bottle size.")
  }

  let vintage: number | null = null
  if (!blank(raw.vintage)) {
    vintage = Number(raw.vintage)
    const latest = new Date().getFullYear() + 1
    if (
      !Number.isInteger(vintage) ||
      vintage < MIN_VINTAGE ||
      vintage > latest
    ) {
      return fail(
        `Vintage must be a year between ${MIN_VINTAGE} and ${latest}.`
      )
    }
  }

  let purchase_price: string | null = null
  if (!blank(raw.purchase_price)) {
    // Accept a comma as the decimal separator.
    const text = String(raw.purchase_price).trim().replace(",", ".")
    if (!/^\d{1,8}(\.\d{1,2})?$/.test(text)) {
      return fail("Price must be a number such as 24.50.")
    }
    purchase_price = Number(text).toFixed(2)
  }

  let purchase_date: string | null = null
  if (!blank(raw.purchase_date)) {
    const text = String(raw.purchase_date).trim()
    const time = Date.parse(`${text}T00:00:00Z`)
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(text) ||
      Number.isNaN(time) ||
      new Date(time).toISOString().slice(0, 10) !== text
    ) {
      return fail("Purchase date is not a valid date.")
    }
    purchase_date = text
  }

  const shortText = (value: unknown, label: string) => {
    if (blank(value)) return null
    const text = String(value).trim()
    if (text.length > MAX_TEXT_LENGTH) {
      throw new Error(`${label} can be up to ${MAX_TEXT_LENGTH} characters.`)
    }
    return text
  }
  let purchase_place: string | null
  let location: string | null
  try {
    purchase_place = shortText(raw.purchase_place, "Purchase place")
    location = shortText(raw.location, "Cellar location")
  } catch (error) {
    return fail((error as Error).message)
  }

  const tags = parseTags(raw.tags)
  if (tags.length > MAX_TAGS) return fail(`Up to ${MAX_TAGS} tags.`)
  if (tags.some((tag) => tag.length > MAX_TAG_LENGTH)) {
    return fail(`A tag can be up to ${MAX_TAG_LENGTH} characters.`)
  }

  let note: string | null = null
  if (!blank(raw.note)) {
    note = String(raw.note).trim()
    if (note.length > MAX_NOTE_LENGTH) {
      return fail(`Note can be up to ${MAX_NOTE_LENGTH} characters.`)
    }
  }

  return {
    ok: true,
    value: {
      quantity,
      bottle_size,
      vintage,
      purchase_price,
      purchase_date,
      purchase_place,
      location,
      tags,
      note,
    },
  }
}

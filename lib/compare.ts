/** Most wines that fit side by side on the compare page. */
export const MAX_COMPARE = 4

/** Wine ids from the `ids` query parameter: positive, unique, capped. */
export function parseCompareIds(
  value: string | string[] | undefined
): number[] {
  const raw = Array.isArray(value) ? value.join(",") : (value ?? "")
  const ids: number[] = []

  for (const part of raw.split(",")) {
    const id = Number(part.trim())
    if (Number.isInteger(id) && id > 0 && !ids.includes(id)) ids.push(id)
    if (ids.length === MAX_COMPARE) break
  }

  return ids
}

export function compareHref(ids: number[]): string {
  return ids.length > 0 ? `/compare?ids=${ids.join(",")}` : "/compare"
}

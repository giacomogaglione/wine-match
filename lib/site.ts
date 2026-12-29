export const SITE_NAME = "Wine Match"
export const SITE_URL = "https://wine-match.vercel.app"

export const SITE_DESCRIPTION =
  "Search, explore and compare more than 8,000 wines by critic scores, grape, region and producer."

/** Absolute URL for a path on the site. */
export function absoluteUrl(path = "/") {
  return new URL(path, SITE_URL).toString()
}

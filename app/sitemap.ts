import type { MetadataRoute } from "next"
import {
  getAllProducerSlugs,
  getAllWineSlugs,
  getCountries,
  getRegions,
} from "@/lib/queries"
import { absoluteUrl } from "@/lib/site"
import { hasVintageChart } from "@/lib/vintage-charts"

// Rebuilt at most once a day.
export const revalidate = 86400

const path = (prefix: string, slug: string) =>
  absoluteUrl(`${prefix}/${encodeURIComponent(slug)}`)

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [wines, producers, regions, countries] = await Promise.all([
    getAllWineSlugs(),
    getAllProducerSlugs(),
    getRegions(),
    getCountries(),
  ])

  return [
    { url: absoluteUrl("/"), priority: 1 },
    { url: absoluteUrl("/explore"), priority: 0.9 },
    { url: absoluteUrl("/countries"), priority: 0.7 },
    { url: absoluteUrl("/regions"), priority: 0.7 },
    { url: absoluteUrl("/producers"), priority: 0.7 },
    { url: absoluteUrl("/vintages"), priority: 0.7 },
    ...countries.map((c) => ({
      url: path("/countries", c.slug),
      priority: 0.6,
    })),
    ...regions.map((r) => ({ url: path("/regions", r.slug), priority: 0.6 })),
    ...regions
      .filter((r) => hasVintageChart(r.slug))
      .map((r) => ({
        url: `${path("/regions", r.slug)}/vintages`,
        priority: 0.6,
      })),
    ...producers.map((p) => ({
      url: path("/producers", p.slug),
      priority: 0.5,
    })),
    ...wines.map((w) => ({ url: path("/wines", w.slug), priority: 0.5 })),
  ]
}

import type { Metadata } from "next"
import RegionCard from "@/components/cards/region-card"
import { getRegions } from "@/lib/queries"

export const metadata: Metadata = { title: "Regions" }
export const dynamic = "force-static"

export default async function RegionsPage() {
  const regions = await getRegions()

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {regions.map((region) => (
        <RegionCard key={region.id} region={region} />
      ))}
    </div>
  )
}

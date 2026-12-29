import RegionCard from "@/components/cards/region-card"
import { getRegions } from "@/lib/queries"

export default function Regions({ regions }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {regions.map((region) => (
        <RegionCard key={region.id} region={region} />
      ))}
    </div>
  )
}

export const getStaticProps = async () => {
  return {
    props: { regions: await getRegions() },
  }
}

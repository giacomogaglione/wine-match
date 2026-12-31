import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { ExploreSearch } from "@/components/search/explore-search"

export const metadata: Metadata = {
  title: "Explore wines",
  description:
    "Search more than 16,000 wines and filter by type, critic rating, country, region, denomination, grape, vintage or producer.",
}

export default function ExplorePage() {
  return (
    <>
      <PageHeader
        title="Explore wines"
        description="Search the whole directory and narrow it down by type, critic rating, country, region, denomination, grape, vintage or producer."
      />
      <ExploreSearch />
    </>
  )
}

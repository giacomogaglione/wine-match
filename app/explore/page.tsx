import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { ExploreSearch } from "@/components/search/explore-search"

export const metadata: Metadata = {
  title: "Explore wines",
  description:
    "Search more than 8,000 wines and filter by type, country, region, grape or producer.",
}

export default function ExplorePage() {
  return (
    <>
      <PageHeader
        title="Explore wines"
        description="Search the whole directory and narrow it down by type, country, region, grape or producer."
      />
      <ExploreSearch />
    </>
  )
}

import type { Metadata } from "next"
import { ExploreSearch } from "@/components/search/explore-search"

export const metadata: Metadata = { title: "Explore Wines" }

export default function ExplorePage() {
  return <ExploreSearch />
}

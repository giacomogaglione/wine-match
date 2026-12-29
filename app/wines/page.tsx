import type { Metadata } from "next"
import { ExploreSearch } from "@/components/search/explore-search"

export const metadata: Metadata = { title: "Wines" }

export default function WinesPage() {
  return <ExploreSearch />
}

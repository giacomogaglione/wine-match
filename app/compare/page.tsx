import type { Metadata } from "next"
import CompareEmpty from "@/components/comparison/compare-empty"
import CompareFromList from "@/components/comparison/compare-from-list"
import Comparison from "@/components/comparison/comparison"
import { PageHeader } from "@/components/page-header"
import { parseCompareIds } from "@/lib/compare"
import { getWinesByIds } from "@/lib/queries"

export const metadata: Metadata = {
  title: "Compare",
  // Every combination of wines is its own URL; keep them out of search results.
  robots: { index: false },
}

type Props = { searchParams: Promise<{ ids?: string | string[] }> }

export default async function ComparePage({ searchParams }: Props) {
  const ids = parseCompareIds((await searchParams).ids)

  // No wines in the URL: fall back to the list saved in this browser.
  if (ids.length === 0) return <CompareFromList />

  const wines = await getWinesByIds(ids)

  if (wines.length < 2) {
    return (
      <CompareEmpty
        title="Pick one more wine"
        description={
          wines.length === 1
            ? `Only ${wines[0].name} is selected. Add at least one more wine to compare them side by side.`
            : "None of the wines in this link could be found."
        }
      />
    )
  }

  return (
    <>
      <PageHeader
        title="Compare"
        description={`${wines.length} wines side by side. Copy this page's link to share the comparison.`}
      />
      <Comparison wines={wines} />
    </>
  )
}

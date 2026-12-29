"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { compareHref } from "@/lib/compare"
import { useCompareList } from "@/store/compare-store"

import CompareEmpty from "./compare-empty"

/**
 * Shown on /compare without ids in the URL: sends the visitor to the
 * comparison of their saved list, or explains what to do when it is too short.
 */
export default function CompareFromList() {
  const router = useRouter()
  const compareList = useCompareList()
  const count = compareList.length

  useEffect(() => {
    if (count > 1) router.replace(compareHref(compareList.map((w) => w.id)))
  }, [count, compareList, router])

  if (count > 1) return null

  return (
    <CompareEmpty
      title={count === 1 ? "Pick one more wine" : "Nothing to compare yet"}
      description={
        count === 1
          ? `You have selected ${compareList[0].name}. Add at least one more wine to compare them side by side.`
          : "Use the Compare button on any wine to add it here, then compare up to four side by side."
      }
    />
  )
}

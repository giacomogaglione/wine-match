"use client"

import Toast from "@/components/ui/toast"
import { useCompareList } from "@/store/compare-store"

/** Nudges the visitor to pick a second wine once they have picked one. */
export default function ToastCompare() {
  const compareList = useCompareList()

  if (compareList.length !== 1) return null

  return (
    <Toast
      title="Almost there!"
      description="Select one more wine to compare"
    />
  )
}

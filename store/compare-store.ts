import { useSyncExternalStore } from "react"
import { MAX_COMPARE } from "@/lib/compare"
import type { WineSummary } from "@/types/types"
import { create } from "zustand"
import { persist } from "zustand/middleware"

/** What the compare list keeps per wine: enough to show it in the navbar. */
export type CompareItem = Pick<WineSummary, "id" | "slug" | "name" | "image">

interface CompareState {
  compareList: CompareItem[]
  addItem: (wine: WineSummary) => void
  removeItem: (wineId: number) => void
}

const toItem = (wine: WineSummary): CompareItem => ({
  id: wine.id,
  slug: wine.slug,
  name: wine.name,
  image: wine.image,
})

/** Drops duplicates and anything without an id, and enforces the limit. */
function sanitize(list: unknown): CompareItem[] {
  if (!Array.isArray(list)) return []
  const items: CompareItem[] = []
  for (const entry of list) {
    if (typeof entry?.id !== "number") continue
    if (items.some((item) => item.id === entry.id)) continue
    items.push(toItem(entry))
    if (items.length === MAX_COMPARE) break
  }
  return items
}

export const useStore = create<CompareState>()(
  persist(
    (set) => ({
      compareList: [],
      addItem: (wine) =>
        set((state) => ({
          compareList: sanitize([...state.compareList, wine]),
        })),
      removeItem: (wineId) =>
        set((state) => ({
          compareList: state.compareList.filter((wine) => wine.id !== wineId),
        })),
    }),
    {
      name: "compareList-storage",
      partialize: (state) => ({ compareList: state.compareList }),
      // Lists saved by older versions could be longer and held whole search
      // hits; clean them up when loading.
      merge: (persisted, current) => ({
        ...current,
        compareList: sanitize(
          (persisted as Partial<CompareState> | undefined)?.compareList
        ),
      }),
    }
  )
)

const EMPTY: CompareItem[] = []
const subscribe = () => () => {}

/**
 * The compare list, safe to render during hydration: it is empty on the
 * server and on the first client render, then the saved list.
 */
export function useCompareList(): CompareItem[] {
  const list = useStore((state) => state.compareList)
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  return hydrated ? list : EMPTY
}

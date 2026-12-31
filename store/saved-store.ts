import type { CellarItem } from "@/lib/cellar"
import { create } from "zustand"

/**
 * The signed-in user's favourites and cellar, loaded once per session so the
 * hearts on statically rendered pages can show their state.
 */
interface SavedState {
  /** The user the lists belong to; null when signed out or not loaded yet. */
  userId: string | null
  favourites: number[]
  cellar: CellarItem[]
  load: (userId: string) => Promise<void>
  clear: () => void
  setFavourite: (wineId: number, favourite: boolean) => void
  setCellarEntry: (entry: CellarItem) => void
  removeCellarEntry: (wineId: number) => void
}

export const useSaved = create<SavedState>()((set, get) => ({
  userId: null,
  favourites: [],
  cellar: [],
  load: async (userId) => {
    if (get().userId === userId) return
    set({ userId, favourites: [], cellar: [] })
    try {
      const response = await fetch("/api/account/saved", { cache: "no-store" })
      if (!response.ok) throw new Error(String(response.status))
      const saved = (await response.json()) as Pick<
        SavedState,
        "favourites" | "cellar"
      >
      // Ignore the answer if the user changed while it was on its way.
      if (get().userId === userId) set(saved)
    } catch {
      // Allow another try on the next page.
      if (get().userId === userId) set({ userId: null })
    }
  },
  clear: () => set({ userId: null, favourites: [], cellar: [] }),
  setFavourite: (wineId, favourite) =>
    set((state) => ({
      favourites: favourite
        ? [...state.favourites.filter((id) => id !== wineId), wineId]
        : state.favourites.filter((id) => id !== wineId),
    })),
  setCellarEntry: (entry) =>
    set((state) => ({
      cellar: [
        ...state.cellar.filter((item) => item.wine_id !== entry.wine_id),
        entry,
      ],
    })),
  removeCellarEntry: (wineId) =>
    set((state) => ({
      cellar: state.cellar.filter((item) => item.wine_id !== wineId),
    })),
}))

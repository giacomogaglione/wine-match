import { db } from "@/db"
import { cellarEntries, favourites, wines } from "@/db/schema"
import { desc, eq } from "drizzle-orm"

import type { CellarItem } from "./cellar"
import { wineCard } from "./queries"

/** A user's favourite wines as cards, newest first. */
export function getFavouriteWines(userId: string) {
  return db
    .select(wineCard)
    .from(favourites)
    .innerJoin(wines, eq(wines.id, favourites.wine_id))
    .where(eq(favourites.user_id, userId))
    .orderBy(desc(favourites.created_at), desc(wines.id))
}

const cellarItem = {
  wine_id: cellarEntries.wine_id,
  quantity: cellarEntries.quantity,
  bottle_size: cellarEntries.bottle_size,
  vintage: cellarEntries.vintage,
  purchase_price: cellarEntries.purchase_price,
  purchase_date: cellarEntries.purchase_date,
  purchase_place: cellarEntries.purchase_place,
  location: cellarEntries.location,
  tags: cellarEntries.tags,
  note: cellarEntries.note,
}

/** A user's cellar with the wine each entry is for, newest first. */
export function getCellar(userId: string) {
  return db
    .select({ entry: cellarItem, wine: wineCard })
    .from(cellarEntries)
    .innerJoin(wines, eq(wines.id, cellarEntries.wine_id))
    .where(eq(cellarEntries.user_id, userId))
    .orderBy(desc(cellarEntries.created_at), desc(cellarEntries.id))
}

/** What the browser needs to mark hearts and cellar buttons. */
export async function getSaved(
  userId: string
): Promise<{ favourites: number[]; cellar: CellarItem[] }> {
  const [favouriteRows, cellar] = await Promise.all([
    db
      .select({ wine_id: favourites.wine_id })
      .from(favourites)
      .where(eq(favourites.user_id, userId)),
    db
      .select(cellarItem)
      .from(cellarEntries)
      .where(eq(cellarEntries.user_id, userId)),
  ])
  return { favourites: favouriteRows.map((row) => row.wine_id), cellar }
}

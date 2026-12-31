"use server"

import { revalidatePath } from "next/cache"
import { db } from "@/db"
import { cellarEntries, favourites, wines } from "@/db/schema"
import { getUser } from "@/lib/auth/server"
import { parseCellarInput, type CellarItem } from "@/lib/cellar"
import { and, eq, sql } from "drizzle-orm"

type Result<T = unknown> =
  ({ ok: true } & T) | { ok: false; error: string; signedOut?: boolean }

const SIGNED_OUT = {
  ok: false,
  error: "Sign in to save wines.",
  signedOut: true,
} as const

const validId = (wineId: unknown): wineId is number =>
  typeof wineId === "number" && Number.isInteger(wineId) && wineId > 0

async function wineExists(wineId: number) {
  const [row] = await db
    .select({ id: wines.id })
    .from(wines)
    .where(eq(wines.id, wineId))
  return Boolean(row)
}

/** Adds or removes a favourite. `favourite` is the state the user wants. */
export async function setFavourite(
  wineId: number,
  favourite: boolean
): Promise<Result> {
  const user = await getUser()
  if (!user) return SIGNED_OUT
  if (!validId(wineId)) return { ok: false, error: "Unknown wine." }

  if (favourite) {
    if (!(await wineExists(wineId)))
      return { ok: false, error: "Unknown wine." }
    await db
      .insert(favourites)
      .values({ user_id: user.id, wine_id: wineId })
      .onConflictDoNothing()
  } else {
    await db
      .delete(favourites)
      .where(
        and(eq(favourites.user_id, user.id), eq(favourites.wine_id, wineId))
      )
  }

  revalidatePath("/account")
  return { ok: true }
}

/** Adds a wine to the cellar, or updates the entry already there. */
export async function saveCellarEntry(
  wineId: number,
  input: unknown
): Promise<Result<{ entry: CellarItem }>> {
  const user = await getUser()
  if (!user) return SIGNED_OUT
  if (!validId(wineId)) return { ok: false, error: "Unknown wine." }

  const parsed = parseCellarInput(
    typeof input === "object" && input !== null ? input : {}
  )
  if (!parsed.ok) return parsed
  if (!(await wineExists(wineId))) return { ok: false, error: "Unknown wine." }

  await db
    .insert(cellarEntries)
    .values({ user_id: user.id, wine_id: wineId, ...parsed.value })
    .onConflictDoUpdate({
      target: [cellarEntries.user_id, cellarEntries.wine_id],
      set: { ...parsed.value, updated_at: sql`now()` },
    })

  revalidatePath("/account")
  return { ok: true, entry: { wine_id: wineId, ...parsed.value } }
}

export async function removeCellarEntry(wineId: number): Promise<Result> {
  const user = await getUser()
  if (!user) return SIGNED_OUT
  if (!validId(wineId)) return { ok: false, error: "Unknown wine." }

  await db
    .delete(cellarEntries)
    .where(
      and(eq(cellarEntries.user_id, user.id), eq(cellarEntries.wine_id, wineId))
    )

  revalidatePath("/account")
  return { ok: true }
}

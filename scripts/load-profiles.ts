/**
 * Loads tasting profiles (how marked each taste and aroma is, 0 to 5) onto
 * wines that are already in the database.
 *
 *   pnpm profiles:load data/etilika/load/profiles.json           # dry run: checks, reports, writes nothing
 *   pnpm profiles:load data/etilika/load/profiles.json --write   # saves the checked profiles
 *
 * The file is an array of { id, slug, profile }, as described in
 * lib/wine-profile.ts. An entry is skipped when its wine is not in the
 * database, or when the id belongs to a wine with another slug.
 *
 * Safe to re-run: it sets the profile of the wines in the file and touches no
 * others. Run it after the import that adds the wines themselves.
 */
import { readFileSync } from "node:fs"
import { config } from "dotenv"
import { sql } from "drizzle-orm"

import { parseProfileEntry, type ProfileEntry } from "../lib/wine-profile"

config({ path: ".env.local" })

const write = process.argv.includes("--write")
const file = process.argv.slice(2).find((arg) => !arg.startsWith("--"))

async function main() {
  if (!file) throw new Error("Usage: load-profiles.ts <file> [--write]")
  const raw: unknown = JSON.parse(readFileSync(file, "utf8"))
  if (!Array.isArray(raw)) throw new Error(`${file}: expected a list of wines`)

  const entries: ProfileEntry[] = []
  const errors: string[] = []
  for (const item of raw) {
    try {
      entries.push(parseProfileEntry(item))
    } catch (error) {
      errors.push((error as Error).message)
    }
  }
  if (errors.length > 0) {
    console.log(`${errors.length} entries failed the check:`)
    for (const error of errors.slice(0, 20)) console.log(`  ${error}`)
    throw new Error("Fix the file first; nothing was saved.")
  }

  const { db } = await import("../db")
  const { wines } = await import("../db/schema")
  const slugs = new Map(
    (await db.select({ id: wines.id, slug: wines.slug }).from(wines)).map(
      (wine) => [wine.id, wine.slug]
    )
  )
  const load = entries.filter((entry) => slugs.get(entry.id) === entry.slug)
  const missing = entries.filter((entry) => !slugs.has(entry.id)).length
  console.log(
    `${entries.length} profiles: ${load.length} match a wine, ` +
      `${missing} are for wines not in the database, ` +
      `${entries.length - load.length - missing} name another wine`
  )
  if (!write) {
    console.log(
      "Dry run: nothing was saved. Add --write to save to the database."
    )
    return
  }

  let saved = 0
  for (let start = 0; start < load.length; start += 500) {
    const chunk = load.slice(start, start + 500)
    const result = await db.execute(sql`
      update wines set profile = t.profile
      from jsonb_to_recordset(${JSON.stringify(chunk)}::jsonb)
        as t(id integer, profile jsonb)
      where wines.id = t.id
    `)
    saved += result.rowCount ?? 0
  }
  console.log(`Saved ${saved} profiles`)
}

main().catch((error) => {
  console.error(error.message ?? error)
  process.exit(1)
})

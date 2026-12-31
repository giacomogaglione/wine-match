/**
 * Taste tags for the "Find your wine" quiz: body, sweetness and aromas of
 * each wine, read once from its tasting text and stored on the wine.
 *
 * The reading itself is done by a language model, outside this script, by
 * the rules in scripts/tag-wines-rules.md. The script hands out the work and
 * takes the answers back:
 *
 *   pnpm tags:todo            # writes the wines still untagged to data/tags/todo/
 *   pnpm tags:load            # dry run: checks data/tags/done/, reports, writes nothing
 *   pnpm tags:load --write    # saves the checked tags to the database
 *
 * data/tags/todo/batch-0001.json ...   wines to tag, 150 per file
 * data/tags/done/*.json                answers: arrays of { id, body, sweetness, aromas }
 *
 * Both folders are gitignored. Safe to re-run: `todo` lists only wines with
 * no sweetness yet (every tagged wine has one), and `load` overwrites the
 * tags of the wines in the answer files and touches no others.
 *
 * After loading, rebuild the search index: pnpm algolia:sync --write
 */
import {
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { join } from "node:path"
import { config } from "dotenv"
import { isNull, sql } from "drizzle-orm"

import { parseTags, type WineTags } from "../lib/wine-tags"

config({ path: ".env.local" })

const TODO_DIR = "data/tags/todo"
const DONE_DIR = "data/tags/done"
const BATCH = 150

/**
 * Reads every answer file. A wine tagged twice keeps its last entry. Returns
 * the valid tags and one message per entry that failed the check.
 */
export function collectTags(files: { name: string; content: string }[]) {
  const tags = new Map<number, WineTags>()
  const errors: string[] = []
  for (const file of files) {
    let entries: unknown
    try {
      entries = JSON.parse(file.content)
    } catch {
      errors.push(`${file.name}: not valid JSON`)
      continue
    }
    if (!Array.isArray(entries)) {
      errors.push(`${file.name}: expected a list of wines`)
      continue
    }
    for (const entry of entries) {
      try {
        const parsed = parseTags(entry)
        tags.set(parsed.id, parsed)
      } catch (error) {
        errors.push(`${file.name}: ${(error as Error).message}`)
      }
    }
  }
  return { tags: [...tags.values()], errors }
}

/** How many wines carry each value, for the report. */
export function coverage(tags: WineTags[]) {
  const count = (values: (string | null)[]) => {
    const counts: Record<string, number> = {}
    for (const value of values) {
      const key = value ?? "(none)"
      counts[key] = (counts[key] ?? 0) + 1
    }
    return counts
  }
  return {
    body: count(tags.map((tag) => tag.body)),
    sweetness: count(tags.map((tag) => tag.sweetness)),
    aromas: count(
      tags.flatMap((tag) => (tag.aromas.length ? tag.aromas : [null]))
    ),
  }
}

async function todo() {
  const { db } = await import("../db")
  const { wines } = await import("../db/schema")
  const rows = await db
    .select({
      id: wines.id,
      name: wines.name,
      type: wines.type,
      classification: wines.classification,
      grapes: wines.grapes,
      alcohol: wines.alcohol,
      taste: wines.taste,
      scent: wines.scent,
      desc: sql<string | null>`left(${wines.desc_short}, 300)`,
    })
    .from(wines)
    .where(isNull(wines.sweetness))
    .orderBy(wines.id)

  rmSync(TODO_DIR, { recursive: true, force: true })
  mkdirSync(TODO_DIR, { recursive: true })
  mkdirSync(DONE_DIR, { recursive: true })
  for (let start = 0; start < rows.length; start += BATCH) {
    const name = `batch-${String(start / BATCH + 1).padStart(4, "0")}.json`
    writeFileSync(
      join(TODO_DIR, name),
      JSON.stringify(rows.slice(start, start + BATCH), null, 1)
    )
  }
  console.log(
    `${rows.length} wines still to tag -> ${Math.ceil(rows.length / BATCH)} files in ${TODO_DIR}`
  )
}

async function load(write: boolean) {
  mkdirSync(DONE_DIR, { recursive: true })
  const files = readdirSync(DONE_DIR)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => ({
      name,
      content: readFileSync(join(DONE_DIR, name), "utf8"),
    }))
  const { tags, errors } = collectTags(files)

  console.log(
    `${files.length} answer files, ${tags.length} wines with valid tags`
  )
  console.log(JSON.stringify(coverage(tags), null, 1))
  if (errors.length > 0) {
    console.log(`${errors.length} entries failed the check:`)
    for (const error of errors.slice(0, 20)) console.log(`  ${error}`)
    if (errors.length > 20) console.log(`  ... and ${errors.length - 20} more`)
    throw new Error("Fix the answer files first; nothing was saved.")
  }
  if (!write) {
    console.log(
      "Dry run: nothing was saved. Add --write to save to the database."
    )
    return
  }

  const { db } = await import("../db")
  let saved = 0
  for (let start = 0; start < tags.length; start += 500) {
    const chunk = tags.slice(start, start + 500)
    const result = await db.execute(sql`
      update wines set
        body = t.body,
        sweetness = t.sweetness,
        aromas = array(select jsonb_array_elements_text(t.aromas))
      from jsonb_to_recordset(${JSON.stringify(chunk)}::jsonb)
        as t(id integer, body text, sweetness text, aromas jsonb)
      where wines.id = t.id
    `)
    saved += result.rowCount ?? 0
  }
  console.log(
    `Saved tags on ${saved} wines` +
      (saved < tags.length
        ? ` (${tags.length - saved} ids are not in the database)`
        : "")
  )
}

if (process.argv[1]?.endsWith("tag-wines.ts")) {
  const command = process.argv[2]
  const run =
    command === "todo"
      ? todo()
      : command === "load"
        ? load(process.argv.includes("--write"))
        : Promise.reject(new Error("Usage: tag-wines.ts todo | load [--write]"))
  run.catch((error) => {
    console.error(error.message ?? error)
    process.exit(1)
  })
}

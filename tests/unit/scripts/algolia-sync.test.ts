import { toRecord } from "@/scripts/algolia-sync"
import { describe, expect, it } from "vitest"

describe("toRecord", () => {
  it("builds a search record from a database row", () => {
    const record = toRecord({
      id: 42,
      slug: "rosso-x-2020",
      name: "Rosso X 2020",
      year: "2020",
      grapes: "Sangiovese, Merlot",
      veronelli_score: "92",
      bibenda_score: "2019",
      producer: null,
    })
    expect(record.objectID).toBe("42")
    expect(record.year).toBe(2020)
    expect(record._tags).toEqual(["Sangiovese", "Merlot"])
    expect(record.veronelli_score).toBe(92)
    // A year in a score field is not a score.
    expect(record.bibenda_score).toBe("")
    expect(record.producer).toBe("")
  })

  it("leaves grapes and year empty when missing", () => {
    const record = toRecord({ id: 1, grapes: null, year: null })
    expect(record._tags).toEqual([])
    expect(record.year).toBe("")
  })
})

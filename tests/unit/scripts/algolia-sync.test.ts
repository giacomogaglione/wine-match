import { rankScore, toRecord } from "@/scripts/algolia-sync"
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
    // The average of the valid scores, on a 0-100 scale.
    expect(record.rating).toBe(92)
  })

  it("leaves grapes and year empty when missing", () => {
    const record = toRecord({ id: 1, grapes: null, year: null })
    expect(record._tags).toEqual([])
    expect(record.year).toBe("")
    expect(record).not.toHaveProperty("rating")
    expect(record).not.toHaveProperty("rank")
    // Without a year the wine sorts last by vintage, in either direction.
    expect(record.sort_newest).toBe(0)
    expect(record.sort_oldest).toBe(9999)
  })

  it("carries the taste tags and the food groups of the pairing", () => {
    const record = toRecord(
      { id: 1, body: "Full", sweetness: "Dry", aromas: ["Spicy", "Toasty"] },
      ["Game", "Seasoned cheeses", null, null, null]
    )
    expect(record.body).toBe("Full")
    expect(record.sweetness).toBe("Dry")
    expect(record.aromas).toEqual(["Spicy", "Toasty"])
    expect(record.food_groups).toEqual(["Red meat & game", "Cheese"])
  })

  it("leaves the taste tags out of an untagged wine", () => {
    const record = toRecord({ id: 1, body: null, sweetness: null })
    expect(record).not.toHaveProperty("body")
    expect(record).not.toHaveProperty("sweetness")
    expect(record.aromas).toEqual([])
    expect(record.food_groups).toEqual([])
  })

  it("carries the year as the vintage sort keys", () => {
    const record = toRecord({ id: 1, year: "2016" })
    expect(record.sort_newest).toBe(2016)
    expect(record.sort_oldest).toBe(2016)
  })
})

describe("rankScore", () => {
  it("ranks several high scores above a single perfect award", () => {
    const oneAward = rankScore({ gambero_rosso_score: "3" })
    const fiveCritics = rankScore({
      veronelli_score: "97",
      wine_enthusiast_score: "97",
      james_suckling_score: "97",
      wine_spectator_score: "97",
      robert_parker_score: "97",
    })
    expect(oneAward).toBe(90)
    expect(fiveCritics).toBe(93.6)
  })

  it("is null when no critic scored the wine", () => {
    expect(rankScore({})).toBeNull()
  })
})

import {
  MainSection,
  parseScore,
  presentFacts,
  wineAwards,
  wineRating,
} from "@/lib/wine-facts"
import { describe, expect, it } from "vitest"

describe("parseScore", () => {
  it("accepts numbers and numeric text", () => {
    expect(parseScore(97, 100)).toBe(97)
    expect(parseScore("2.5", 3)).toBe(2.5)
  })

  it("treats empty values as missing", () => {
    expect(parseScore("", 100)).toBeNull()
    expect(parseScore(null, 100)).toBeNull()
    expect(parseScore(undefined, 100)).toBeNull()
  })

  it("rejects values outside the scale, such as a year", () => {
    expect(parseScore("2019", 100)).toBeNull()
    expect(parseScore(94, 5)).toBeNull()
    expect(parseScore(0, 100)).toBeNull()
  })

  it("rejects text", () => {
    expect(parseScore("n/a", 100)).toBeNull()
  })
})

describe("wineAwards", () => {
  it("returns only the awards a wine has, with their scale", () => {
    const awards = wineAwards({
      james_suckling_score: "100",
      gambero_rosso_score: 3,
      veronelli_score: "2019",
      bibenda_score: "",
    })

    expect(awards.map((a) => [a.label, a.score, a.max])).toEqual([
      ["JS", 100, 100],
      ["GR", 3, 3],
    ])
  })
})

describe("presentFacts", () => {
  it("leaves out facts without a value", () => {
    expect(presentFacts(MainSection, { year: "2018", alcohol: null })).toEqual([
      { label: "Year", value: "2018" },
    ])
  })
})

describe("wineRating", () => {
  it("averages scores on a common 0-100 scale", () => {
    // 90/100 and 4/5 (80) average to 85.
    expect(
      wineRating({ james_suckling_score: "90", bibenda_score: "4" })
    ).toEqual({ score: 85, critics: 2 })
  })

  it("is null without any valid score", () => {
    expect(wineRating({ veronelli_score: "2019" })).toBeNull()
  })
})

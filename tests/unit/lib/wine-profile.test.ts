import {
  parseMark,
  parseProfileEntry,
  presentProfile,
} from "@/lib/wine-profile"
import { describe, expect, it } from "vitest"

describe("parseMark", () => {
  it("keeps whole marks from 0 to 5", () => {
    expect([0, 3, "5"].map(parseMark)).toEqual([0, 3, 5])
  })

  it("treats anything else as missing", () => {
    expect(
      [null, undefined, "", -1, 6, 43, 2.5, "high"].map(parseMark)
    ).toEqual(Array(8).fill(null))
  })
})

describe("presentProfile", () => {
  it("lists marks in display order, whatever order they are stored in", () => {
    const [taste, aroma] = presentProfile({
      aroma: { Fruity: 4, Flower: 3 },
      taste: { Body: 3, Acidity: 4, Salinity: 3 },
    })
    expect(taste.marks.map((m) => m.label)).toEqual([
      "Acidity",
      "Salinity",
      "Body",
    ])
    expect(aroma.marks).toEqual([
      { label: "Flower", mark: 3 },
      { label: "Fruity", mark: 4 },
    ])
  })

  it("keeps a 0, which means absent, and leaves out empty groups", () => {
    expect(presentProfile({ taste: { Sweetness: 0 }, aroma: {} })).toEqual([
      {
        key: "taste",
        label: "Taste",
        marks: [{ label: "Sweetness", mark: 0 }],
      },
    ])
  })

  it("is empty for a wine without a profile", () => {
    expect(presentProfile(null)).toEqual([])
  })
})

describe("parseProfileEntry", () => {
  it("accepts a valid entry", () => {
    const entry = { id: 7, slug: "barolo", profile: { taste: { Tannins: 5 } } }
    expect(parseProfileEntry(entry)).toEqual(entry)
  })

  it.each([
    [{ slug: "a", profile: {} }, /id must be/],
    [{ id: 1, profile: { taste: { Body: 3 } } }, /slug is missing/],
    [{ id: 1, slug: "a", profile: {} }, /no marks/],
    [
      { id: 1, slug: "a", profile: { overall: { Balance: 4 } } },
      /unknown group/,
    ],
    [{ id: 1, slug: "a", profile: { taste: { Balance: 4 } } }, /unknown taste/],
    [{ id: 1, slug: "a", profile: { taste: { Body: 43 } } }, /not 0 to 5/],
  ])("rejects %j", (entry, message) => {
    expect(() => parseProfileEntry(entry)).toThrow(message)
  })
})

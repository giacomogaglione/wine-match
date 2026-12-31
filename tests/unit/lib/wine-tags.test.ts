import { foodGroups, parseTags } from "@/lib/wine-tags"
import { describe, expect, it } from "vitest"

describe("foodGroups", () => {
  it("maps pairing foods to their groups, once each, in menu order", () => {
    expect(
      foodGroups([
        "Grilled fish",
        "Game",
        "Sushi and sashimi",
        "Stewed red meat",
      ])
    ).toEqual(["Red meat & game", "Fish & seafood"])
  })

  it("puts a vegetable pasta under both pasta and vegetarian", () => {
    expect(foodGroups(["Vegetable sauce pasta"])).toEqual([
      "Pasta & risotto",
      "Vegetarian",
    ])
  })

  it("ignores empty slots and foods it does not know", () => {
    expect(foodGroups([null, "", "Moon cheese"])).toEqual([])
  })
})

describe("parseTags", () => {
  it("accepts a complete set of tags", () => {
    expect(
      parseTags({
        id: 7,
        body: "Full",
        sweetness: "Dry",
        aromas: ["Fruity", "Spicy"],
      })
    ).toEqual({
      id: 7,
      body: "Full",
      sweetness: "Dry",
      aromas: ["Fruity", "Spicy"],
    })
  })

  it("accepts a wine whose body or aromas could not be told", () => {
    expect(
      parseTags({ id: 7, body: null, sweetness: "Dry", aromas: [] })
    ).toEqual({ id: 7, body: null, sweetness: "Dry", aromas: [] })
  })

  it("rejects values outside the lists", () => {
    expect(() =>
      parseTags({ id: 7, body: "Huge", sweetness: "Dry", aromas: [] })
    ).toThrow(/body/)
    expect(() =>
      parseTags({ id: 7, body: "Full", sweetness: "Off-dry", aromas: [] })
    ).toThrow(/sweetness/)
    expect(() =>
      parseTags({ id: 7, body: "Full", sweetness: "Dry", aromas: ["Oaky"] })
    ).toThrow(/aromas/)
  })

  it("rejects more than two aromas, repeats, and a missing id", () => {
    expect(() =>
      parseTags({
        id: 7,
        body: "Full",
        sweetness: "Dry",
        aromas: ["Fruity", "Spicy", "Floral"],
      })
    ).toThrow(/aromas/)
    expect(() =>
      parseTags({
        id: 7,
        body: "Full",
        sweetness: "Dry",
        aromas: ["Fruity", "Fruity"],
      })
    ).toThrow(/aromas/)
    expect(() =>
      parseTags({ body: "Full", sweetness: "Dry", aromas: [] })
    ).toThrow(/id/)
  })
})

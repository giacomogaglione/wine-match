import {
  exploreHref,
  findWines,
  questionsFor,
  toFacetFilters,
  type Answers,
} from "@/lib/find-wine"
import { describe, expect, it, vi } from "vitest"

const hits = (n: number) => Array.from({ length: n }, (_, id) => ({ id }))

describe("toFacetFilters", () => {
  it("turns each answer into a filter on its attribute", () => {
    expect(
      toFacetFilters({
        type: "Red",
        body: "Full",
        sweetness: "Dry",
        aroma: "Spicy",
        food: "Cheese",
      })
    ).toEqual([
      "type:Red",
      "body:Full",
      "sweetness:Dry",
      "aromas:Spicy",
      "food_groups:Cheese",
    ])
  })

  it("leaves out skipped questions", () => {
    expect(toFacetFilters({ body: "Light" })).toEqual(["body:Light"])
    expect(toFacetFilters({})).toEqual([])
  })
})

describe("questionsFor", () => {
  it("asks all five questions by default", () => {
    expect(questionsFor({}).map((q) => q.key)).toEqual([
      "type",
      "body",
      "sweetness",
      "aroma",
      "food",
    ])
  })

  it("does not ask about sweetness for dessert and fortified wines", () => {
    expect(questionsFor({ type: "Dessert" }).map((q) => q.key)).not.toContain(
      "sweetness"
    )
    expect(questionsFor({ type: "Fortified" }).map((q) => q.key)).not.toContain(
      "sweetness"
    )
  })
})

describe("findWines", () => {
  const answers: Answers = {
    type: "White",
    body: "Light",
    sweetness: "Dry",
    aroma: "Mineral",
    food: "Cheese",
  }

  it("returns the first search when it has enough wines", async () => {
    const search = vi.fn().mockResolvedValue(hits(4))
    const result = await findWines(search, answers)
    expect(search).toHaveBeenCalledTimes(1)
    expect(result.wines).toHaveLength(4)
    expect(result.dropped).toEqual([])
    expect(result.answers).toEqual(answers)
  })

  it("drops aroma, then food, then body, until three wines match", async () => {
    const search = vi
      .fn()
      .mockResolvedValueOnce(hits(0))
      .mockResolvedValueOnce(hits(2))
      .mockResolvedValueOnce(hits(1))
      .mockResolvedValueOnce(hits(3))
    const result = await findWines(search, answers)
    expect(search.mock.calls.map(([filters]) => filters)).toEqual([
      [
        "type:White",
        "body:Light",
        "sweetness:Dry",
        "aromas:Mineral",
        "food_groups:Cheese",
      ],
      ["type:White", "body:Light", "sweetness:Dry", "food_groups:Cheese"],
      ["type:White", "body:Light", "sweetness:Dry"],
      ["type:White", "sweetness:Dry"],
    ])
    expect(result.dropped).toEqual(["aroma", "food", "body"])
    expect(result.answers).toEqual({ type: "White", sweetness: "Dry" })
    expect(result.wines).toHaveLength(3)
  })

  it("never drops the type, and returns what is left", async () => {
    const search = vi.fn().mockResolvedValue(hits(1))
    const result = await findWines(search, { type: "Fortified", body: "Light" })
    expect(search.mock.calls.at(-1)?.[0]).toEqual(["type:Fortified"])
    expect(result.dropped).toEqual(["body"])
    expect(result.wines).toHaveLength(1)
  })

  it("skips answers that were not given when dropping", async () => {
    const search = vi
      .fn()
      .mockResolvedValueOnce(hits(0))
      .mockResolvedValueOnce(hits(5))
    const result = await findWines(search, { body: "Full", sweetness: "Sweet" })
    expect(result.dropped).toEqual(["body"])
  })
})

describe("exploreHref", () => {
  it("links to the same selection on the explore page", () => {
    expect(
      exploreHref({
        type: "Red",
        body: "Full",
        aroma: "Spicy",
        food: "Red meat & game",
      })
    ).toBe(
      "/explore?types=Red&body=Full&aromas=Spicy&food=Red%20meat%20%26%20game"
    )
  })

  it("is the plain explore page without answers", () => {
    expect(exploreHref({})).toBe("/explore")
  })
})

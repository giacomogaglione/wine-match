import { collectTags, coverage } from "@/scripts/tag-wines"
import { describe, expect, it } from "vitest"

const file = (name: string, entries: unknown) => ({
  name,
  content: JSON.stringify(entries),
})

describe("collectTags", () => {
  it("gathers the wines of every answer file", () => {
    const { tags, errors } = collectTags([
      file("a.json", [
        { id: 1, body: "Full", sweetness: "Dry", aromas: ["Spicy"] },
      ]),
      file("b.json", [{ id: 2, body: null, sweetness: "Sweet", aromas: [] }]),
    ])
    expect(errors).toEqual([])
    expect(tags.map((tag) => tag.id)).toEqual([1, 2])
  })

  it("keeps the last entry of a wine tagged twice", () => {
    const { tags } = collectTags([
      file("a.json", [{ id: 1, body: "Full", sweetness: "Dry", aromas: [] }]),
      file("b.json", [{ id: 1, body: "Light", sweetness: "Dry", aromas: [] }]),
    ])
    expect(tags).toHaveLength(1)
    expect(tags[0].body).toBe("Light")
  })

  it("reports bad entries and bad files by name, and keeps the good ones", () => {
    const { tags, errors } = collectTags([
      file("a.json", [
        { id: 1, body: "Huge", sweetness: "Dry", aromas: [] },
        { id: 2, body: "Full", sweetness: "Dry", aromas: [] },
      ]),
      { name: "b.json", content: "not json" },
      file("c.json", { id: 3 }),
    ])
    expect(tags.map((tag) => tag.id)).toEqual([2])
    expect(errors).toHaveLength(3)
    expect(errors[0]).toMatch(/^a\.json: wine 1: body/)
    expect(errors[1]).toBe("b.json: not valid JSON")
    expect(errors[2]).toBe("c.json: expected a list of wines")
  })
})

describe("coverage", () => {
  it("counts wines per value, with untagged ones apart", () => {
    expect(
      coverage([
        { id: 1, body: "Full", sweetness: "Dry", aromas: ["Fruity", "Spicy"] },
        { id: 2, body: null, sweetness: "Dry", aromas: [] },
      ])
    ).toEqual({
      body: { Full: 1, "(none)": 1 },
      sweetness: { Dry: 2 },
      aromas: { Fruity: 1, Spicy: 1, "(none)": 1 },
    })
  })
})

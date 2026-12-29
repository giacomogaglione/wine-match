import { compareHref, MAX_COMPARE, parseCompareIds } from "@/lib/compare"
import { describe, expect, it } from "vitest"

describe("parseCompareIds", () => {
  it("reads a comma-separated list", () => {
    expect(parseCompareIds("188,38")).toEqual([188, 38])
  })

  it("keeps the order given and drops duplicates", () => {
    expect(parseCompareIds("38,188,38")).toEqual([38, 188])
  })

  it("ignores anything that is not a positive whole number", () => {
    expect(parseCompareIds("abc,-1,0,1.5,,7")).toEqual([7])
  })

  it("stops at the maximum", () => {
    expect(parseCompareIds("1,2,3,4,5,6")).toHaveLength(MAX_COMPARE)
  })

  it("accepts a repeated query parameter", () => {
    expect(parseCompareIds(["1", "2,3"])).toEqual([1, 2, 3])
  })

  it("returns nothing for a missing parameter", () => {
    expect(parseCompareIds(undefined)).toEqual([])
  })
})

describe("compareHref", () => {
  it("puts the ids in the URL", () => {
    expect(compareHref([188, 38])).toBe("/compare?ids=188,38")
  })

  it("links to the bare page when there are no ids", () => {
    expect(compareHref([])).toBe("/compare")
  })
})

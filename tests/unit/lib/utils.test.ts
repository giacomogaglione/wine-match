import { truncate } from "@/lib/utils"
import { describe, expect, it } from "vitest"

describe("truncate", () => {
  it("leaves short text alone", () => {
    expect(truncate("A fine Barolo", 160)).toBe("A fine Barolo")
  })

  it("cuts on a word boundary and adds an ellipsis", () => {
    const result = truncate("one two three four five", 12)
    expect(result).toBe("one two…")
    expect(result.length).toBeLessThanOrEqual(12)
  })
})

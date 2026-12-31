import { parseCellarInput, parseTags, vintageOf } from "@/lib/cellar"
import { describe, expect, it } from "vitest"

const EMPTY = {
  bottle_size: null,
  vintage: null,
  purchase_price: null,
  purchase_date: null,
  purchase_place: null,
  location: null,
  tags: [],
  note: null,
}

describe("parseCellarInput", () => {
  it("accepts a quantity alone and leaves the rest empty", () => {
    expect(parseCellarInput({ quantity: "3" })).toEqual({
      ok: true,
      value: { quantity: 3, ...EMPTY },
    })
  })

  it("treats blank optional fields as not given", () => {
    expect(
      parseCellarInput({
        quantity: 1,
        bottle_size: "",
        vintage: "",
        purchase_price: " ",
        purchase_date: "",
        purchase_place: "  ",
        location: "",
        tags: " , ",
        note: "",
      })
    ).toEqual({ ok: true, value: { quantity: 1, ...EMPTY } })
  })

  it("normalises every field", () => {
    expect(
      parseCellarInput({
        quantity: 2,
        bottle_size: "150cl",
        vintage: "2016",
        purchase_price: " 24,5 ",
        purchase_date: "2026-12-31",
        purchase_place: "  The winery ",
        location: " C18 ",
        tags: "gift,  to age , Gift",
        note: "  Open in 2030  ",
      })
    ).toEqual({
      ok: true,
      value: {
        quantity: 2,
        bottle_size: "150cl",
        vintage: 2016,
        purchase_price: "24.50",
        purchase_date: "2026-12-31",
        purchase_place: "The winery",
        location: "C18",
        tags: ["gift", "to age"],
        note: "Open in 2030",
      },
    })
  })

  it.each([0, -1, 1.5, "abc", "", 10000])("rejects quantity %s", (quantity) => {
    expect(parseCellarInput({ quantity }).ok).toBe(false)
  })

  it.each(["-5", "12.345", "abc", "1e3"])("rejects price %s", (price) => {
    expect(parseCellarInput({ quantity: 1, purchase_price: price }).ok).toBe(
      false
    )
  })

  it.each(["2026-02-30", "31/12/2026", "tomorrow"])(
    "rejects date %s",
    (purchase_date) => {
      expect(parseCellarInput({ quantity: 1, purchase_date }).ok).toBe(false)
    }
  )

  it.each(["70cl", "magnum"])("rejects bottle size %s", (bottle_size) => {
    expect(parseCellarInput({ quantity: 1, bottle_size }).ok).toBe(false)
  })

  it.each(["1899", "3000", "20.5", "NV"])("rejects vintage %s", (vintage) => {
    expect(parseCellarInput({ quantity: 1, vintage }).ok).toBe(false)
  })

  it("rejects text that is too long", () => {
    const long = "x".repeat(81)
    expect(parseCellarInput({ quantity: 1, purchase_place: long }).ok).toBe(
      false
    )
    expect(parseCellarInput({ quantity: 1, location: long }).ok).toBe(false)
    expect(parseCellarInput({ quantity: 1, tags: "x".repeat(31) }).ok).toBe(
      false
    )
    expect(parseCellarInput({ quantity: 1, note: "x".repeat(1001) }).ok).toBe(
      false
    )
  })

  it("rejects more than ten tags", () => {
    const tags = Array.from({ length: 11 }, (_, i) => `tag${i}`).join(",")
    expect(parseCellarInput({ quantity: 1, tags }).ok).toBe(false)
  })
})

describe("parseTags", () => {
  it("splits, trims and drops repeats and empties", () => {
    expect(parseTags(" gift ,, to   age,GIFT")).toEqual(["gift", "to age"])
  })
})

describe("vintageOf", () => {
  it("reads a plain year and ignores anything else", () => {
    expect(vintageOf("2016")).toBe(2016)
    expect(vintageOf("NV")).toBeNull()
    expect(vintageOf(null)).toBeNull()
  })
})

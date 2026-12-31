import {
  countWines,
  DRINK_LABELS,
  findWineVintage,
  getVintageCharts,
  hasVintageChart,
  recentVintages,
  VINTAGE_CHARTS,
  vintageWinesHref,
  type VintageCount,
} from "@/lib/vintage-charts"
import { describe, expect, it } from "vitest"

describe("vintage chart content", () => {
  const charts = Object.entries(VINTAGE_CHARTS).flatMap(([slug, list]) =>
    list.map((chart) => ({ slug, chart }))
  )

  it("lists each chart's vintages newest first, once each", () => {
    for (const { slug, chart } of charts) {
      const years = chart.vintages.map((vintage) => vintage.year)
      const sorted = [...new Set(years)].sort((a, b) => b - a)
      expect(years, `${slug}/${chart.id}`).toEqual(sorted)
    }
  })

  it("rates on a 1 to 5 scale, or not at all", () => {
    for (const { chart } of charts) {
      for (const { rating, note } of chart.vintages) {
        expect(rating === null || [1, 2, 3, 4, 5].includes(rating)).toBe(true)
        expect(note.length).toBeGreaterThan(0)
      }
    }
  })

  it("gives drinking advice from the known set, or none", () => {
    for (const { chart } of charts) {
      for (const { drink } of chart.vintages) {
        expect(drink === null || drink in DRINK_LABELS).toBe(true)
      }
    }
  })

  it("gives charts of one region different anchors", () => {
    for (const list of Object.values(VINTAGE_CHARTS)) {
      const ids = list.map((chart) => chart.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
})

describe("getVintageCharts", () => {
  it("returns the charts of a region that has them", () => {
    expect(getVintageCharts("tuscany").map((chart) => chart.id)).toEqual([
      "brunello-di-montalcino",
      "chianti-classico",
      "bolgheri",
      "vino-nobile-di-montepulciano",
    ])
    expect(hasVintageChart("tuscany")).toBe(true)
  })

  it("returns nothing for other regions", () => {
    expect(getVintageCharts("molise")).toEqual([])
    expect(hasVintageChart("molise")).toBe(false)
  })
})

describe("countWines", () => {
  const counts: VintageCount[] = [
    { year: "2016", classification: "Barolo DOCG", type: "Red", count: 30 },
    { year: "2016", classification: "Barbaresco DOCG", type: "Red", count: 12 },
    { year: "2016", classification: "Gavi DOCG", type: "White", count: 5 },
    { year: "2016", classification: null, type: null, count: 2 },
    { year: "2017", classification: "Barolo DOCG", type: "Red", count: 9 },
  ]

  it("counts every wine of the year when the chart has no filter", () => {
    expect(countWines(counts, {}, 2016)).toBe(49)
  })

  it("counts only the chart's denominations", () => {
    const chart = { classifications: ["Barolo DOCG", "Barbaresco DOCG"] }
    expect(countWines(counts, chart, 2016)).toBe(42)
  })

  it("counts only the chart's wine types", () => {
    expect(countWines(counts, { types: ["White"] }, 2016)).toBe(5)
  })

  it("is zero for a year with no wines", () => {
    expect(countWines(counts, {}, 2010)).toBe(0)
  })
})

describe("vintageWinesHref", () => {
  it("links to the search page with the region and year set", () => {
    expect(vintageWinesHref("Loire valley", {}, 2018)).toBe(
      "/explore?regions=Loire+valley&years=2018"
    )
  })

  it("adds the chart's denominations and types", () => {
    expect(
      vintageWinesHref(
        "Piedmont",
        { classifications: ["Barolo DOCG", "Barbaresco DOCG"] },
        2016
      )
    ).toBe(
      "/explore?regions=Piedmont&years=2016&denominations=Barolo+DOCG&denominations=Barbaresco+DOCG"
    )
    expect(vintageWinesHref("Burgundy", { types: ["Red"] }, 2019)).toBe(
      "/explore?regions=Burgundy&years=2019&types=Red"
    )
  })
})

describe("recentVintages", () => {
  it("returns the newest years of a chart", () => {
    const [chart] = getVintageCharts("piedmont")
    expect(recentVintages(chart, 3).map((vintage) => vintage.year)).toEqual([
      2023, 2022, 2021,
    ])
  })
})

describe("findWineVintage", () => {
  const barolo = {
    region_slug: "piedmont",
    classification: "Barolo DOCG",
    type: "Red",
    year: "2016",
  }

  it("finds the chart row for a wine the chart is about", () => {
    const found = findWineVintage(barolo)
    expect(found?.regionSlug).toBe("piedmont")
    expect(found?.chart.id).toBe("barolo-barbaresco")
    expect(found?.vintage.year).toBe(2016)
  })

  it("picks the chart that matches the denomination", () => {
    const found = findWineVintage({
      region_slug: "tuscany",
      classification: "Chianti Classico DOCG",
      type: "Red",
      year: "2019",
    })
    expect(found?.chart.id).toBe("chianti-classico")
  })

  it("picks the chart that matches the wine type", () => {
    const white = {
      region_slug: "burgundy",
      classification: "Meursault AOC",
      type: "White",
      year: "2020",
    }
    expect(findWineVintage(white)?.chart.id).toBe("white")
  })

  it("finds nothing for a denomination no chart covers", () => {
    expect(
      findWineVintage({ ...barolo, classification: "Gavi DOCG", type: "White" })
    ).toBeNull()
    expect(
      findWineVintage({
        region_slug: "tuscany",
        classification: "Toscana IGT",
        type: "Red",
        year: "2016",
      })
    ).toBeNull()
  })

  it("finds nothing for a denomination a chart leaves out", () => {
    expect(
      findWineVintage({
        region_slug: "burgundy",
        classification: "Morgon AOC",
        type: "Red",
        year: "2019",
      })
    ).toBeNull()
  })

  it("finds nothing without a usable year, or outside the chart's years", () => {
    expect(findWineVintage({ ...barolo, year: null })).toBeNull()
    expect(findWineVintage({ ...barolo, year: "NV" })).toBeNull()
    expect(findWineVintage({ ...barolo, year: "2005" })).toBeNull()
  })

  it("finds nothing for a region without charts", () => {
    expect(findWineVintage({ ...barolo, region_slug: "molise" })).toBeNull()
    expect(findWineVintage({ ...barolo, region_slug: null })).toBeNull()
  })
})

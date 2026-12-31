// Vintage charts: how each growing season turned out, per region.
//
// The ratings and notes are Wine Match's own editorial summary of the year in
// general. They are written here, not stored in the database, so a correction
// is a one-line edit. A big region gets one chart per wine style, because one
// verdict cannot cover both Barolo and Gavi.

/** 5 = outstanding ... 1 = poor. */
export type VintageRating = 1 | 2 | 3 | 4 | 5

export const RATING_LABELS: Record<VintageRating, string> = {
  5: "Outstanding",
  4: "Very good",
  3: "Good",
  2: "Uneven",
  1: "Poor",
}

/** Whether to open the bottles now or keep them, as of DRINK_AS_OF. */
export type DrinkStatus = "hold" | "drink-or-hold" | "drink" | "past-peak"

export const DRINK_LABELS: Record<DrinkStatus, string> = {
  hold: "Hold",
  "drink-or-hold": "Drink or hold",
  drink: "Drink",
  "past-peak": "Past its peak",
}

/** The drinking advice goes stale; review it when the year changes. */
export const DRINK_AS_OF = 2026

export type Vintage = {
  year: number
  /** `null` while the wines are still ageing and it is too early to say. */
  rating: VintageRating | null
  /** `null` when the wines are not on sale yet. */
  drink: DrinkStatus | null
  note: string
}

export type VintageChart = {
  /** Anchor on the page, unique within a region. */
  id: string
  title: string
  description: string
  /** Which of the region's wines the chart is about; all of them when empty. */
  classifications?: string[]
  types?: string[]
  /**
   * Denominations inside the filter that the verdict does not apply to. A
   * wine from one of them shows no vintage rating on its own page.
   */
  except?: string[]
  /** The body whose published ratings and harvest reports the chart follows. */
  source?: { name: string; url: string }
  /** Newest first. */
  vintages: Vintage[]
}

const v = (
  year: number,
  rating: VintageRating | null,
  drink: DrinkStatus | null,
  note: string
): Vintage => ({ year, rating, drink, note })

/** Keyed by region slug. */
export const VINTAGE_CHARTS: Record<string, VintageChart[]> = {
  piedmont: [
    {
      id: "barolo-barbaresco",
      title: "Barolo and Barbaresco",
      description:
        "Nebbiolo from the Langhe ripens late, so the weather in September and October decides the year.",
      classifications: ["Barolo DOCG", "Barbaresco DOCG"],
      vintages: [
        v(
          2023,
          null,
          "drink-or-hold",
          "Barbaresco is out, Barolo is still ageing. A hot end to the summer and local hail; a smaller crop."
        ),
        v(
          2022,
          3,
          "drink-or-hold",
          "Very hot and very dry, with a small crop. Ripe, forward wines, better balanced than the season suggested."
        ),
        v(
          2021,
          5,
          "hold",
          "A long, even season. Power and freshness together; wines built to age."
        ),
        v(
          2020,
          4,
          "drink-or-hold",
          "Warm but never extreme. Open, charming wines that drink well early."
        ),
        v(
          2019,
          5,
          "hold",
          "A classic, structured year with firm tannins. Needs time in the cellar."
        ),
        v(
          2018,
          3,
          "drink",
          "A wet spring and a generous crop. Lighter, fragrant wines for earlier drinking."
        ),
        v(
          2017,
          3,
          "drink-or-hold",
          "Spring frost, then heat and drought. Small crop, ripe fruit and sturdy tannins."
        ),
        v(
          2016,
          5,
          "drink-or-hold",
          "A long, slow growing season and a late harvest. Complete wines with great ageing potential."
        ),
        v(
          2015,
          4,
          "drink-or-hold",
          "A hot summer gave rich, ripe, generous wines."
        ),
        v(
          2014,
          3,
          "drink",
          "A cool, rainy summer. Barolo is uneven; Barbaresco had less rain and did better."
        ),
        v(
          2013,
          4,
          "drink-or-hold",
          "A cool year with a late harvest. Classic, fine-boned wines with long life ahead."
        ),
        v(
          2012,
          3,
          "drink",
          "A mid-weight year. Supple wines that are ready now."
        ),
        v(
          2011,
          3,
          "drink",
          "A warm, early year. Soft, forward wines, most at their best already."
        ),
        v(
          2010,
          5,
          "drink-or-hold",
          "A cool, late season. Structured, classic Nebbiolo; one of the reference years."
        ),
      ],
    },
  ],

  tuscany: [
    {
      id: "brunello-di-montalcino",
      title: "Brunello di Montalcino",
      description:
        "Sangiovese from Montalcino, released in the fifth year after the harvest.",
      classifications: ["Brunello di Montalcino DOCG"],
      vintages: [
        v(
          2023,
          null,
          null,
          "Still ageing. Downy mildew in spring cut the crop, then a hot summer."
        ),
        v(
          2022,
          null,
          null,
          "Still ageing. Drought and heat, eased by rain in August."
        ),
        v(
          2021,
          5,
          "hold",
          "Spring frost and a hot, dry summer. A small crop of concentrated, structured wines."
        ),
        v(
          2020,
          4,
          "drink-or-hold",
          "A warm year. Ripe, approachable wines with soft tannins."
        ),
        v(
          2019,
          5,
          "hold",
          "A balanced season with no extremes. Complete wines, fresh and deep."
        ),
        v(
          2018,
          3,
          "drink",
          "Cooler and wetter. Lighter, elegant wines for drinking sooner."
        ),
        v(
          2017,
          3,
          "drink-or-hold",
          "Frost, heat and drought. Uneven; the best sites kept their freshness."
        ),
        v(
          2016,
          5,
          "drink-or-hold",
          "A near-perfect season. Balance, structure and a long life."
        ),
        v(
          2015,
          5,
          "drink-or-hold",
          "A hot summer. Rich, generous, opulent wines."
        ),
        v(
          2014,
          2,
          "drink",
          "A cool, rainy summer. Light wines; many producers bottled less Brunello."
        ),
        v(
          2013,
          4,
          "drink-or-hold",
          "A cooler, later year. Classic, elegant wines with bright acidity."
        ),
        v(
          2012,
          4,
          "drink-or-hold",
          "Hot and dry. A small crop of concentrated wines."
        ),
        v(
          2011,
          3,
          "drink",
          "A late heatwave. Ripe, warm wines that matured early."
        ),
        v(
          2010,
          5,
          "drink-or-hold",
          "A cool, long season. A reference year for the denomination."
        ),
      ],
    },
    {
      id: "chianti-classico",
      title: "Chianti Classico",
      description:
        "Sangiovese from the hills between Florence and Siena, grown higher and cooler than on the coast.",
      classifications: ["Chianti Classico DOCG"],
      vintages: [
        v(
          2023,
          3,
          "drink-or-hold",
          "Downy mildew cut the crop sharply. Small quantities, good where the selection was strict."
        ),
        v(
          2022,
          3,
          "drink-or-hold",
          "Hot and dry until rain in August. Ripe, rounded wines."
        ),
        v(
          2021,
          5,
          "drink-or-hold",
          "Frost reduced the crop; what was left ripened slowly. Concentrated and fresh."
        ),
        v(
          2020,
          4,
          "drink",
          "A warm year. Supple, fruity wines that are easy to enjoy young."
        ),
        v(
          2019,
          4,
          "drink-or-hold",
          "An even season. Fragrant, complete wines with fine tannins."
        ),
        v(
          2018,
          4,
          "drink",
          "Balanced and fragrant, lighter in body than the years on either side."
        ),
        v(
          2017,
          3,
          "drink",
          "Frost and drought. A small crop of concentrated, sometimes austere wines."
        ),
        v(
          2016,
          5,
          "drink-or-hold",
          "Warm days, cool nights. Balance and structure throughout."
        ),
        v(2015, 5, "drink", "A hot, sunny year. Ripe and generous."),
        v(2014, 2, "drink", "Cool and wet. Light wines for early drinking."),
        v(2013, 4, "drink", "A fresh, classic year with lively acidity."),
        v(2012, 3, "drink", "A summer drought. Concentrated but uneven."),
        v(2011, 3, "drink", "Heat in late summer. Ripe, soft wines."),
        v(
          2010,
          4,
          "drink",
          "A cool year. Elegant, aromatic wines that have aged well."
        ),
      ],
    },
    {
      id: "bolgheri",
      title: "Bolgheri",
      description:
        "Cabernet and Merlot blends from the Tuscan coast, where sea breezes soften hot summers.",
      classifications: ["Bolgheri DOC", "Bolgheri Sassicaia DOC"],
      types: ["Red"],
      vintages: [
        v(
          2023,
          3,
          "drink-or-hold",
          "A wet spring with mildew, midsummer heat and a cooler finish. Mid-weight, variable wines."
        ),
        v(
          2022,
          3,
          "drink-or-hold",
          "Heat and drought, tempered by the sea. Ripe, polished wines."
        ),
        v(
          2021,
          5,
          "hold",
          "Spring rain, a hot summer and an ideal harvest. Deep, precise wines for the cellar."
        ),
        v(
          2020,
          4,
          "drink-or-hold",
          "A warm, dry season. Ripe, supple, fruit-driven wines."
        ),
        v(
          2019,
          4,
          "drink-or-hold",
          "Even weather with rain when it was needed. Pure, fragrant, long wines."
        ),
        v(
          2018,
          3,
          "drink",
          "A rainy spring and a cooler August. Lighter, aromatic reds."
        ),
        v(
          2017,
          3,
          "drink",
          "An early year of heat and drought. Rich, forward wines; early pickers did best."
        ),
        v(
          2016,
          5,
          "drink-or-hold",
          "A long, even season with cool nights. Deep, balanced wines with a long life."
        ),
        v(
          2015,
          5,
          "drink-or-hold",
          "A warm summer. Ripe, opulent wines with plush tannins."
        ),
        v(2014, 2, "drink", "A cool, wet summer. Lighter, fresher reds."),
        v(
          2013,
          4,
          "drink",
          "A cool, fresh year. Aromatic, balanced wines that have aged gracefully."
        ),
        v(
          2012,
          3,
          "drink",
          "Hot and dry, with small yields. Concentrated, firm wines."
        ),
        v(2011, 4, "drink", "August heat. Rich, rounded wines, now mature."),
        v(
          2010,
          4,
          "drink-or-hold",
          "A cool year and a late harvest. Classic, elegant, structured wines."
        ),
      ],
    },
    {
      id: "vino-nobile-di-montepulciano",
      title: "Vino Nobile di Montepulciano",
      description:
        "Sangiovese from the hill of Montepulciano, in the south-east of the region.",
      classifications: ["Nobile di Montepulciano DOCG"],
      source: {
        name: "Consorzio del Vino Nobile di Montepulciano",
        url: "https://www.consorziovinonobile.it/en/vintages/",
      },
      vintages: [
        v(
          2022,
          5,
          null,
          "Drought and heat until rain in July brought relief. An early harvest of concentrated wines."
        ),
        v(
          2021,
          4,
          null,
          "April frost and a dry, warm summer cut the crop by about a third. Powerful, firm, fresh wines."
        ),
        v(
          2020,
          5,
          null,
          "Rain at harvest stretched the picking into October. Balanced, elegant wines."
        ),
        v(
          2019,
          5,
          null,
          "A cool May and a hot, sunny summer. Concentrated, aromatic, refined."
        ),
        v(
          2018,
          4,
          null,
          "A wet winter and spring, hot and dry from mid-July. A smaller crop of velvety wines."
        ),
        v(
          2017,
          5,
          null,
          "April frost and a scorching August. Low yields and firm tannins."
        ),
        v(
          2016,
          4,
          null,
          "A cool, rainy spring and a sunny September. Elegant wines with fine tannins."
        ),
        v(
          2015,
          5,
          null,
          "Hot, dry and sunny, with some hail. Deep, rich wines."
        ),
        v(
          2014,
          3,
          null,
          "A rainy, cool summer and a late harvest. Lighter wines."
        ),
        v(
          2013,
          4,
          null,
          "A late season, then a warm September with cool nights. Elegant, aromatic, fresh."
        ),
        v(
          2012,
          5,
          null,
          "A hot, dry summer and small berries, with rain in late August. Firm tannins."
        ),
        v(
          2011,
          4,
          null,
          "A heatwave in late August. Soft wines, high in alcohol, for earlier drinking."
        ),
        v(
          2010,
          4,
          null,
          "A cool, wet spring and a mild, dry summer. Structured wines that age well."
        ),
      ],
    },
  ],

  umbria: [
    {
      id: "montefalco-sagrantino",
      title: "Montefalco Sagrantino",
      description:
        "Sagrantino is one of Italy's most tannic grapes and ripens late, well into October.",
      classifications: ["Sagrantino di Montefalco DOCG"],
      types: ["Red"],
      source: {
        name: "Consorzio Tutela Vini Montefalco",
        url: "https://www.consorziomontefalco.it/en/valutazione-annate/",
      },
      vintages: [
        v(
          2022,
          4,
          null,
          "A dry summer, but the late-ripening Sagrantino came in normally. Ripe, balanced, approachable."
        ),
        v(
          2021,
          4,
          null,
          "April frost and a hot, dry summer cut the crop; October was cool. Structured wines with good acidity."
        ),
        v(
          2020,
          5,
          null,
          "A mild, dry winter, some frost and hail, and a late, healthy harvest. Vibrant, elegant wines."
        ),
        v(
          2019,
          5,
          null,
          "A wet spring, a hot July and late-summer storms. Fresh, elegant wines that will age."
        ),
        v(
          2018,
          4,
          null,
          "A cooler year without heat spikes and a dry, breezy autumn. Classic wines with fine tannins."
        ),
        v(
          2017,
          3,
          null,
          "April frost and a hot, dry summer; the crop was down by about 40%. Ripe wines for earlier drinking."
        ),
        v(
          2016,
          5,
          null,
          "A warm season with well-spaced rain. Deep colour, lively acidity and a long life."
        ),
        v(
          2015,
          5,
          null,
          "A rainy winter and a dry, sunny summer. Ripe, healthy grapes and big structure."
        ),
        v(2014, 3, null, "A rainy, cool summer. Balanced, lighter wines."),
        v(
          2013,
          4,
          null,
          "A cold, wet spring delayed the season and cut the crop. A cool year with softer tannins."
        ),
        v(
          2012,
          4,
          null,
          "A drought year with low yields and healthy fruit. Ready sooner than the 2011s."
        ),
        v(
          2011,
          4,
          null,
          "Timely spring rain and a hot, dry summer. Structured, long-lived wines."
        ),
        v(
          2010,
          4,
          null,
          "A late start, a cool summer and a warm autumn. Lower in alcohol; best from well-exposed sites."
        ),
      ],
    },
  ],

  burgundy: [
    {
      id: "red",
      title: "Red Burgundy",
      description: "Pinot Noir from the Côte de Nuits and the Côte de Beaune.",
      types: ["Red"],
      // Gamay from Beaujolais is listed under Burgundy but has its own years.
      except: [
        "Beaujolais AOC",
        "Beaujolais-Villages AOC",
        "Brouilly AOC",
        "Chenas AOC",
        "Chiroubles AOC",
        "Coteaux Bourguignons AOC",
        "Côte de Brouilly AOC",
        "Fleurie AOC",
        "Juliénas AOC",
        "Morgon AOC",
        "Moulin-à-Vent AOC",
        "Régnié AOC",
      ],
      vintages: [
        v(
          2023,
          4,
          "drink-or-hold",
          "A large, ripe crop. Generous wines; sorting mattered."
        ),
        v(
          2022,
          5,
          "drink-or-hold",
          "A hot, dry summer and a good-sized crop. Ripe, balanced, approachable."
        ),
        v(
          2021,
          3,
          "drink-or-hold",
          "Severe April frost and a cool summer. A tiny crop of light, classic wines."
        ),
        v(
          2020,
          4,
          "drink-or-hold",
          "A very early harvest. Dark, concentrated wines with high acidity."
        ),
        v(
          2019,
          5,
          "drink-or-hold",
          "Heat and low yields. Concentrated wines that kept their freshness."
        ),
        v(
          2018,
          4,
          "drink-or-hold",
          "A hot year with a big crop. Ripe and rich; some are heavy."
        ),
        v(
          2017,
          4,
          "drink-or-hold",
          "A generous crop. Charming, open wines for drinking fairly young."
        ),
        v(
          2016,
          4,
          "drink-or-hold",
          "Frost destroyed much of the crop. The wines that were made are fine and pure."
        ),
        v(
          2015,
          5,
          "drink-or-hold",
          "A warm, dry year. Ripe, rich wines with the structure to age."
        ),
        v(
          2014,
          4,
          "drink-or-hold",
          "A classic, bright year. Hail hit the Côte de Beaune."
        ),
        v(
          2013,
          3,
          "drink",
          "A late, cool year, with hail in the Côte de Beaune. Fresh, lighter wines."
        ),
        v(2012, 4, "drink", "A very small crop. Concentrated wines."),
        v(
          2011,
          3,
          "drink",
          "An early harvest. Light wines, some with a green edge."
        ),
        v(
          2010,
          5,
          "drink-or-hold",
          "Low yields and a cool season. Pure, classic and long-lived."
        ),
      ],
    },
    {
      id: "white",
      title: "White Burgundy",
      description:
        "Chardonnay from Chablis, the Côte de Beaune and the Mâconnais.",
      types: ["White"],
      vintages: [
        v(2023, 3, "drink-or-hold", "A large crop. Ripe, softer wines."),
        v(
          2022,
          4,
          "drink-or-hold",
          "A warm year that kept surprising freshness. Generous wines."
        ),
        v(
          2021,
          3,
          "drink-or-hold",
          "Frost took most of the crop. Tense, classic wines in tiny quantities."
        ),
        v(
          2020,
          5,
          "drink-or-hold",
          "An early harvest. Concentration and high acidity together."
        ),
        v(
          2019,
          4,
          "drink-or-hold",
          "Rich, concentrated wines with enough acidity to carry them."
        ),
        v(
          2018,
          3,
          "drink-or-hold",
          "A big, ripe crop. Soft wines for early drinking."
        ),
        v(2017, 4, "drink", "A balanced year. Fresh, precise wines."),
        v(
          2016,
          3,
          "drink",
          "Frost and mildew. Uneven from village to village."
        ),
        v(2015, 3, "drink", "A hot year. Ripe wines with low acidity."),
        v(
          2014,
          5,
          "drink",
          "A cool summer and a fine September. Tension, purity and long life."
        ),
        v(2013, 3, "drink", "A late, uneven year, with some rot."),
        v(2012, 4, "drink", "A small crop of concentrated wines."),
        v(2011, 3, "drink", "Soft, early-drinking wines."),
        v(2010, 4, "drink", "Concentration and bright acidity. A classic."),
      ],
    },
  ],

  bordeaux: [
    {
      id: "red",
      title: "Red Bordeaux",
      description:
        "Cabernet Sauvignon and Merlot blends from the Médoc, Graves and the Right Bank.",
      types: ["Red"],
      vintages: [
        v(
          2023,
          3,
          "drink-or-hold",
          "Mildew pressure and a late heatwave. Uneven, but classic and fresh at the top."
        ),
        v(
          2022,
          5,
          "hold",
          "Extreme heat and drought, yet the wines are fresh. Dense, ripe and long-lived."
        ),
        v(
          2021,
          2,
          "drink",
          "Frost, mildew and a cool summer. Light, old-style wines."
        ),
        v(
          2020,
          4,
          "hold",
          "A dry summer. Concentrated, structured wines with fine tannins."
        ),
        v(
          2019,
          5,
          "hold",
          "Hot and sunny. Ripe, polished and balanced on both banks."
        ),
        v(
          2018,
          4,
          "hold",
          "Mildew early, then a hot, dry summer. Rich, powerful wines."
        ),
        v(
          2017,
          3,
          "drink-or-hold",
          "April frost hit hard. Uneven; untouched vineyards made good, fresh wines."
        ),
        v(
          2016,
          5,
          "hold",
          "A wet spring, a dry summer and a long harvest. Classic balance; a great year."
        ),
        v(
          2015,
          5,
          "drink-or-hold",
          "A warm, sunny year. Especially good in Margaux and on the Right Bank."
        ),
        v(
          2014,
          4,
          "drink-or-hold",
          "A cool summer rescued by a warm autumn. Classic, fresh wines, best in the Médoc."
        ),
        v(
          2013,
          1,
          "past-peak",
          "A cold, wet year. Light wines for early drinking."
        ),
        v(
          2012,
          3,
          "drink",
          "A late, difficult year. Merlot and the Right Bank did better."
        ),
        v(2011, 3, "drink", "A dry, irregular season. Firm, classic wines."),
        v(
          2010,
          5,
          "drink-or-hold",
          "Concentration, tannin and acidity all high. Built for decades."
        ),
      ],
    },
    {
      id: "sauternes",
      title: "Sauternes and Barsac",
      description:
        "Sweet wines that depend on noble rot arriving in autumn, so their best years are rarely the same as the reds'.",
      classifications: ["Sauternes AOC", "Barsac AOC"],
      vintages: [
        v(
          2023,
          4,
          "hold",
          "April frost and a humid summer, then good noble rot. Rich wines."
        ),
        v(
          2022,
          4,
          "drink-or-hold",
          "A dry, warm season; noble rot came late. Concentrated wines."
        ),
        v(2021, 2, "drink", "Severe spring frost. A tiny crop."),
        v(
          2020,
          3,
          "drink-or-hold",
          "Early hail and a dry second half. Lighter wines."
        ),
        v(
          2019,
          3,
          "drink-or-hold",
          "A hot, dry season with a single wave of noble rot. A small crop."
        ),
        v(
          2018,
          3,
          "drink-or-hold",
          "Mildew, a hailstorm and a dry autumn. Uneven."
        ),
        v(
          2017,
          3,
          "drink-or-hold",
          "Spring frost, then a warm, dry season with late rain."
        ),
        v(
          2016,
          3,
          "drink-or-hold",
          "A very dry second half delayed the noble rot. Rich, softer wines."
        ),
        v(
          2015,
          4,
          "hold",
          "Warm and dry early, cool and damp late. Rich, balanced wines."
        ),
        v(
          2014,
          4,
          "hold",
          "A cool season and a long Indian summer. Fresh, precise, long-lived."
        ),
        v(
          2013,
          3,
          "hold",
          "A rainy autumn with dry breaks. Lively wines with good noble rot."
        ),
        v(
          2012,
          1,
          "drink",
          "Rain throughout the harvest. Several leading estates made no wine."
        ),
        v(
          2011,
          5,
          "hold",
          "Noble rot came early and evenly. Pure, concentrated, long-lived."
        ),
        v(
          2010,
          4,
          "hold",
          "Noble rot came late and fast. Fresh, balanced wines."
        ),
      ],
    },
  ],

  "rhone-valley": [
    {
      id: "north",
      title: "Northern Rhône",
      description:
        "Syrah from Côte-Rôtie, Hermitage, Saint-Joseph and Crozes-Hermitage.",
      classifications: [
        "Cote Rotie AOC",
        "Hermitage AOC",
        "Saint Joseph AOC",
        "Crozes-Hermitage AOC",
      ],
      vintages: [
        v(
          2023,
          4,
          "drink-or-hold",
          "A warm year with a late heatwave. Ripe, generous wines."
        ),
        v(
          2022,
          4,
          "drink-or-hold",
          "Hot and dry. Concentrated wines; the best kept their balance."
        ),
        v(
          2021,
          3,
          "drink-or-hold",
          "Frost and a cool summer. Lighter, peppery, classic Syrah."
        ),
        v(
          2020,
          4,
          "drink-or-hold",
          "A warm year that stayed fresh. Balanced and approachable."
        ),
        v(2019, 5, "hold", "Heat and low yields. Dense, powerful, long-lived."),
        v(2018, 4, "drink-or-hold", "A hot year. Rich, ripe wines."),
        v(
          2017,
          4,
          "drink-or-hold",
          "A dry year and a small crop. Ripe and concentrated."
        ),
        v(2016, 4, "hold", "An elegant, fragrant year."),
        v(
          2015,
          5,
          "hold",
          "A monumental year. Concentrated wines for long ageing."
        ),
        v(
          2014,
          3,
          "drink-or-hold",
          "A cool, damp summer. Lighter wines for earlier drinking."
        ),
        v(
          2013,
          3,
          "drink-or-hold",
          "A late harvest. Fresh wines with high acidity."
        ),
        v(2012, 4, "drink-or-hold", "A balanced, classic year."),
        v(2011, 3, "drink", "Forward, charming wines."),
        v(
          2010,
          5,
          "drink-or-hold",
          "Structure, freshness and depth. A reference year."
        ),
      ],
    },
    {
      id: "south",
      title: "Southern Rhône",
      description:
        "Grenache-based blends from Châteauneuf-du-Pape and the Côtes du Rhône.",
      classifications: ["Chateauneuf du Pape AOC", "Cotes du Rhone AOC"],
      vintages: [
        v(2023, 4, "drink-or-hold", "A warm year. Ripe, generous wines."),
        v(
          2022,
          4,
          "drink-or-hold",
          "Extreme heat, eased by rain in late August. Ripe, rich wines; some sites suffered from drought."
        ),
        v(
          2021,
          3,
          "drink-or-hold",
          "Frost and a cooler summer. Lighter, fresh wines."
        ),
        v(
          2020,
          4,
          "drink-or-hold",
          "Fresh and approachable. Easy to enjoy young."
        ),
        v(
          2019,
          5,
          "drink-or-hold",
          "A hot year. Rich, powerful wines with good balance."
        ),
        v(
          2018,
          3,
          "drink",
          "Mildew ravaged the Grenache. Uneven, with a small crop."
        ),
        v(
          2017,
          4,
          "drink-or-hold",
          "Poor flowering and drought. A small crop of concentrated wines."
        ),
        v(
          2016,
          5,
          "drink-or-hold",
          "Warm days and cool nights. An exceptional year."
        ),
        v(2015, 5, "drink-or-hold", "A hot, generous year."),
        v(2014, 2, "drink", "A cool, wet summer. Light wines."),
        v(
          2013,
          3,
          "drink",
          "Grenache flowered badly. A small crop of fresher wines."
        ),
        v(2012, 4, "drink-or-hold", "Balanced, fruity wines."),
        v(2011, 3, "drink", "A big crop of soft, early-drinking wines."),
        v(
          2010,
          5,
          "drink-or-hold",
          "Low yields. Concentrated, fresh and long-lived."
        ),
      ],
    },
  ],

  "champagne-region": [
    {
      id: "vintage-champagne",
      title: "Vintage Champagne",
      description:
        "Most Champagne is a blend of years. These notes are for bottles that carry a vintage.",
      classifications: ["Champagne AOC"],
      vintages: [
        v(
          2023,
          3,
          null,
          "A very large crop with big berries and some rot. Careful sorting was needed."
        ),
        v(2022, 4, null, "A sunny, generous year. Ripe, healthy grapes."),
        v(2021, 2, null, "Frost and mildew. A tiny crop; few vintage wines."),
        v(2020, 4, null, "An early harvest. The third good year in a row."),
        v(
          2019,
          4,
          "hold",
          "A reduced crop after a hot summer. Concentrated wines with good acidity."
        ),
        v(
          2018,
          4,
          "drink-or-hold",
          "A huge, ripe crop. Generous, rounded wines."
        ),
        v(2017, 2, "drink", "Rot at harvest. Chardonnay did best."),
        v(
          2016,
          3,
          "drink-or-hold",
          "A difficult season saved by a fine September. Pinot Noir stood out."
        ),
        v(
          2015,
          4,
          "drink-or-hold",
          "Hot and dry, with healthy grapes. Ripe, concentrated wines."
        ),
        v(
          2014,
          3,
          "drink-or-hold",
          "Uneven. Chardonnay was good; Meunier suffered."
        ),
        v(
          2013,
          4,
          "drink-or-hold",
          "A late, October harvest. High acidity; very good for Chardonnay."
        ),
        v(
          2012,
          5,
          "drink-or-hold",
          "A small crop of ripe, concentrated grapes. A great year."
        ),
        v(2011, 1, "drink", "A very early harvest. Few vintage wines."),
        v(2010, 2, "drink", "Rot was widespread. Some good Chardonnay."),
      ],
    },
  ],

  "loire-valley": [
    {
      id: "loire",
      title: "Loire Valley",
      description:
        "A long river with many styles, from Muscadet to Sancerre; these notes describe the general run of each year.",
      vintages: [
        v(
          2023,
          3,
          "drink-or-hold",
          "Warm and humid. Mixed, with rot pressure at harvest."
        ),
        v(
          2022,
          5,
          "drink-or-hold",
          "A warm, sunny year with a generous crop. Excellent for Chenin and Sauvignon Blanc."
        ),
        v(
          2021,
          3,
          "drink-or-hold",
          "Frost and a cool summer. Lean, classic wines in small quantities."
        ),
        v(2020, 4, "drink-or-hold", "An early, ripe year."),
        v(2019, 4, "drink-or-hold", "Heat and low yields. Concentrated wines."),
        v(
          2018,
          4,
          "drink-or-hold",
          "A warm, generous year. Especially good for the reds."
        ),
        v(
          2017,
          4,
          "drink",
          "Frost cut the crop again. What was made is very good."
        ),
        v(2016, 3, "drink", "Frost and mildew. A small crop of good wines."),
        v(2015, 4, "drink", "A warm year. Ripe, rounded wines."),
        v(
          2014,
          3,
          "drink",
          "A grey, rainy summer rescued by a fine September. Fresh, lean wines."
        ),
        v(2013, 2, "drink", "A cool, difficult year, with hail in Vouvray."),
        v(2012, 2, "drink", "Frost and a cold, wet season. A small crop."),
        v(2011, 3, "drink", "An early, uneven year."),
        v(2010, 4, "drink", "A classic year. Balance and freshness."),
      ],
    },
  ],

  veneto: [
    {
      id: "amarone",
      title: "Amarone della Valpolicella",
      description:
        "The grapes are dried for months before pressing, so a healthy, dry autumn matters as much as the summer.",
      classifications: [
        "Amarone della Valpolicella DOCG",
        "Amarone della Valpolicella DOC",
      ],
      vintages: [
        v(
          2023,
          null,
          null,
          "Still ageing. Heavy rain and hail in July, then a warm, dry September; less Amarone was made."
        ),
        v(
          2022,
          3,
          "drink-or-hold",
          "Drought until July, then rain in August rescued the ripening. A very early harvest of dense, generous wines."
        ),
        v(
          2021,
          5,
          "hold",
          "A cool spring, local hail, then a long, dry, easy ripening. Healthy grapes and vibrant wines."
        ),
        v(
          2020,
          4,
          "drink-or-hold",
          "Warm without extremes, though summer rain meant work against rot. Bright fruit and elegant tannins."
        ),
        v(
          2019,
          4,
          "drink-or-hold",
          "A very cold, wet spring and a hot summer with hail. Rich yet fresh wines."
        ),
        v(
          2018,
          3,
          "drink-or-hold",
          "A wet spring, a hot August and storms in September. A large crop of lighter-bodied wines."
        ),
        v(
          2017,
          3,
          "drink-or-hold",
          "Hot and dry, with an early harvest. Lighter Amarone with lower acidity."
        ),
        v(
          2016,
          4,
          "hold",
          "A cool, wet spring and summer, then a fine, breezy September. Classic wines with fine tannins."
        ),
        v(
          2015,
          4,
          "drink-or-hold",
          "Extreme heat and almost no rain, but healthy grapes. Ripe, stylish wines."
        ),
        v(
          2014,
          2,
          "drink",
          "Record rain in July and a cool, cloudy summer. Little Amarone was made, and it is light."
        ),
        v(
          2013,
          3,
          "drink-or-hold",
          "A cold, rainy spring and a hot, dry summer. Mid-weight wines; quality depends on the producer."
        ),
        v(
          2012,
          4,
          "drink-or-hold",
          "A hot, dry summer stressed the vines and lowered yields. Well-structured wines."
        ),
        v(
          2011,
          3,
          "drink-or-hold",
          "A very early season with a hot, dry August. Rich, weighty wines, less refined."
        ),
        v(
          2010,
          5,
          "drink-or-hold",
          "A long, cold winter and a cool, wet season; the grapes dried cleanly. Elegant, harmonious and long-lived."
        ),
      ],
    },
  ],

  sicily: [
    {
      id: "etna",
      title: "Etna",
      description:
        "Vineyards high on the volcano have their own weather; a year can be great here and ordinary in the rest of Sicily, or the reverse.",
      classifications: ["Etna DOC"],
      vintages: [
        v(
          2023,
          3,
          "drink",
          "A rainy May and June brought mildew, then drought; some growers lost most of their crop. Concentrated whites, uneven reds."
        ),
        v(
          2022,
          4,
          "drink",
          "Little rain but few heat spikes, with showers in August. Charming, fruity reds with softer acidity."
        ),
        v(
          2021,
          4,
          "drink-or-hold",
          "Very dry and hot, with early picking and rain in early October. Ripe reds that still have grip."
        ),
        v(
          2020,
          4,
          "drink-or-hold",
          "A dry winter and a rainy summer; altitude kept the acidity. Elegant rather than powerful."
        ),
        v(
          2019,
          5,
          "drink-or-hold",
          "A cold spring cut the crop, then a hot summer and a cool October. Ripe yet fresh, with a long life ahead."
        ),
        v(
          2018,
          4,
          "drink-or-hold",
          "Rainy and humid, with a lot of work in the vineyard. Linear, high-acid wines; the whites stand out."
        ),
        v(
          2017,
          3,
          "drink",
          "Hot and very dry, with warm nights and an early harvest. Ripe, forward wines, not for long ageing."
        ),
        v(
          2016,
          5,
          "drink-or-hold",
          "Steady weather with no extremes. Concentrated, mineral reds, typical of the mountain."
        ),
        v(
          2015,
          4,
          "drink-or-hold",
          "A snowy winter and a very hot summer; rot forced careful picking. Firm, mineral reds, lower in alcohol."
        ),
        v(
          2014,
          5,
          "drink-or-hold",
          "Warm, dry months, then cold at the end of October. Rich yet silky reds with high acidity, in contrast with much of mainland Italy."
        ),
        v(
          2013,
          3,
          "drink",
          "A cold, rainy season with a very late, small harvest. Some austere reds; the north slope did best."
        ),
        v(
          2012,
          4,
          "drink",
          "Very hot, with no rain from May to October. Growers who waited for the October rain found balance."
        ),
        v(
          2011,
          4,
          "drink",
          "Heavy winter snow, a cool season and a late harvest. Structured, fresh, harmonious reds."
        ),
        v(
          2010,
          4,
          "drink",
          "A dry spring and a late-October harvest. Mid-weight reds with good acidity."
        ),
      ],
    },
  ],

  alsace: [
    {
      id: "alsace",
      title: "Alsace",
      description:
        "Riesling, Gewürztraminer, Pinot Gris and the other whites of the region, with a growing share of Pinot Noir.",
      vintages: [
        v(
          2023,
          4,
          "drink-or-hold",
          "Summer heat and drought delayed the harvest. Crisp, defined wines, lower in alcohol than 2022."
        ),
        v(
          2022,
          4,
          "drink-or-hold",
          "A hot, dry spring and fierce summer heat; a long, uneven harvest. Expressive dry wines and good Pinot Noir."
        ),
        v(
          2021,
          3,
          "drink-or-hold",
          "Frost, a cold, wet spring and mildew cut the crop by about a fifth. A late harvest of tense Riesling."
        ),
        v(
          2020,
          4,
          "drink-or-hold",
          "An early start and a hot, dry summer with low yields. Outstanding Pinot Noir."
        ),
        v(
          2019,
          5,
          "drink-or-hold",
          "A hot, dry midsummer, rain in August and an ideal September. Precise, structured wines; a great year for Riesling."
        ),
        v(
          2018,
          4,
          "drink-or-hold",
          "A wet first half and a hot, dry summer. A generous crop, with rich Pinot Gris and Pinot Noir."
        ),
        v(
          2017,
          4,
          "drink",
          "Severe April frost and a very early harvest. A small crop of perfumed, concentrated wines."
        ),
        v(
          2016,
          4,
          "drink",
          "A cool, wet start and a warm, dry summer. A normal crop of classic, fresh wines."
        ),
        v(
          2015,
          5,
          "drink",
          "Heat and drought, with rain in August just in time. Ripe wines from every grape; outstanding Pinot Noir."
        ),
        v(
          2014,
          3,
          "drink",
          "A cool August and fruit-fly damage demanded strict sorting. Lean, high-acid wines; Riesling did best."
        ),
        v(
          2013,
          3,
          "drink",
          "A wet, cold spring and a late, small harvest. Fresh, precise dry wines."
        ),
        v(
          2012,
          4,
          "drink",
          "A cool spring, a hot August and a cool September. Balanced wines; Pinot Gris did best."
        ),
        v(
          2011,
          3,
          "drink",
          "A very early season and a wet early summer. Fruity, lighter wines for early drinking."
        ),
        v(
          2010,
          4,
          "drink",
          "A harsh winter and poor flowering gave a tiny crop. Concentrated, high-acid wines; Riesling has aged well."
        ),
      ],
    },
  ],
}

export function getVintageCharts(regionSlug: string): VintageChart[] {
  return VINTAGE_CHARTS[regionSlug] ?? []
}

export function hasVintageChart(regionSlug: string) {
  return getVintageCharts(regionSlug).length > 0
}

/** One group of a region's wines, as counted by `getRegionVintageCounts`. */
export type VintageCount = {
  year: string | null
  classification: string | null
  type: string | null
  count: number
}

/** How many of the region's wines a chart row is about. */
export function countWines(
  counts: VintageCount[],
  chart: Pick<VintageChart, "classifications" | "types">,
  year: number
) {
  return counts
    .filter(
      (row) =>
        row.year === String(year) &&
        (!chart.classifications ||
          (row.classification !== null &&
            chart.classifications.includes(row.classification))) &&
        (!chart.types || (row.type !== null && chart.types.includes(row.type)))
    )
    .reduce((sum, row) => sum + row.count, 0)
}

/** Link to the search page, filtered to the wines a chart row is about. */
export function vintageWinesHref(
  regionName: string,
  chart: Pick<VintageChart, "classifications" | "types">,
  year: number
) {
  const params = new URLSearchParams()
  params.append("regions", regionName)
  params.append("years", String(year))
  for (const name of chart.classifications ?? []) {
    params.append("denominations", name)
  }
  for (const type of chart.types ?? []) params.append("types", type)
  return `/explore?${params}`
}

/** The regions that have a chart, in the order they are written above. */
export const VINTAGE_REGION_SLUGS = Object.keys(VINTAGE_CHARTS)

/** The newest years of a chart, for a preview of it. */
export function recentVintages(chart: VintageChart, limit = 6) {
  return chart.vintages.slice(0, limit)
}

type WineOrigin = {
  region_slug: string | null
  classification: string | null
  type: string | null
  year: string | null
}

/**
 * What the charts say about a wine's own year: the row of the first chart of
 * its region that is about this kind of wine. Nothing for a wine without a
 * year, from a year the chart does not go back to, or of a kind no chart
 * covers (a Tuscan IGT is not a Brunello).
 */
export function findWineVintage(wine: WineOrigin) {
  if (!wine.region_slug || !wine.year || !/^\d{4}$/.test(wine.year)) return null

  const year = Number(wine.year)
  for (const chart of getVintageCharts(wine.region_slug)) {
    const { classifications, types, except } = chart
    if (
      classifications &&
      !(wine.classification && classifications.includes(wine.classification))
    ) {
      continue
    }
    if (types && !(wine.type && types.includes(wine.type))) continue
    if (wine.classification && except?.includes(wine.classification)) continue

    const vintage = chart.vintages.find((item) => item.year === year)
    if (vintage) return { regionSlug: wine.region_slug, chart, vintage }
  }
  return null
}

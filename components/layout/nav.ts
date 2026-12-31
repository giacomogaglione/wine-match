type NavLink = { href: string; label: string }
type NavGroup = { title: string; links: NavLink[] }

export type NavItem = {
  label: string
  /** Where the label itself leads, and the "see all" link of its panel. */
  href: string
  /** Text of the "see all" link at the foot of the panel. */
  all?: string
  /** Columns of the dropdown panel. Without them the item is a plain link. */
  groups?: NavGroup[]
}

const denomination = (name: string): NavLink => ({
  href: `/explore?denominations=${encodeURIComponent(name)}`,
  // "Barolo DOCG" reads better in a menu as "Barolo".
  label: name.replace(/ (DOCG|DOC|IGT)$/, ""),
})

/** The header menu. Curated shortcuts; every panel ends in its full list. */
export const NAV: NavItem[] = [
  {
    label: "Wines",
    href: "/explore",
    all: "All wines",
    groups: [
      {
        title: "By type",
        links: [
          { href: "/explore?types=Red", label: "Red wines" },
          { href: "/explore?types=White", label: "White wines" },
          { href: "/explore?types=Sparkling", label: "Sparkling wines" },
          {
            href: `/explore?types=${encodeURIComponent("Rosé")}`,
            label: "Rosé wines",
          },
          { href: "/explore?types=Dessert", label: "Dessert wines" },
        ],
      },
      {
        title: "Best of",
        links: [
          { href: "/explore?rating=95", label: "Rated 95 and above" },
          { href: "/explore?rating=90", label: "Rated 90 and above" },
          { href: "/explore?sort=newest", label: "Newest vintages" },
          { href: "/compare", label: "Compare wines" },
        ],
      },
      {
        title: "Denominations",
        links: [
          "Barolo DOCG",
          "Brunello di Montalcino DOCG",
          "Chianti Classico DOCG",
          "Barbaresco DOCG",
          "Etna DOC",
        ].map(denomination),
      },
    ],
  },
  {
    label: "Countries",
    href: "/countries",
    all: "All countries",
    groups: [
      {
        title: "Most wines",
        links: [
          { href: "/countries/italy", label: "Italy" },
          { href: "/countries/france", label: "France" },
          { href: "/countries/spain", label: "Spain" },
          { href: "/countries/germany", label: "Germany" },
        ],
      },
      {
        title: "Also",
        links: [
          { href: "/countries/slovenia", label: "Slovenia" },
          { href: "/countries/argentine", label: "Argentina" },
          { href: "/countries/austria", label: "Austria" },
          { href: "/countries/portugal", label: "Portugal" },
        ],
      },
    ],
  },
  {
    label: "Regions",
    href: "/regions",
    all: "All regions",
    groups: [
      {
        title: "Italy",
        links: [
          { href: "/regions/piedmont", label: "Piedmont" },
          { href: "/regions/tuscany", label: "Tuscany" },
          { href: "/regions/sicily", label: "Sicily" },
          { href: "/regions/veneto", label: "Veneto" },
          { href: "/regions/south-tyrol", label: "South Tyrol" },
        ],
      },
      {
        title: "France",
        links: [
          { href: "/regions/burgundy", label: "Burgundy" },
          { href: "/regions/bordeaux", label: "Bordeaux" },
        ],
      },
    ],
  },
  { label: "Vintages", href: "/vintages" },
  { label: "Producers", href: "/producers" },
]

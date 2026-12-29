import Link from "next/link"

import { Logo } from "./logo"

const COLUMNS = [
  {
    title: "Wines",
    links: [
      { href: "/explore", label: "All wines" },
      { href: "/explore?types=Red", label: "Red wines" },
      { href: "/explore?types=White", label: "White wines" },
      { href: "/compare", label: "Compare" },
    ],
  },
  {
    title: "Browse",
    links: [
      { href: "/countries", label: "Countries" },
      { href: "/regions", label: "Regions" },
      { href: "/producers", label: "Producers" },
    ],
  },
  {
    title: "Popular regions",
    links: [
      { href: "/regions/piedmont", label: "Piedmont" },
      { href: "/regions/tuscany", label: "Tuscany" },
      { href: "/regions/bordeaux", label: "Bordeaux" },
      { href: "/regions/burgundy", label: "Burgundy" },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t">
      <div className="container-page grid gap-10 py-12 md:grid-cols-5">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            A directory of wines, producers and regions, with critic scores side
            by side.
          </p>
        </div>
        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h2 className="text-sm font-semibold">{column.title}</h2>
            <ul className="mt-3 flex flex-col gap-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container-page border-t py-6 text-xs text-muted-foreground">
        © {new Date().getFullYear()} Wine Match
      </div>
    </footer>
  )
}

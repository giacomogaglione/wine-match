import Link from "next/link"
import { CompareMenu } from "@/components/comparison/compare-menu"
import { SearchCommand } from "@/components/search/search-command"

import { Logo } from "./logo"
import { MobileNav } from "./mobile-nav"
import { NAV_LINKS } from "./nav"
import { ThemeToggle } from "./theme-toggle"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-2">
        <MobileNav />
        <Logo />
        <nav className="ml-8 hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <SearchCommand />
          <CompareMenu />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

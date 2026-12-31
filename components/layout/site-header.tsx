import { UserMenu } from "@/components/auth/user-menu"
import { CompareMenu } from "@/components/comparison/compare-menu"
import { SearchCommand } from "@/components/search/search-command"

import { Logo } from "./logo"
import { MainNav } from "./main-nav"
import { MobileNav } from "./mobile-nav"
import { ThemeToggle } from "./theme-toggle"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className="container-page flex h-16 items-center gap-2">
        <MobileNav />
        <Logo />
        <MainNav />
        <div className="ml-auto flex items-center gap-1">
          <SearchCommand />
          <CompareMenu />
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  )
}

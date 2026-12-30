"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { MenuIcon } from "lucide-react"

import { NAV } from "./nav"

export function MobileNav() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          className="md:hidden"
          aria-label="Open menu"
        >
          <MenuIcon />
        </Button>
      </SheetTrigger>
      <SheetContent side="left">
        <SheetHeader>
          <SheetTitle className="font-display text-xl">Wine Match</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1 overflow-y-auto px-4 pb-6">
          {NAV.map((entry) => (
            <div key={entry.href} className="border-b py-2 last:border-b-0">
              <Link
                href={entry.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2 text-base font-medium hover:bg-muted"
              >
                {entry.all ?? entry.label}
              </Link>
              {/* The first column of each panel: its most useful shortcuts. */}
              {entry.groups?.[0].links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-1.5 pl-6 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
          <Link
            href="/compare"
            onClick={() => setOpen(false)}
            className="rounded-lg px-3 py-2 text-base font-medium hover:bg-muted"
          >
            Compare
          </Link>
        </nav>
      </SheetContent>
    </Sheet>
  )
}

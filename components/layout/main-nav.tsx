"use client"

import Link from "next/link"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import { ArrowRightIcon } from "lucide-react"

import { NAV } from "./nav"

const item =
  "h-9 rounded-lg bg-transparent px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"

/** The desktop header menu: dropdown panels of shortcuts, plus plain links. */
export function MainNav() {
  return (
    <NavigationMenu viewport={false} className="ml-6 hidden md:flex">
      <NavigationMenuList className="gap-1">
        {NAV.map((entry) => (
          <NavigationMenuItem key={entry.href}>
            {entry.groups ? (
              <>
                <NavigationMenuTrigger className={item}>
                  {entry.label}
                </NavigationMenuTrigger>
                <NavigationMenuContent className="p-4">
                  <div className="flex gap-8">
                    {entry.groups.map((group) => (
                      <div key={group.title} className="w-44">
                        <p className="px-2 pb-1 text-xs font-medium tracking-widest text-muted-foreground uppercase">
                          {group.title}
                        </p>
                        <ul>
                          {group.links.map((link) => (
                            <li key={link.href}>
                              <NavigationMenuLink asChild>
                                <Link href={link.href}>{link.label}</Link>
                              </NavigationMenuLink>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                  <NavigationMenuLink asChild>
                    <Link
                      href={entry.href}
                      className="mt-3 flex-row border-t pt-3 font-medium text-primary"
                    >
                      {entry.all}
                      <ArrowRightIcon aria-hidden="true" />
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuContent>
              </>
            ) : (
              <NavigationMenuLink asChild className={item}>
                <Link href={entry.href}>{entry.label}</Link>
              </NavigationMenuLink>
            )}
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  )
}

import { Suspense } from "react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"
import { CellarRowActions } from "@/components/account/cellar-row-actions"
import { PageHeader } from "@/components/page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { bottleTile } from "@/components/wine/bottle-image"
import { WineCard, WineGrid } from "@/components/wine/wine-card"
import { getCellar, getFavouriteWines } from "@/lib/account"
import { getUser } from "@/lib/auth/server"
import { bottleSizeLabel } from "@/lib/cellar"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false },
}

const euro = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
})
const day = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "UTC",
})

function EmptySection({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-2xl border border-dashed p-8 text-muted-foreground">
      <p>{children}</p>
      <Button asChild variant="outline">
        <Link href="/explore">Explore wines</Link>
      </Button>
    </div>
  )
}

async function Account() {
  const user = await getUser()
  // proxy.ts already redirects; this covers a session that just expired.
  if (!user) redirect("/auth/sign-in?next=/account")

  const [cellar, favourites] = await Promise.all([
    getCellar(user.id),
    getFavouriteWines(user.id),
  ])

  const bottles = cellar.reduce((sum, row) => sum + row.entry.quantity, 0)
  const spent = cellar.reduce(
    (sum, row) =>
      sum + Number(row.entry.purchase_price ?? 0) * row.entry.quantity,
    0
  )

  return (
    <>
      <PageHeader
        eyebrow="Your account"
        title={user.name || "Welcome"}
        description={user.email}
      />

      <div className="container-page flex flex-col gap-16 pb-20">
        <section aria-labelledby="cellar" className="scroll-mt-24">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <h2 id="cellar" className="font-display text-3xl font-medium">
              My cellar
            </h2>
            {cellar.length > 0 && (
              <p className="text-sm text-muted-foreground">
                {bottles} {bottles === 1 ? "bottle" : "bottles"} of{" "}
                {cellar.length} {cellar.length === 1 ? "wine" : "wines"}
                {spent > 0 && ` · ${euro.format(spent)} spent`}
              </p>
            )}
          </div>

          {cellar.length === 0 ? (
            <EmptySection>
              Your cellar is empty. Open any wine and choose “Add to cellar” to
              keep track of the bottles you own.
            </EmptySection>
          ) : (
            <ul className="divide-y rounded-2xl border bg-card">
              {cellar.map(({ entry, wine }) => (
                <li key={wine.id} className="flex gap-4 p-4">
                  <Link
                    href={`/wines/${wine.slug}`}
                    prefetch={false}
                    tabIndex={-1}
                    aria-hidden="true"
                    className={cn(
                      "relative size-20 shrink-0 overflow-hidden rounded-lg",
                      bottleTile(wine.image)
                    )}
                  >
                    {wine.image && (
                      <Image
                        src={wine.image}
                        alt=""
                        fill
                        sizes="80px"
                        className="object-contain p-1.5"
                      />
                    )}
                  </Link>
                  <div className="flex min-w-0 grow flex-col gap-1">
                    <h3 className="font-display text-lg leading-snug font-medium">
                      <Link
                        href={`/wines/${wine.slug}`}
                        prefetch={false}
                        className="decoration-primary/40 underline-offset-4 hover:underline"
                      >
                        {wine.name}
                      </Link>
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {[wine.producer, entry.vintage ?? wine.year]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    <p className="text-sm">
                      <span className="font-medium">
                        {entry.quantity}{" "}
                        {entry.quantity === 1 ? "bottle" : "bottles"}
                      </span>
                      {[
                        bottleSizeLabel(entry.bottle_size),
                        entry.purchase_price &&
                          `${euro.format(Number(entry.purchase_price))} each`,
                        (entry.purchase_date || entry.purchase_place) &&
                          [
                            "bought",
                            entry.purchase_date &&
                              day.format(new Date(entry.purchase_date)),
                            entry.purchase_place &&
                              `at ${entry.purchase_place}`,
                          ]
                            .filter(Boolean)
                            .join(" "),
                        entry.location && `kept in ${entry.location}`,
                      ]
                        .filter(Boolean)
                        .map((part) => ` · ${part}`)
                        .join("")}
                    </p>
                    {entry.tags.length > 0 && (
                      <ul className="flex flex-wrap gap-1.5 pt-0.5">
                        {entry.tags.map((tag) => (
                          <li key={tag}>
                            <Badge variant="secondary">{tag}</Badge>
                          </li>
                        ))}
                      </ul>
                    )}
                    {entry.note && (
                      <p className="text-sm whitespace-pre-line text-muted-foreground">
                        {entry.note}
                      </p>
                    )}
                  </div>
                  <div className="shrink-0">
                    <CellarRowActions
                      wine={{ id: wine.id, name: wine.name, year: wine.year }}
                      entry={entry}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="favourites" className="scroll-mt-24">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
            <h2 id="favourites" className="font-display text-3xl font-medium">
              Favourites
            </h2>
            {favourites.length > 0 && (
              <p className="text-sm text-muted-foreground">
                {favourites.length} {favourites.length === 1 ? "wine" : "wines"}
              </p>
            )}
          </div>

          {favourites.length === 0 ? (
            <EmptySection>
              No favourites yet. Tap the heart on any wine to save it here.
            </EmptySection>
          ) : (
            <WineGrid>
              {favourites.map((wine) => (
                <WineCard key={wine.id} wine={wine} />
              ))}
            </WineGrid>
          )}
        </section>
      </div>
    </>
  )
}

function AccountSkeleton() {
  return (
    <div className="container-page flex flex-col gap-6 py-10">
      <Skeleton className="h-12 w-72" />
      <Skeleton className="h-6 w-56" />
      <Skeleton className="mt-8 h-48 w-full rounded-2xl" />
    </div>
  )
}

// Reading the session reads cookies, so the page renders per request.
export default function AccountPage() {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <Account />
    </Suspense>
  )
}

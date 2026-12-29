import Image from "next/image"
import Link from "next/link"
import type { Producer } from "@/types/types"

import { CountryFlag } from "./country-flag"

export function ProducerCard({ producer }: { producer: Producer }) {
  return (
    <Link
      href={`/producers/${producer.slug}`}
      className="flex items-center gap-4 rounded-xl border bg-card p-4 transition-colors hover:border-primary/40"
    >
      {/* Producer logos are drawn for a light background. */}
      <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-white">
        {producer.image && (
          <Image
            src={producer.image}
            alt=""
            fill
            sizes="64px"
            className="object-contain p-1.5"
          />
        )}
      </span>
      <span className="min-w-0">
        <span className="block truncate font-display text-lg font-medium">
          {producer.name}
        </span>
        <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <CountryFlag src={producer.country_flag} />
          <span className="truncate">
            {[producer.region, producer.country].filter(Boolean).join(" · ")}
          </span>
        </span>
        <span className="text-sm text-muted-foreground">
          {producer.count_wines} {producer.count_wines === 1 ? "wine" : "wines"}
        </span>
      </span>
    </Link>
  )
}

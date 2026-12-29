import Link from "next/link"
import CountryFlag from "@/components/cards/country-flag"
import type { WineSummary } from "@/types/types"

interface ILocationInfoProps {
  wine: WineSummary
}

export default function LocationInfo({ wine }: ILocationInfoProps) {
  return (
    <div className="mt-1 flex items-center text-sm font-normal text-slate-600 dark:text-slate-400">
      <CountryFlag src={wine.country_flag} country={wine.country} />
      <Link
        href={`/regions/${wine.region_slug}`}
        className="hover:underline hover:decoration-slate-400 dark:hover:decoration-slate-600"
        prefetch={false}
      >
        {wine.region}
      </Link>
      {", "}
      &nbsp;
      <Link
        href={`/countries/${wine.country_slug}`}
        className="hover:underline hover:decoration-slate-400 dark:hover:decoration-slate-600"
        prefetch={false}
      >
        {wine.country}
      </Link>
    </div>
  )
}

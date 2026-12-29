import Link from "next/link"
import BlurImage from "@/components/blur-image"
import type { Region } from "@/types/types"

interface IRegionCardProps {
  region: Region
}

export default function RegionCard({ region }: IRegionCardProps) {
  return (
    <div className="flex scale-100 overflow-hidden rounded-xl bg-slate-100/75 p-2 shadow-xl dark:bg-slate-800/75">
      <BlurImage imgSrc={region.country_flag} imgAlt={region.country} />
      <div className="w-full px-4 pt-1 pb-2 text-sm font-medium text-slate-800 dark:text-slate-300">
        <Link href={`/regions/${region.slug}`}>
          <span className="link-underline link link-underline-black">
            {region.name}
          </span>
        </Link>
        <p className="mt-1 mb-10 text-sm font-normal tracking-tight text-slate-600 dark:text-slate-400">
          <span className="flex items-center">Wines: {region.count_wines}</span>
        </p>
      </div>
    </div>
  )
}

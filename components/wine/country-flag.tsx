import Image from "next/image"
import { cn } from "@/lib/utils"

type Props = {
  src?: string | null
  className?: string
}

/** Small round country flag. Decorative: the country name sits next to it. */
export function CountryFlag({ src, className }: Props) {
  if (!src) return null
  return (
    <span
      className={cn(
        "relative inline-block size-4 shrink-0 overflow-hidden rounded-full",
        className
      )}
    >
      <Image src={src} alt="" fill sizes="16px" className="object-cover" />
    </span>
  )
}

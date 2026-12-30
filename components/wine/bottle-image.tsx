import Image from "next/image"
import { cn } from "@/lib/utils"
import { WineIcon } from "lucide-react"

type Props = {
  src?: string | null
  alt?: string | null
  /** `sizes` hint for next/image; defaults to a card-sized image. */
  sizes?: string
  priority?: boolean
  className?: string
}

/**
 * Tile colour for a bottle photo. JPG photos have a white background of their
 * own, so they keep a white tile in dark mode too; PNGs are transparent.
 */
export const bottleTile = (src?: string | null) =>
  cn("bg-tile", src && /\.jpe?g$/i.test(src) && "dark:bg-white")

/** A bottle photo on a soft tile. Fills its parent; give the parent a size. */
export function BottleImage({
  src,
  alt,
  sizes = "(max-width: 640px) 50vw, 300px",
  priority,
  className,
}: Props) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl",
        bottleTile(src),
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt ?? ""}
          fill
          sizes={sizes}
          priority={priority}
          className="object-contain p-4 transition-transform duration-500 group-hover/card:scale-105"
        />
      ) : (
        <div className="flex size-full items-center justify-center text-muted-foreground/40">
          <WineIcon className="size-10" aria-hidden="true" />
        </div>
      )}
    </div>
  )
}

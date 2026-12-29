import Image from "next/image"

type Props = {
  src?: string | null
  country?: string | null
}

/** Small round country flag shown next to a region/country label. */
export default function CountryFlag({ src, country }: Props) {
  return (
    <div className="relative mr-2 h-4 w-4 rounded-full">
      {src && (
        <Image
          src={src}
          alt={country ?? ""}
          fill
          className="rounded-full object-cover"
          sizes="16px"
        />
      )}
    </div>
  )
}

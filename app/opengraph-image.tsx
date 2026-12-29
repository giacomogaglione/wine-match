import { ImageResponse } from "next/og"
import { BRAND, OG_SIZE, ogFonts, ogImageUrl, OgLogo } from "@/lib/og"
import { getStats, getWineCardsByIds } from "@/lib/queries"

export const alt = "Wine Match: search, explore and compare wines"
export const size = OG_SIZE
export const contentType = "image/png"

// Three standard bottles that sit well next to each other.
const BOTTLE_IDS = [188, 7116, 38]

const number = new Intl.NumberFormat("en")

/** The site-wide share image: headline, key numbers and three top bottles. */
export default async function Image() {
  const [stats, wines, fonts] = await Promise.all([
    getStats(),
    getWineCardsByIds(BOTTLE_IDS),
    ogFonts(),
  ])
  const bottles = BOTTLE_IDS.flatMap((id) => {
    const image = wines.find((wine) => wine.id === id)?.image
    return image ? [image] : []
  })

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: BRAND.paper,
        color: BRAND.ink,
        fontFamily: "Geist",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          width: 700,
        }}
      >
        <OgLogo />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontFamily: "Fraunces",
              fontSize: 84,
              lineHeight: 1,
              letterSpacing: -2,
            }}
          >
            Find the bottle worth opening.
          </div>
          <div
            style={{
              marginTop: 28,
              fontSize: 28,
              lineHeight: 1.35,
              color: BRAND.muted,
            }}
          >
            Search, explore and compare wines by critic scores, grape, region
            and producer.
          </div>
        </div>
        <div style={{ display: "flex", gap: 36, fontSize: 24 }}>
          {[
            [stats.wines, "wines"],
            [stats.producers, "producers"],
            [stats.countries, "countries"],
          ].map(([value, label]) => (
            <div key={label} style={{ display: "flex", gap: 8 }}>
              <span style={{ fontWeight: 600 }}>
                {number.format(Number(value))}
              </span>
              <span style={{ color: BRAND.muted }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
      <div
        style={{
          display: "flex",
          width: 500,
          alignItems: "flex-end",
          justifyContent: "center",
          gap: 20,
          background: BRAND.burgundy,
          padding: "0 28px 52px",
          overflow: "hidden",
        }}
      >
        {bottles.map((src, index) => (
          <img
            key={src}
            src={ogImageUrl(src, 520)}
            alt=""
            height={index === 1 ? 520 : 440}
          />
        ))}
      </div>
    </div>,
    { ...size, fonts }
  )
}

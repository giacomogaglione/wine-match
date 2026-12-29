import { ImageResponse } from "next/og"
import { BRAND, OG_SIZE, ogFonts, ogImageUrl, OgLogo } from "@/lib/og"
import { getWineBySlug } from "@/lib/queries"
import { wineRating } from "@/lib/wine-facts"

export const alt = "Wine details on Wine Match"
export const size = OG_SIZE
export const contentType = "image/png"

type Props = { params: Promise<{ slug: string }> }

/** Share image for one wine: its bottle, name, origin and critic rating. */
export default async function Image({ params }: Props) {
  const { slug } = await params
  const [wine, fonts] = await Promise.all([
    getWineBySlug(decodeURIComponent(slug)),
    ogFonts(),
  ])

  const rating = wine ? wineRating(wine) : null
  const origin = [wine?.region, wine?.country].filter(Boolean).join(" · ")
  const kicker = [wine?.type, wine?.year, wine?.classification]
    .filter(Boolean)
    .join("  ·  ")
  const name = wine?.name ?? "Wine not found"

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
          width: 420,
          alignItems: "center",
          justifyContent: "center",
          background: BRAND.tile,
        }}
      >
        {wine?.image && (
          <img
            src={ogImageUrl(wine.image, 540)}
            alt=""
            height={540}
            width={340}
            style={{ objectFit: "contain" }}
          />
        )}
      </div>
      <div
        style={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 56,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 24,
              color: BRAND.burgundy,
              fontWeight: 600,
            }}
          >
            {kicker}
          </div>
          <div
            style={{
              marginTop: 16,
              fontFamily: "Fraunces",
              // Long names get a smaller size so they fit in four lines.
              fontSize: name.length > 60 ? 50 : name.length > 36 ? 60 : 72,
              lineHeight: 1.05,
              letterSpacing: -1.5,
            }}
          >
            {name}
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              marginTop: 24,
              fontSize: 28,
              gap: 6,
            }}
          >
            <span style={{ fontWeight: 600 }}>{wine?.producer}</span>
            <span style={{ color: BRAND.muted }}>{origin}</span>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
          }}
        >
          {rating ? (
            <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
              <span
                style={{
                  fontFamily: "Fraunces",
                  fontSize: 96,
                  lineHeight: 1,
                  color: BRAND.burgundy,
                }}
              >
                {rating.score}
              </span>
              <span style={{ fontSize: 24, color: BRAND.muted }}>
                / 100 · {rating.critics}{" "}
                {rating.critics === 1 ? "critic" : "critics"}
              </span>
            </div>
          ) : (
            <div style={{ display: "flex" }} />
          )}
          <OgLogo size={48} />
        </div>
      </div>
    </div>,
    { ...size, fonts }
  )
}

import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { BRAND, LOGO_DATA_URI } from "./brand"
import { SITE_NAME } from "./site"

export const OG_SIZE = { width: 1200, height: 630 }

const font = (file: string) =>
  readFile(join(process.cwd(), "assets/fonts", file))

/** Fonts for generated images: Fraunces for headings, Geist for text. */
export async function ogFonts() {
  const [fraunces, geist, geistBold] = await Promise.all([
    font("fraunces-latin-600-normal.woff"),
    font("geist-sans-latin-400-normal.woff"),
    font("geist-sans-latin-600-normal.woff"),
  ])
  return [
    { name: "Fraunces", data: fraunces, weight: 600 as const },
    { name: "Geist", data: geist, weight: 400 as const },
    { name: "Geist", data: geistBold, weight: 600 as const },
  ]
}

/**
 * A smaller copy of a Cloudinary bottle photo, as PNG, with the transparent
 * margin trimmed off so the bottle fills the image. The originals are large
 * and image generation has to download them.
 */
export function ogImageUrl(url: string, height: number) {
  return url.replace(
    "/image/upload/",
    `/image/upload/e_trim/c_fit,h_${height},f_png/`
  )
}

/** Logo mark and wordmark, as used in the site header. */
export function OgLogo({ size = 56 }: { size?: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={LOGO_DATA_URI} width={size} height={size} alt="" />
      <div
        style={{
          display: "flex",
          fontFamily: "Geist",
          fontWeight: 600,
          fontSize: size * 0.55,
          letterSpacing: -0.5,
          color: BRAND.ink,
        }}
      >
        Wine
        <span style={{ color: BRAND.burgundy, marginLeft: size * 0.14 }}>
          Match
        </span>
      </div>
    </div>
  )
}

export { BRAND, SITE_NAME }

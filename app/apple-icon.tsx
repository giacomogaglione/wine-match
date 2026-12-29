import { ImageResponse } from "next/og"
import { BRAND, LOGO_DATA_URI } from "@/lib/brand"

export const size = { width: 180, height: 180 }
export const contentType = "image/png"

/** Home-screen icon: the logo mark on the paper background. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: BRAND.paper,
      }}
    >
      {}
      <img src={LOGO_DATA_URI} width={140} height={140} alt="" />
    </div>,
    size
  )
}

import type { NextApiRequest, NextApiResponse } from "next"
import { getWineById } from "@/lib/queries"

// Full wine record for the compare page, which only has search-hit fields.
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const id = Number(req.query.id)

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid wine id" })
  }

  const wine = await getWineById(id)

  if (!wine) return res.status(404).json({ error: "Wine not found" })

  res.setHeader(
    "Cache-Control",
    "public, s-maxage=86400, stale-while-revalidate"
  )
  return res.status(200).json(wine)
}

import { getWineById } from "@/lib/queries"

// Full wine record for the compare page, which only has search-hit fields.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const id = Number((await params).id)

  if (!Number.isInteger(id) || id <= 0) {
    return Response.json({ error: "Invalid wine id" }, { status: 400 })
  }

  const wine = await getWineById(id)

  if (!wine) {
    return Response.json({ error: "Wine not found" }, { status: 404 })
  }

  return Response.json(wine, {
    headers: {
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate",
    },
  })
}

import { getSaved } from "@/lib/account"
import { getUser } from "@/lib/auth/server"

/** The signed-in user's favourite ids and cellar entries. */
export async function GET() {
  const user = await getUser()
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 })

  return Response.json(await getSaved(user.id), {
    headers: { "Cache-Control": "private, no-store" },
  })
}

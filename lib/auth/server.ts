import { createNeonAuth } from "@neon/auth/next/server"

/**
 * Server side of Neon's managed auth (Better Auth). Users and sessions live in
 * the `neon_auth` schema of the same database as the wines.
 */
export const auth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
})

/** The signed-in user, or null. Reads cookies, so it makes a route dynamic. */
export async function getUser() {
  const { data: session } = await auth.getSession()
  return session?.user ?? null
}

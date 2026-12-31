import { auth } from "@/lib/auth/server"

// Sends visitors without a session to the sign-in page.
export default auth.middleware({ loginUrl: "/auth/sign-in" })

export const config = {
  matcher: ["/account/:path*"],
}

import { redirect } from "next/navigation"

// /wines used to be a second copy of the search page.
export default function WinesPage() {
  redirect("/explore")
}

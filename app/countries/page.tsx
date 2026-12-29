import type { Metadata } from "next"
import CountryCard from "@/components/cards/country-card"
import { getCountries } from "@/lib/queries"

export const metadata: Metadata = { title: "Countries" }
export const dynamic = "force-static"

export default async function CountriesPage() {
  const countries = await getCountries()

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {countries.map((country) => (
        <CountryCard key={country.id} country={country} />
      ))}
    </div>
  )
}

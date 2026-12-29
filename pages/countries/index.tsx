import CountryCard from "@/components/cards/country-card"
import { getCountries } from "@/lib/queries"

export default function Countries({ countries }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {countries.map((country) => (
        <CountryCard key={country.id} country={country} />
      ))}
    </div>
  )
}

export const getStaticProps = async () => {
  return {
    props: { countries: await getCountries() },
  }
}

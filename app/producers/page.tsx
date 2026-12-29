import type { Metadata } from "next"
import ProducerCard from "@/components/cards/producer-card"
import { getProducers } from "@/lib/queries"

export const metadata: Metadata = { title: "Producers" }
export const dynamic = "force-static"

export default async function ProducersPage() {
  const producers = await getProducers(9)

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {producers.map((producer) => (
        <ProducerCard key={producer.id} producer={producer} />
      ))}
    </div>
  )
}

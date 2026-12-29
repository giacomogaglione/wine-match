import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { ProducerCard } from "@/components/wine/producer-card"
import { getProducers } from "@/lib/queries"

export const metadata: Metadata = {
  title: "Wine producers",
  description:
    "The producers with the most wines in the directory, with their story and bottles.",
}
export const dynamic = "force-static"

export default async function ProducersPage() {
  const producers = await getProducers(60)

  return (
    <>
      <PageHeader
        eyebrow="Browse"
        title="Producers"
        description="The 60 producers with the most wines in the directory. Use search to find any of the others."
      />
      <ul className="container-page grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {producers.map((producer) => (
          <li key={producer.id}>
            <ProducerCard producer={producer} />
          </li>
        ))}
      </ul>
    </>
  )
}

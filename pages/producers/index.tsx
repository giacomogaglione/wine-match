import ProducerCard from "@/components/cards/producer-card"
import { getProducers } from "@/lib/queries"

export default function Wineries({ producers }) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {producers.map((producer) => (
        <ProducerCard key={producer.id} producer={producer} />
      ))}
    </div>
  )
}

export const getStaticProps = async () => {
  return {
    props: { producers: await getProducers(9) },
  }
}

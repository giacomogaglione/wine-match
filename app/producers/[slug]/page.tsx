import { cache } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import BlurImage from "@/components/blur-image"
import CountryFlag from "@/components/cards/country-flag"
import WineCard from "@/components/cards/wine-card"
import { getProducerBySlug, getWinesByProducer } from "@/lib/queries"

type Props = { params: Promise<{ slug: string }> }

// Rendered on first visit and then cached (there are ~1,700 producers).
export const dynamic = "force-static"

export function generateStaticParams() {
  return []
}

const getProducer = cache(getProducerBySlug)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const producer = await getProducer(decodeURIComponent(slug))

  return producer ? { title: producer.name } : {}
}

export default async function ProducerPage({ params }: Props) {
  const { slug } = await params
  const producer = await getProducer(decodeURIComponent(slug))

  if (!producer) notFound()

  const relatedWines = await getWinesByProducer(producer.slug, 3)

  const items = [
    { label: "Foundation year", content: producer?.foundation_year },
    { label: "Hectares of vineyards", content: producer?.hectares },
    { label: "Grapes own", content: producer?.grapes_own },
    { label: "Yearly production", content: producer?.production_yearly },
    { label: "Enologist", content: producer?.enologist },
    { label: "Address", content: producer?.address },
  ].filter((item) => item.content)

  return (
    <>
      <div className="mt-3 flex w-full items-center py-2">
        <div className="text-2xl font-bold text-slate-800 dark:text-slate-300">
          {producer.name}
          <div className="my-1 flex items-center text-sm font-normal text-slate-600 dark:text-slate-400">
            <CountryFlag
              src={producer.country_flag}
              country={producer.country}
            />
            <Link
              href={`/regions/${producer.region_slug}`}
              className="hover:underline hover:decoration-slate-400 dark:hover:decoration-slate-600"
            >
              {producer.region}
            </Link>
            {",  "}
            <Link
              href={`/countries/${producer.country_slug}`}
              className="hover:underline hover:decoration-slate-400 dark:hover:decoration-slate-600"
            >
              {producer.country}
            </Link>
          </div>
        </div>
        <BlurImage
          imgSrc={producer.image}
          imgAlt={producer.name}
          height="4rem"
        />
      </div>
      <div className="flex flex-wrap overflow-hidden p-2">
        <div className="relative w-full overflow-hidden text-sm lg:w-2/3">
          <p className="mb-1 font-semibold">{producer.subtitle}</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {producer.desc}
          </p>
        </div>

        <div className="w-full pb-2 pt-1 text-sm font-medium text-slate-900 dark:text-slate-300 lg:w-1/3 lg:px-4">
          <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
            <div className=" bg-slate-100/75 dark:bg-slate-800/75 overflow-hidden shadow-xl style={{ backdropFilter: 'blur(10px)', }}">
              <table className="w-full table-auto text-left text-sm text-slate-500 dark:text-slate-400">
                <caption className="mt-4 text-xl font-semibold text-slate-800 dark:text-slate-300">
                  Producer facts
                </caption>
                <tbody>
                  {items.map((item) => (
                    <tr
                      key={item.label}
                      className="border-b hover:bg-slate-200/25 dark:border-slate-700 dark:hover:bg-slate-700/50"
                    >
                      <th
                        scope="row"
                        className="py-1 px-2 font-medium text-slate-600 dark:text-slate-400"
                      >
                        {item.label}
                      </th>
                      <td className="py-1 ">{item.content}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <div className="mb-2 text-xl font-semibold text-slate-800 dark:text-slate-300">
        Others from {producer?.name}
      </div>
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-3">
        {relatedWines.map((wine) => (
          <div
            className="flex p-2 rounded-xl bg-slate-100/60 dark:bg-slate-800/60 overflow-hidden shadow-xl scale-100 style={{ backdropFilter: 'blur(16px)' 'saturate(180%)',}}"
            key={wine.id}
          >
            <WineCard wine={wine} compareToggle={false} />
          </div>
        ))}
      </div>
    </>
  )
}

import { cache } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import BlurImage from "@/components/blur-image"
import { getWineBySlug } from "@/lib/queries"
import {
  EnjoySection,
  MainSection,
  OrganolepticSection,
  presentFacts,
} from "@/lib/wine-facts"

type Props = { params: Promise<{ slug: string }> }

// Wine pages are rendered on first visit and then cached, instead of
// building all ~8,000 of them on every deploy.
export const dynamic = "force-static"

export function generateStaticParams() {
  return []
}

const getWine = cache(getWineBySlug)

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const wine = await getWine(decodeURIComponent(slug))

  if (!wine) return {}

  return {
    title: wine.name,
    openGraph: wine.image ? { images: [wine.image] } : undefined,
  }
}

/** A table of label/value rows. Sections with no rows are not rendered. */
function FactTable({
  caption,
  facts,
}: {
  caption?: string
  facts: { label: string; value: string }[]
}) {
  return (
    <div className="mt-2 overflow-hidden rounded-xl bg-slate-100/75 shadow-xl dark:bg-slate-800/75">
      <table className="w-full table-auto text-left text-sm text-slate-500 dark:text-slate-400">
        {caption && (
          <caption className="bg-slate-200/50 py-2 text-xl font-semibold text-slate-800 dark:bg-slate-700/50 dark:text-slate-300">
            {caption}
          </caption>
        )}
        <tbody>
          {facts.map((fact) => (
            <tr
              key={fact.label}
              className="border-b last:border-b-0 hover:bg-slate-200/25 dark:border-slate-700 dark:hover:bg-slate-700/50"
            >
              <th
                scope="row"
                className="px-2 py-1 font-medium text-slate-600 dark:text-slate-400"
              >
                {fact.label}
              </th>
              <td className="py-1">{fact.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default async function WinePage({ params }: Props) {
  const { slug } = await params
  const wine = await getWine(decodeURIComponent(slug))

  if (!wine) notFound()

  const mainFacts = presentFacts(MainSection, wine)
  const enjoyFacts = presentFacts(EnjoySection, wine)
  const organolepticFacts = presentFacts(OrganolepticSection, wine)
  // Food pairings lived only in the old database; none are stored yet.
  const pairings: string[] = []

  return (
    <>
      <div className="text-sm text-slate-600 dark:text-slate-400">
        <Link
          href={`/explore`}
          className="decoration-slate-400 hover:underline dark:decoration-slate-600"
        >
          {"Wines"}
        </Link>
        {" > "}
        <Link
          href={`/explore?types=${wine.type}`}
          className="decoration-slate-400 hover:underline dark:decoration-slate-600"
        >
          {wine.type}
        </Link>
        {" > "}
        <Link
          href={`/explore?countries=${wine.country}`}
          className="decoration-slate-400 hover:underline dark:decoration-slate-600"
        >
          {wine.country}
        </Link>
        {" > "}
        <Link
          href={`/explore?regions=${wine.region}`}
          className="decoration-slate-400 hover:underline dark:decoration-slate-600"
        >
          {wine.region}
        </Link>
        {" > "}
        <span className="font-medium">{wine.name}</span>
      </div>
      <div className="mx-auto flex flex-wrap">
        <BlurImage imgSrc={wine.image} imgAlt={wine.name} isLarge />
        <div className="mt-6 w-full lg:mt-0 lg:w-2/3 lg:py-6">
          <Link
            href={`/producers/${wine.producer_slug}`}
            className="text-medium font-medium text-slate-600 decoration-slate-400 hover:underline dark:text-slate-400 dark:decoration-slate-600"
          >
            {wine.producer}
          </Link>
          <div className="mb-2 text-2xl font-bold text-slate-800 dark:text-slate-300">
            {wine.name}
          </div>
          {wine.desc_short && (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {wine.desc_short}
            </p>
          )}
          <h2 className="mt-2 text-xl font-semibold text-slate-800 dark:text-slate-300">
            Facts about the wine
          </h2>
          <FactTable facts={mainFacts} />
        </div>
      </div>
      {(enjoyFacts.length > 0 || organolepticFacts.length > 0) && (
        <div className="my-4 grid gap-4 lg:grid-cols-3">
          {enjoyFacts.length > 0 && (
            <FactTable caption="To enjoy it" facts={enjoyFacts} />
          )}
          {organolepticFacts.length > 0 && (
            <div className="lg:col-span-2">
              <FactTable
                caption="Organoleptic facts"
                facts={organolepticFacts}
              />
            </div>
          )}
        </div>
      )}
      {pairings.length > 0 && (
        <>
          <h2 className="mb-2 text-xl font-semibold text-slate-800 dark:text-slate-300">
            Food that goes well with this wine
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {pairings.map((food) => (
              <div
                key={food}
                className="rounded-xl bg-slate-100/75 p-4 text-center text-sm font-medium text-slate-600 shadow-xl dark:bg-slate-800/75 dark:text-slate-400"
              >
                {food}
              </div>
            ))}
          </div>
        </>
      )}
    </>
  )
}

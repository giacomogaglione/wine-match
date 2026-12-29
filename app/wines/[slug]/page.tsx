import { cache } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import BlurImage from "@/components/blur-image"
import {
  EnjoySection,
  MainSection,
  OrganolepticSection,
} from "@/components/comparison/costants"
import { getWineBySlug } from "@/lib/queries"
import type { Pairing } from "@/types/types"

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

export default async function WinePage({ params }: Props) {
  const { slug } = await params
  const wine = await getWine(decodeURIComponent(slug))

  if (!wine) notFound()

  // Food pairings lived only in the old database.
  const relatedProducts = null as Pairing | null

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
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {wine.desc_short}
          </p>
          <div className="mt-2 text-xl font-semibold text-slate-800 dark:text-slate-300">
            Facts about the wine
          </div>

          <div className="relative mt-2 overflow-x-auto">
            <div className="bg-slate-100/75 rounded-xl dark:bg-slate-800/75 overflow-hidden shadow-xl style={{ backdropFilter: 'blur(10px)', }}">
              <table className="w-full table-auto text-left text-sm text-slate-500 dark:text-slate-400">
                <tbody>
                  {MainSection.map((item) => (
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
                      <td className="py-1">{item.content(wine)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <div className="my-4 flex flex-wrap">
        <div className="flex w-full lg:mt-0 lg:w-1/3 lg:py-2">
          <div className="relative mt-2 w-full overflow-x-auto lg:mr-4">
            <div className="rounded-xl bg-slate-100/75 dark:bg-slate-800/75 overflow-hidden shadow-xl style={{ backdropFilter: 'blur(10px)', }}">
              <table className="w-full table-auto text-left text-sm text-slate-500 dark:text-slate-400">
                <caption className="bg-slate-200/50 py-2 text-xl font-semibold text-slate-800 dark:bg-slate-700/50 dark:text-slate-300">
                  To enjoy it
                </caption>
                <tbody>
                  {EnjoySection.map((item) => (
                    <tr
                      key={item.label}
                      className="border-b hover:bg-slate-200/50 dark:border-slate-700 dark:hover:bg-slate-700/50"
                    >
                      <th
                        scope="row"
                        className="py-1 px-2 font-medium text-slate-600 dark:text-slate-400"
                      >
                        {item.label}
                      </th>
                      <td className="py-1">{item.content(wine)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="flex w-full lg:mt-0 lg:w-2/3 lg:py-2">
          <div className="relative mt-2 w-full overflow-x-auto">
            <div className="rounded-xl bg-slate-100/75 dark:bg-slate-800/75 overflow-hidden shadow-xl style={{ backdropFilter: 'blur(10px)', }}">
              <table className="w-full table-auto text-left text-sm text-slate-500 dark:text-slate-400">
                <caption className="bg-slate-200/50 py-2 text-xl font-semibold text-slate-800 dark:bg-slate-700/50 dark:text-slate-300">
                  Organoleptic facts
                </caption>
                <tbody>
                  {OrganolepticSection.map((item) => (
                    <tr
                      key={item.label}
                      className="border-b hover:bg-slate-200/50 dark:border-slate-700 dark:hover:bg-slate-700/50"
                    >
                      <th
                        scope="row"
                        className="py-1 px-2 font-medium text-slate-600 dark:text-slate-400"
                      >
                        {item.label}
                      </th>
                      <td className="py-1 ">{item.content(wine)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <div className="mb-2 text-xl font-semibold text-slate-800 dark:text-slate-300">
        Food that goes well with this wine
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col p-2 rounded-xl bg-slate-100/75 dark:bg-slate-800/75 overflow-hidden shadow-xl scale-100 style={{ backdropFilter: 'blur(10px)', }}">
          <div className="flex animate-pulse items-center justify-center space-x-4 ">
            <div className="my-2 h-20 w-20 rounded-full bg-slate-300"></div>
          </div>
          <div className="justify-center text-center text-sm font-medium text-slate-600 dark:text-slate-400">
            {relatedProducts?.food_1}
          </div>
        </div>
        <div className="flex flex-col p-2 rounded-xl bg-slate-100/75 dark:bg-slate-800/75 overflow-hidden shadow-xl scale-100 style={{ backdropFilter: 'blur(10px)', }}">
          <div className="flex animate-pulse items-center justify-center space-x-4 ">
            <div className="my-2 h-20 w-20 rounded-full bg-slate-300"></div>
          </div>
          <div className="justify-center text-center text-sm font-medium text-slate-600 dark:text-slate-400">
            {relatedProducts?.food_2}
          </div>
        </div>
        <div className="flex flex-col p-2 rounded-xl bg-slate-100/75 dark:bg-slate-800/75 overflow-hidden shadow-xl scale-100 style={{ backdropFilter: 'blur(10px)', }}">
          <div className="flex animate-pulse items-center justify-center space-x-4 ">
            <div className="my-2 h-20 w-20 rounded-full bg-slate-300"></div>
          </div>
          <div className="justify-center text-center text-sm font-medium text-slate-600 dark:text-slate-400">
            {relatedProducts?.food_3}
          </div>
        </div>
        <div className="flex flex-col p-2 rounded-xl bg-slate-100/75 dark:bg-slate-800/75 overflow-hidden shadow-xl scale-100 style={{ backdropFilter: 'blur(10px)', }}">
          <div className="flex animate-pulse items-center justify-center space-x-4 ">
            <div className="my-2 h-20 w-20 rounded-full bg-slate-300"></div>
          </div>
          <div className="justify-center text-center text-sm font-medium text-slate-600 dark:text-slate-400">
            {relatedProducts?.food_4}
          </div>
        </div>
      </div>
    </>
  )
}

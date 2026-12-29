import type { Wine } from "@/db/schema"
import {
  EnjoySection,
  MainSection,
  OrganolepticSection,
  presentFacts,
  wineAwards,
} from "@/lib/wine-facts"

import Card from "./card"

type Fact = { label: string; value: string }

function FactList({ facts }: { facts: Fact[] }) {
  return (
    <dl className="space-y-2 text-sm">
      {facts.map((fact) => (
        <div key={fact.label}>
          <dt className="font-semibold text-slate-800 dark:text-slate-300">
            {fact.label}
          </dt>
          <dd className="text-xs text-slate-600 dark:text-slate-400">
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** The fact cards for one wine. Cards with nothing to show are left out. */
export default function Sections({ wine }: { wine: Wine }) {
  const main = presentFacts(MainSection, wine)
  const organoleptic = presentFacts(OrganolepticSection, wine)
  const enjoy = presentFacts(EnjoySection, wine)
  const awards = wineAwards(wine)

  return (
    <>
      {main.length > 0 && (
        <Card heading="Main Facts">
          <table className="w-full table-auto text-left text-sm text-slate-500 dark:text-slate-400">
            <tbody>
              {main.map((fact) => (
                <tr
                  key={fact.label}
                  className="border-b last:border-b-0 dark:border-slate-700"
                >
                  <th
                    scope="row"
                    className="py-1 pr-2 align-top font-medium text-slate-600 dark:text-slate-400"
                  >
                    {fact.label}
                  </th>
                  <td className="py-1">{fact.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {organoleptic.length > 0 && (
        <Card heading="Organoleptic Facts">
          <FactList facts={organoleptic} />
        </Card>
      )}

      {enjoy.length > 0 && (
        <Card heading="To Enjoy">
          <FactList facts={enjoy} />
        </Card>
      )}

      <Card heading="Awards">
        {awards.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No awards recorded.
          </p>
        ) : (
          awards.map((award) => (
            <div key={award.label} className="mb-2 last:mb-0">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600 dark:text-slate-400">
                  {award.name}
                </span>
                <span className="font-semibold text-slate-800 dark:text-slate-300">
                  {award.score} / {award.max}
                </span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-300 dark:bg-slate-800">
                <div
                  className="h-full bg-indigo-500"
                  style={{ width: `${(award.score / award.max) * 100}%` }}
                />
              </div>
            </div>
          ))
        )}
      </Card>
    </>
  )
}

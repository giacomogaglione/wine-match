import { Awards } from "@/components/wine/awards"
import type { Wine } from "@/db/schema"
import {
  EnjoySection,
  MainSection,
  OrganolepticSection,
  presentFacts,
} from "@/lib/wine-facts"

type Fact = { label: string; value: string }

function Section({ title, facts }: { title: string; facts: Fact[] }) {
  if (facts.length === 0) return null

  return (
    <section>
      <h3 className="mb-2 text-xs font-medium tracking-widest text-primary uppercase">
        {title}
      </h3>
      <dl className="flex flex-col gap-3">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-xs text-muted-foreground">{fact.label}</dt>
            <dd className="text-sm">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** The fact groups for one wine. Groups with nothing to show are left out. */
export default function Sections({ wine }: { wine: Wine }) {
  return (
    <div className="flex flex-col gap-6">
      <section>
        <h3 className="mb-2 text-xs font-medium tracking-widest text-primary uppercase">
          Critic scores
        </h3>
        <Awards wine={wine} />
      </section>
      <Section title="The wine" facts={presentFacts(MainSection, wine)} />
      <Section
        title="Tasting notes"
        facts={presentFacts(OrganolepticSection, wine)}
      />
      <Section title="Serving" facts={presentFacts(EnjoySection, wine)} />
    </div>
  )
}

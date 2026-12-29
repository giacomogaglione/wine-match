type Props = { facts: { label: string; value: string }[] }

/** Label/value rows, e.g. grapes, alcohol, aging. */
export function FactList({ facts }: Props) {
  return (
    <dl className="divide-y border-y">
      {facts.map((fact) => (
        <div
          key={fact.label}
          className="grid gap-1 py-3 sm:grid-cols-3 sm:gap-4"
        >
          <dt className="text-sm text-muted-foreground">{fact.label}</dt>
          <dd className="text-sm sm:col-span-2">{fact.value}</dd>
        </div>
      ))}
    </dl>
  )
}

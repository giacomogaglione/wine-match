import { cn } from "@/lib/utils"
import {
  MAX_MARK,
  presentProfile,
  type WineProfile as Profile,
} from "@/lib/wine-profile"

function Meter({ label, mark }: { label: string; mark: number }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-sm">{label}</dt>
      <dd className="flex gap-1">
        {Array.from({ length: MAX_MARK }, (_, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={cn(
              "h-2 w-5 rounded-full sm:w-6",
              index < mark ? "bg-gold" : "bg-muted-foreground/20"
            )}
          />
        ))}
        <span className="sr-only">
          {mark} out of {MAX_MARK}
        </span>
      </dd>
    </div>
  )
}

/** How marked each taste and aroma of a wine is. Nothing when it has no profile. */
export function WineProfile({ profile }: { profile: Profile | null }) {
  const groups = presentProfile(profile)
  if (groups.length === 0) return null

  return (
    <section
      aria-labelledby="profile"
      className="rounded-2xl border bg-card p-6"
    >
      <h2 id="profile" className="mb-5 font-display text-2xl font-medium">
        The wine profile
      </h2>
      <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {groups.map((group) => (
          <div key={group.key}>
            <h3 className="mb-4 border-b pb-3 text-xs font-medium tracking-widest text-primary uppercase">
              {group.label}
            </h3>
            <dl className="flex flex-col gap-3.5">
              {group.marks.map((mark) => (
                <Meter key={mark.label} {...mark} />
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  )
}

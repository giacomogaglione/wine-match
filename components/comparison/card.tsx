import { ReactNode } from "react"
import { cn } from "@/lib/utils"

type Props = {
  heading?: string
  className?: string
  children: ReactNode
}

export default function Card({ heading, className, children }: Props) {
  return (
    <div
      className={cn(
        "mb-2 scale-100 overflow-hidden rounded-xl bg-slate-100/60 p-3 shadow-xl md:p-4 dark:bg-slate-800/60",
        className
      )}
    >
      {heading && (
        <h2 className="pb-2 text-xl font-semibold text-slate-800 dark:text-slate-300">
          {heading}
        </h2>
      )}
      {children}
    </div>
  )
}

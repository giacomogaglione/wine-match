"use client"

import { cn } from "@/lib/utils"
import { wineAwards } from "@/lib/wine-facts"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"

type Props = {
  /** Anything carrying score fields: a database row or a search hit. */
  wine: Parameters<typeof wineAwards>[0]
}

export default function Awards({ wine }: Props) {
  return (
    <div className="mt-2 mb-4 flex flex-wrap">
      <TooltipPrimitive.Provider>
        {wineAwards(wine).map((award) => (
          <TooltipPrimitive.Root key={award.label}>
            <TooltipPrimitive.Trigger asChild>
              <div className="z-50 mr-2 mb-2 w-fit rounded-md bg-slate-300/50 px-1 py-px text-xs dark:bg-slate-700/50">
                <span className="mr-1 rounded-l-md bg-slate-100/70 px-1 font-medium text-indigo-500 dark:bg-slate-800 dark:text-indigo-600">
                  {award.label}
                </span>
                <span className="font-light text-slate-600 dark:text-slate-400">
                  {award.score}
                </span>
              </div>
            </TooltipPrimitive.Trigger>
            <TooltipPrimitive.Content
              sideOffset={2}
              className={cn(
                "data-[side=top]:animate-slide-down-fade",
                "data-[side=right]:animate-slide-left-fade",
                "data-[side=bottom]:animate-slide-up-fade",
                "data-[side=left]:animate-slide-right-fade",
                "inline-flex items-center rounded-md px-4 py-2.5",
                "bg-white dark:bg-slate-800"
              )}
            >
              <TooltipPrimitive.Arrow className="fill-current text-white dark:text-slate-800" />
              <span className="block text-xs leading-none text-slate-600 dark:text-slate-400">
                {award.name} - {award.score}/{award.max}
              </span>
            </TooltipPrimitive.Content>
          </TooltipPrimitive.Root>
        ))}
      </TooltipPrimitive.Provider>
    </div>
  )
}

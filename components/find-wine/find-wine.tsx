"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { WineCard, WineGrid } from "@/components/wine/wine-card"
import {
  exploreHref,
  findWines,
  MAX_WINES,
  questionName,
  questionsFor,
  type AnswerKey,
  type Answers,
  type Result,
} from "@/lib/find-wine"
import { indexName, searchClient } from "@/lib/search-client"
import { cn } from "@/lib/utils"
import { wineTypeColor } from "@/lib/wine-facts"
import type { WineSummary } from "@/types/types"
import { ArrowLeftIcon, ArrowRightIcon, RotateCcwIcon } from "lucide-react"

/** The best-rated wines matching the filters, in the index's own order. */
async function searchWines(facetFilters: string[]) {
  const { hits } = await searchClient
    .initIndex(indexName)
    .search<WineSummary>("", { facetFilters, hitsPerPage: MAX_WINES })
  return hits
}

/** "aroma", "aroma and food", "aroma, food and body". */
function listNames(keys: AnswerKey[]) {
  const names = keys.map(questionName)
  if (names.length < 2) return names.join("")
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
}

type Outcome =
  | { status: "asking" }
  | { status: "searching" }
  | { status: "failed" }
  | { status: "done"; result: Result<WineSummary> }

/**
 * The "Find your wine" box of the home page: a few button questions, then the
 * best-rated wines that match. Every question can be skipped.
 */
export function FindWine() {
  const [answers, setAnswers] = useState<Answers>({})
  const [step, setStep] = useState(0)
  const [outcome, setOutcome] = useState<Outcome>({ status: "asking" })
  // Only the latest search may show its result.
  const latestSearch = useRef(0)

  const questions = questionsFor(answers)
  const question = questions[step]

  async function search(final: Answers) {
    const id = ++latestSearch.current
    setOutcome({ status: "searching" })
    try {
      const result = await findWines(searchWines, final)
      if (id === latestSearch.current) setOutcome({ status: "done", result })
    } catch {
      if (id === latestSearch.current) setOutcome({ status: "failed" })
    }
  }

  function answer(value: string | undefined) {
    const next = { ...answers }
    if (value) next[question.key] = value
    else delete next[question.key]
    // An answer to a question that is no longer asked must not filter.
    const asked = questionsFor(next).map((q) => q.key)
    for (const key of Object.keys(next) as AnswerKey[]) {
      if (!asked.includes(key)) delete next[key]
    }
    setAnswers(next)
    // The remaining questions can depend on this answer.
    const nextStep =
      questionsFor(next).findIndex((q) => q.key === question.key) + 1
    if (nextStep < questionsFor(next).length) setStep(nextStep)
    else void search(next)
  }

  function restart() {
    latestSearch.current++
    setAnswers({})
    setStep(0)
    setOutcome({ status: "asking" })
  }

  const given = questionsFor(answers).flatMap((q) =>
    answers[q.key] ? [answers[q.key]!] : []
  )

  return (
    <div className="rounded-3xl border bg-card p-6 sm:p-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold sm:text-3xl">
            Find your wine
          </h2>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            Answer a few questions and we&rsquo;ll pick the best-rated bottles
            that fit.
          </p>
        </div>
        {(step > 0 || outcome.status !== "asking") && (
          <Button variant="ghost" size="sm" onClick={restart}>
            <RotateCcwIcon data-icon="inline-start" />
            Start again
          </Button>
        )}
      </div>

      {outcome.status === "asking" && (
        <fieldset className="mt-8">
          <legend className="flex w-full items-baseline justify-between gap-4">
            <span className="font-display text-xl font-medium">
              {question.title}
            </span>
            <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
              {step + 1} of {questions.length}
            </span>
          </legend>
          <div className="mt-4 flex flex-wrap gap-2">
            {question.options.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={answers[question.key] === option}
                onClick={() => answer(option)}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  answers[question.key] === option
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background hover:border-primary/40 hover:bg-muted"
                )}
              >
                {question.key === "type" && (
                  <span
                    className={cn("size-2 rounded-full", wineTypeColor(option))}
                    aria-hidden="true"
                  />
                )}
                {option}
              </button>
            ))}
          </div>
          <div className="mt-6 flex items-center gap-2">
            {step > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setStep(step - 1)}
              >
                <ArrowLeftIcon data-icon="inline-start" />
                Back
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={() => answer(undefined)}>
              {step + 1 < questions.length ? "Skip" : "Skip and show wines"}
            </Button>
          </div>
        </fieldset>
      )}

      {outcome.status === "searching" && (
        <WineGrid className="mt-8">
          {Array.from({ length: MAX_WINES }, (_, index) => (
            <div key={index} className="flex flex-col gap-3">
              <Skeleton className="aspect-[4/5] rounded-xl" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-5 w-4/5" />
            </div>
          ))}
        </WineGrid>
      )}

      {outcome.status === "failed" && (
        <div className="mt-8" role="alert">
          <p className="text-sm text-muted-foreground">
            The search did not answer. Check your connection and try again.
          </p>
          <Button className="mt-4" onClick={() => void search(answers)}>
            Try again
          </Button>
        </div>
      )}

      {outcome.status === "done" && (
        <div className="mt-8" aria-live="polite">
          {given.length > 0 && (
            <ul className="mb-4 flex flex-wrap gap-2" aria-label="Your answers">
              {given.map((value) => (
                <li
                  key={value}
                  className={cn(
                    "rounded-full border px-3 py-1 text-sm",
                    !Object.values(outcome.result.answers).includes(value) &&
                      "text-muted-foreground line-through"
                  )}
                >
                  {value}
                </li>
              ))}
            </ul>
          )}
          {outcome.result.dropped.length > 0 &&
            outcome.result.wines.length > 0 && (
              <p className="mb-6 text-sm text-muted-foreground">
                Too few wines matched everything, so we left out your{" "}
                {listNames(outcome.result.dropped)}{" "}
                {outcome.result.dropped.length > 1 ? "choices" : "choice"}.
              </p>
            )}
          {outcome.result.wines.length > 0 ? (
            <>
              <WineGrid>
                {outcome.result.wines.map((wine) => (
                  <WineCard key={wine.id} wine={wine} />
                ))}
              </WineGrid>
              <Button asChild variant="outline" className="mt-8">
                <Link href={exploreHref(outcome.result.answers)}>
                  See all matches on Explore
                  <ArrowRightIcon data-icon="inline-end" />
                </Link>
              </Button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              No wine matches these answers yet. Start again with fewer choices,
              or{" "}
              <Link href="/explore" className="text-primary hover:underline">
                browse everything
              </Link>
              .
            </p>
          )}
        </div>
      )}
    </div>
  )
}

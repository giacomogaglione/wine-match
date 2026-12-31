"use client"

import { useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth/client"

import { useUser } from "./use-user"

type Props = {
  mode: "sign-in" | "sign-up"
  /** Where to go after signing in; already checked to be a path on this site. */
  next: string
}

const COPY = {
  "sign-in": {
    title: "Sign in",
    intro: "Your favourites and your cellar are waiting.",
    submit: "Sign in",
    pending: "Signing in…",
    other: "New to Wine Match?",
    otherLabel: "Create an account",
    otherHref: "/auth/sign-up",
  },
  "sign-up": {
    title: "Create your account",
    intro: "Save favourite wines and keep track of the bottles you own.",
    submit: "Create account",
    pending: "Creating account…",
    other: "Already have an account?",
    otherLabel: "Sign in",
    otherHref: "/auth/sign-in",
  },
} as const

/** The SDK throws on some failures and returns `{ error }` on others. */
function messageOf(error: unknown): string {
  const message =
    error && typeof error === "object" && "message" in error
      ? String(error.message)
      : ""
  return message || "Something went wrong. Please try again."
}

export function AuthForm({ mode, next }: Props) {
  const router = useRouter()
  const { user } = useUser()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState<"form" | "google" | null>(null)
  const copy = COPY[mode]

  // Already signed in, or just signed in: move on.
  useEffect(() => {
    if (user) router.replace(next)
  }, [user, next, router])

  const run = async (
    kind: "form" | "google",
    request: () => Promise<unknown>
  ) => {
    setError(null)
    setPending(kind)
    try {
      const result = (await request()) as { error?: unknown } | undefined
      if (result?.error) throw result.error
      // The effect above navigates once the session is known. Google leaves
      // the page instead, so keep its button busy.
      if (kind === "form") router.refresh()
    } catch (caught) {
      setError(messageOf(caught))
      setPending(null)
    }
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get("email") ?? "").trim()
    const password = String(form.get("password") ?? "")
    void run("form", () =>
      mode === "sign-in"
        ? authClient.signIn.email({ email, password })
        : authClient.signUp.email({
            email,
            password,
            name: String(form.get("name") ?? "").trim(),
          })
    )
  }

  const withGoogle = () =>
    void run("google", () =>
      authClient.signIn.social({ provider: "google", callbackURL: next })
    )

  const query = next === "/account" ? "" : `?next=${encodeURIComponent(next)}`
  const field = "flex flex-col gap-1.5 text-sm font-medium"

  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-sm">
        <h1 className="font-display text-3xl font-semibold">{copy.title}</h1>
        <p className="mt-2 text-muted-foreground">{copy.intro}</p>

        <Button
          variant="outline"
          size="lg"
          className="mt-8 w-full"
          onClick={withGoogle}
          disabled={pending !== null}
        >
          {pending === "google" ? "Opening Google…" : "Continue with Google"}
        </Button>

        <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground uppercase">
          <span className="h-px grow bg-border" />
          or
          <span className="h-px grow bg-border" />
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          {mode === "sign-up" && (
            <label className={field}>
              Name
              <Input name="name" autoComplete="name" required maxLength={80} />
            </label>
          )}
          <label className={field}>
            Email
            <Input name="email" type="email" autoComplete="email" required />
          </label>
          <label className={field}>
            Password
            <Input
              name="password"
              type="password"
              autoComplete={
                mode === "sign-in" ? "current-password" : "new-password"
              }
              minLength={mode === "sign-up" ? 8 : undefined}
              required
            />
            {mode === "sign-up" && (
              <span className="font-normal text-muted-foreground">
                At least 8 characters.
              </span>
            )}
          </label>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" disabled={pending !== null}>
            {pending === "form" ? copy.pending : copy.submit}
          </Button>
        </form>

        <p className="mt-6 text-sm text-muted-foreground">
          {copy.other}{" "}
          <Link
            href={`${copy.otherHref}${query}`}
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            {copy.otherLabel}
          </Link>
        </p>
      </div>
    </div>
  )
}

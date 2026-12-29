import type { ReactNode } from "react"

type Props = {
  eyebrow?: string
  title: string
  description?: ReactNode
  children?: ReactNode
}

/** Title block at the top of listing pages. */
export function PageHeader({ eyebrow, title, description, children }: Props) {
  return (
    <header className="container-page pt-10 pb-8">
      {eyebrow && (
        <p className="mb-2 text-sm font-medium tracking-widest text-primary uppercase">
          {eyebrow}
        </p>
      )}
      <h1 className="font-display text-4xl font-semibold sm:text-5xl">
        {title}
      </h1>
      {description && (
        <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
          {description}
        </p>
      )}
      {children}
    </header>
  )
}

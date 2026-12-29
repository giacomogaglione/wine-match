import Link from "next/link"

type Props = {
  title: string
  description: string
}

export default function CompareEmpty({ title, description }: Props) {
  return (
    <div className="py-24 text-center">
      <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-300">
        {title}
      </h1>
      <p className="mt-4 text-slate-600 dark:text-slate-400">{description}</p>
      <Link
        href="/explore"
        className="mt-6 inline-block rounded-full bg-indigo-600 px-6 py-2 font-bold text-white hover:bg-indigo-400"
      >
        Explore wines
      </Link>
    </div>
  )
}

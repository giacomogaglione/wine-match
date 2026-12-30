/**
 * The orders the explore page can show results in. The first is the main
 * search index; each of the others is a copy of it (an Algolia replica) that
 * `pnpm algolia:sync` creates and keeps sorted by one attribute.
 */
export const SORTS = [
  { key: "rated", label: "Best rated", suffix: "", sortBy: null },
  {
    key: "newest",
    label: "Newest vintage",
    suffix: "_newest",
    sortBy: "desc(sort_newest)",
  },
  {
    key: "oldest",
    label: "Oldest vintage",
    suffix: "_oldest",
    sortBy: "asc(sort_oldest)",
  },
] as const

export type SortKey = (typeof SORTS)[number]["key"]

/** Name of the index that holds one order, given the main index's name. */
export const sortIndex = (indexName: string, key: SortKey) =>
  indexName + SORTS.find((sort) => sort.key === key)!.suffix

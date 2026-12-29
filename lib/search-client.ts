import algoliasearch from "algoliasearch/lite"

// Each variable must be referenced literally so Next.js can inline it.
const applicationId = process.env.NEXT_PUBLIC_ALGOLIA_APPLICATION_ID
const searchKey = process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_ONLY_API_KEY
const index = process.env.NEXT_PUBLIC_ALGOLIA_INDEX_NAME

if (!applicationId || !searchKey || !index) {
  throw new Error(
    "Missing Algolia configuration: set NEXT_PUBLIC_ALGOLIA_APPLICATION_ID, NEXT_PUBLIC_ALGOLIA_SEARCH_ONLY_API_KEY and NEXT_PUBLIC_ALGOLIA_INDEX_NAME"
  )
}

export const indexName: string = index
export const searchClient = algoliasearch(applicationId, searchKey)

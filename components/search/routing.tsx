import { sortIndex, SORTS, type SortKey } from "@/lib/search-sorts"
import type { UiState } from "instantsearch.js"
import { history as historyRouter } from "instantsearch.js/es/lib/routers"

/** URL parameter -> index attribute, for the checkbox filters. */
const LISTS = {
  types: "type",
  grapes: "_tags",
  regions: "region",
  countries: "country",
  producers: "producer",
  denominations: "classification",
  years: "year",
  // The taste tags; lib/find-wine.ts links here with the same names.
  body: "body",
  sweetness: "sweetness",
  aromas: "aromas",
  food: "food_groups",
} as const

type ListParam = keyof typeof LISTS
const LIST_PARAMS = Object.keys(LISTS) as ListParam[]

type RouteState = Partial<Record<ListParam, string[]>> & {
  query?: string
  /** Lowest critic rating, e.g. "90". */
  rating?: string
  /** A key of SORTS; absent for the default order. */
  sort?: string
  page?: string
}

// A new router per mounted <InstantSearch>. Sharing one across mounts leaves a
// disposed instance listening to history events after client-side navigation.
const createRouter = () =>
  historyRouter<RouteState>({
    // Next.js owns the URL once the search page unmounts.
    cleanUrlOnDispose: false,
    createURL({ qsModule, routeState, location }): string {
      const { protocol, hostname, port = "", pathname, hash } = location
      const portWithPrefix = port === "" ? "" : `:${port}`
      const urlParts = location.href.match(/^(.*?)\/explore/)
      const baseUrl =
        (urlParts && urlParts[0]) ||
        `${protocol}//${hostname}${portWithPrefix}${pathname}`

      const queryParameters: Record<string, string | string[]> = {}

      if (routeState.query) {
        queryParameters.query = encodeURIComponent(routeState.query)
      }
      for (const param of LIST_PARAMS) {
        const values = routeState[param]
        if (values) queryParameters[param] = values.map(encodeURIComponent)
      }
      if (routeState.rating) queryParameters.rating = routeState.rating
      if (routeState.sort) queryParameters.sort = routeState.sort
      if (routeState.page && routeState.page !== "1") {
        queryParameters.page = routeState.page
      }

      const queryString = qsModule.stringify(queryParameters, {
        addQueryPrefix: true,
        arrayFormat: "repeat",
      })
      return `${baseUrl}${queryString}${hash}`
    },

    parseURL({ qsModule, location }): RouteState {
      const queryParameters = qsModule.parse(location.search.slice(1))
      const { query = "", rating, sort, page = 1 } = queryParameters

      const state: RouteState = {
        query: decodeURIComponent(query as string),
        rating: /^\d+$/.test(String(rating)) ? String(rating) : undefined,
        sort: SORTS.find((item) => item.suffix && item.key === sort)?.key,
        page: page as string,
      }
      for (const param of LIST_PARAMS) {
        const value = queryParameters[param] ?? []
        // `qs` does not return an array when there's a single value.
        const values = (
          Array.isArray(value) ? value : [value].filter(Boolean)
        ) as string[]
        state[param] = values.map(decodeURIComponent)
      }
      return state
    },
  })

const getStateMapping = ({ indexName }: { indexName: string }) => ({
  stateToRoute(uiState: UiState): RouteState {
    const indexUiState = uiState[indexName]
    const state: RouteState = {
      query: indexUiState.query,
      // The rating filter is stored as "90:" (from 90, no upper bound).
      rating: indexUiState.numericMenu?.rating?.split(":")[0] || undefined,
      sort: SORTS.find(
        (item) => item.suffix && indexUiState.sortBy === indexName + item.suffix
      )?.key,
      page: (indexUiState.page && String(indexUiState.page)) || undefined,
    }
    for (const param of LIST_PARAMS) {
      state[param] = indexUiState.refinementList?.[LISTS[param]]
    }
    return state
  },

  routeToState(routeState: RouteState): UiState {
    const refinementList: { [key: string]: string[] } = {}
    for (const param of LIST_PARAMS) {
      const values = routeState[param]
      if (values) refinementList[LISTS[param]] = values
    }

    return {
      [indexName]: {
        query: routeState.query,
        refinementList,
        ...(routeState.rating && {
          numericMenu: { rating: `${routeState.rating}:` },
        }),
        ...(routeState.sort && {
          sortBy: sortIndex(indexName, routeState.sort as SortKey),
        }),
        page: Number(routeState.page),
      },
    }
  },
})

const getRouting = (indexName: string) => ({
  router: createRouter(),
  stateMapping: getStateMapping({ indexName }),
})

export default getRouting

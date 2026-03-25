import { QueryClient, defaultShouldDehydrateQuery } from '@tanstack/react-query'
import { cache } from 'react'

export const getQueryClient = cache(
  () =>
    new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 60 * 1000,
        },
        dehydrate: {
          shouldDehydrateQuery: defaultShouldDehydrateQuery,
        },
      },
    }),
)

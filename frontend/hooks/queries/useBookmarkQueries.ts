'use client'

import { useSuspenseQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { bookmarkKeys } from '@/lib/query-keys'
import { getBookmarks, toggleBookmark } from '@/lib/api/bookmark'
import type { IpoItem } from '@/types/ipo'

export function useBookmarks() {
  return useSuspenseQuery({
    queryKey: bookmarkKeys.list(),
    queryFn: getBookmarks,
    staleTime: 1000 * 60,
  })
}

export function useToggleBookmark() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: toggleBookmark,
    onMutate: async (ipoId: number) => {
      await queryClient.cancelQueries({ queryKey: bookmarkKeys.list() })
      const previous = queryClient.getQueryData<IpoItem[]>(bookmarkKeys.list())
      queryClient.setQueryData<IpoItem[]>(bookmarkKeys.list(), (old) =>
        old?.filter((item) => item.ipoId !== ipoId),
      )
      return { previous }
    },
    onError: (_err, _ipoId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(bookmarkKeys.list(), context.previous)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: bookmarkKeys.list() })
    },
  })
}

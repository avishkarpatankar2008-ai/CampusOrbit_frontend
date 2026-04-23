'use client'

import useSWR from 'swr'
import { api } from '@/lib/api'
import type { Item, ItemsFilter, PaginatedResponse } from '@/lib/types'

export function useItems(filters?: ItemsFilter) {
  return useSWR<PaginatedResponse<Item>>(
    ['items', JSON.stringify(filters ?? {})],
    () => api.getItems(filters)
  )
}

export function useItem(id: string | null) {
  return useSWR<Item>(id ? `item-${id}` : null, () => api.getItem(id!))
}

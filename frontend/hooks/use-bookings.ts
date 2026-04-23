'use client'

import useSWR from 'swr'
import { api } from '@/lib/api'
import type { Booking, BookingStatus } from '@/lib/types'

export function useBookings(status?: BookingStatus | 'all') {
  const key = status && status !== 'all' ? `bookings-${status}` : 'bookings'
  return useSWR<Booking[]>(key, () =>
    api.getBookings(status === 'all' ? undefined : status)
  )
}

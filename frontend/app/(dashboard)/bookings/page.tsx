'use client'

import { useState } from 'react'
import useSWR from 'swr'
import { CalendarClock } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Empty, EmptyIcon, EmptyTitle, EmptyDescription } from '@/components/ui/empty'
import { BookingCard, BookingCardSkeleton } from '@/components/booking-card'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth-context'
import type { Booking, BookingStatus } from '@/lib/types'
import { toast } from 'sonner'

const tabs = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'active', label: 'Active' },
  { value: 'returned', label: 'Returned' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function BookingsPage() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState('all')
  const [isUpdating, setIsUpdating] = useState<string | null>(null)

  const {
    data: bookings,
    isLoading,
    error,
    mutate,
  } = useSWR<Booking[]>(
    ['bookings', activeTab],
    () =>
      api.getBookings(activeTab === 'all' ? undefined : (activeTab as BookingStatus))
  )

  const handleStatusChange = async (id: string, status: BookingStatus) => {
    setIsUpdating(id)
    try {
      await api.updateBookingStatus(id, status)
      toast.success(`Booking ${status}`)
      mutate()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update booking')
    } finally {
      setIsUpdating(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">My Bookings</h1>
        <p className="mt-1 text-muted-foreground">
          Manage your rental requests and history
        </p>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full justify-start overflow-x-auto">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {tabs.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="mt-6">
            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <BookingCardSkeleton key={i} />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-lg border bg-card p-8 text-center">
                <p className="text-muted-foreground">
                  Failed to load bookings. Please try again.
                </p>
              </div>
            ) : bookings && bookings.length > 0 ? (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <BookingCard
                    key={booking.id}
                    booking={booking}
                    currentUserId={user?.id}
                    onStatusChange={handleStatusChange}
                    isLoading={isUpdating === booking.id}
                  />
                ))}
              </div>
            ) : (
              <Empty>
                <EmptyIcon>
                  <CalendarClock className="h-10 w-10" />
                </EmptyIcon>
                <EmptyTitle>No bookings found</EmptyTitle>
                <EmptyDescription>
                  {activeTab === 'all'
                    ? 'Your booking requests and history will appear here.'
                    : `You have no ${tab.label.toLowerCase()} bookings.`}
                </EmptyDescription>
              </Empty>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

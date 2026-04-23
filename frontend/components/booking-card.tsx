'use client'

import Image from 'next/image'
import { format } from 'date-fns'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/status-badge'
import type { Booking, BookingStatus } from '@/lib/types'

interface BookingCardProps {
  booking: Booking
  currentUserId?: string
  onStatusChange?: (id: string, status: BookingStatus) => void
  isLoading?: boolean
}

export function BookingCard({
  booking,
  currentUserId,
  onStatusChange,
  isLoading,
}: BookingCardProps) {
  const isOwner = currentUserId === booking.owner_id
  const isBorrower = currentUserId === booking.borrower_id

  const canApprove = isOwner && booking.status === 'pending'
  const canReject = isOwner && booking.status === 'pending'
  const canCancel = isBorrower && ['pending', 'approved'].includes(booking.status)
  const canReturn = isBorrower && booking.status === 'active'
  const canMarkActive = isOwner && booking.status === 'approved'
  const canConfirmReturn = isOwner && booking.status === 'returned'

  return (
    <Card className="card-hover">
      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Item Image */}
          <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-muted">
            {booking.item?.images && booking.item.images.length > 0 ? (
              <Image
                src={booking.item.images[0]}
                alt={booking.item?.title || 'Item'}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                No image
              </div>
            )}
          </div>

          {/* Booking Details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-semibold truncate">
                  {booking.item?.title || 'Unknown Item'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(booking.start_date), 'MMM d')} -{' '}
                  {format(new Date(booking.end_date), 'MMM d, yyyy')}
                </p>
              </div>
              <StatusBadge status={booking.status} />
            </div>

            <div className="mt-2 flex items-center justify-between">
              <p className="font-bold text-primary">${booking.total_price}</p>
              <p className="text-xs text-muted-foreground">
                {isOwner ? `Borrower: ${booking.borrower?.name || 'Unknown'}` : ''}
                {isBorrower ? `Owner: ${booking.owner?.name || 'Unknown'}` : ''}
              </p>
            </div>

            {/* Actions */}
            {(canApprove || canReject || canCancel || canReturn || canMarkActive || canConfirmReturn) && (
              <div className="mt-3 flex flex-wrap gap-2">
                {canApprove && (
                  <Button
                    size="sm"
                    onClick={() => onStatusChange?.(booking.id, 'approved')}
                    disabled={isLoading}
                  >
                    Approve
                  </Button>
                )}
                {canReject && (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => onStatusChange?.(booking.id, 'rejected')}
                    disabled={isLoading}
                  >
                    Reject
                  </Button>
                )}
                {canMarkActive && (
                  <Button
                    size="sm"
                    onClick={() => onStatusChange?.(booking.id, 'active')}
                    disabled={isLoading}
                  >
                    Mark Active
                  </Button>
                )}
                {canReturn && (
                  <Button
                    size="sm"
                    onClick={() => onStatusChange?.(booking.id, 'returned')}
                    disabled={isLoading}
                  >
                    Return Item
                  </Button>
                )}
                {canConfirmReturn && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onStatusChange?.(booking.id, 'returned')}
                    disabled={isLoading}
                  >
                    Confirm Return
                  </Button>
                )}
                {canCancel && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onStatusChange?.(booking.id, 'cancelled')}
                    disabled={isLoading}
                  >
                    Cancel
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function BookingCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex gap-4">
          <div className="h-20 w-20 animate-pulse rounded-lg bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
            <div className="h-4 w-1/4 animate-pulse rounded bg-muted" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

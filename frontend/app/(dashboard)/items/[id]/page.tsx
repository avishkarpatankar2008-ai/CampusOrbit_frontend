'use client'

import { useState, use } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import useSWR from 'swr'
import { format, addDays } from 'date-fns'
import { ArrowLeft, Calendar, User, Star, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth-context'
import type { Item } from '@/lib/types'
import { toast } from 'sonner'

const categoryLabels: Record<string, string> = {
  electronics: 'Electronics',
  sports: 'Sports',
  books: 'Books',
  clothing: 'Clothing',
  furniture: 'Furniture',
  vehicles: 'Vehicles',
  tools: 'Tools',
  other: 'Other',
}

const statusColors: Record<string, string> = {
  available: 'bg-green-500/10 text-green-600 dark:text-green-400',
  rented: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  unavailable: 'bg-muted text-muted-foreground',
}

export default function ItemDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const router = useRouter()
  const { user } = useAuth()
  const [selectedImage, setSelectedImage] = useState(0)
  const [isBookingOpen, setIsBookingOpen] = useState(false)
  const [isBooking, setIsBooking] = useState(false)
  const [startDate, setStartDate] = useState(format(addDays(new Date(), 1), 'yyyy-MM-dd'))
  const [endDate, setEndDate] = useState(format(addDays(new Date(), 3), 'yyyy-MM-dd'))

  const { data: item, isLoading, error } = useSWR<Item>(
    `item-${id}`,
    () => api.getItem(id)
  )

  const handleBooking = async () => {
    if (!item) return

    setIsBooking(true)
    try {
      await api.createBooking({
        item_id: item.id,
        start_date: startDate,
        end_date: endDate,
      })
      toast.success('Booking request sent!')
      setIsBookingOpen(false)
      router.push('/bookings')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create booking')
    } finally {
      setIsBooking(false)
    }
  }

  const calculateTotalPrice = () => {
    if (!item) return 0
    const start = new Date(startDate)
    const end = new Date(endDate)
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    return Math.max(1, days) * item.price_per_day
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="aspect-[4/3] rounded-lg" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !item) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <p className="text-muted-foreground">Item not found or failed to load.</p>
        <Button variant="outline" className="mt-4" asChild>
          <Link href="/items">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to items
          </Link>
        </Button>
      </div>
    )
  }

  const isOwner = user?.id === item.owner_id
  const canBook = item.status === 'available' && !isOwner

  return (
    <div className="space-y-6">
      {/* Back button */}
      <Button variant="ghost" asChild>
        <Link href="/items">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to items
        </Link>
      </Button>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted">
            {item.images && item.images.length > 0 ? (
              <Image
                src={item.images[selectedImage]}
                alt={item.title}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground">
                No image available
              </div>
            )}
          </div>
          {item.images && item.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {item.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                    selectedImage === index
                      ? 'border-primary'
                      : 'border-transparent hover:border-muted-foreground/50'
                  }`}
                >
                  <Image
                    src={image}
                    alt={`${item.title} ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Item Details */}
        <div className="space-y-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-3xl font-bold">{item.title}</h1>
              <Badge
                variant="secondary"
                className={statusColors[item.status]}
              >
                {item.status}
              </Badge>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Badge variant="outline">
                {categoryLabels[item.category] || item.category}
              </Badge>
            </div>
          </div>

          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-primary">
              ${item.price_per_day}
            </span>
            <span className="text-muted-foreground">/day</span>
          </div>

          <div>
            <h2 className="mb-2 font-semibold">Description</h2>
            <p className="text-muted-foreground whitespace-pre-wrap">
              {item.description}
            </p>
          </div>

          {/* Owner Info */}
          {item.owner && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Listed by</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={item.owner.avatar_url} alt={item.owner.name} />
                    <AvatarFallback>
                      {item.owner.name?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium">{item.owner.name}</p>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Star className="h-4 w-4 fill-primary text-primary" />
                      <span>{item.owner.trust_score} Trust Score</span>
                    </div>
                  </div>
                  {!isOwner && (
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/chat?user=${item.owner_id}`}>
                        <User className="mr-2 h-4 w-4" />
                        Message
                      </Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Booking Button */}
          {canBook && (
            <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="w-full">
                  <Calendar className="mr-2 h-5 w-5" />
                  Book Now
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Book {item.title}</DialogTitle>
                  <DialogDescription>
                    Select your rental dates to request a booking.
                  </DialogDescription>
                </DialogHeader>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="start-date">Start Date</FieldLabel>
                    <Input
                      id="start-date"
                      type="date"
                      value={startDate}
                      min={format(addDays(new Date(), 1), 'yyyy-MM-dd')}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="end-date">End Date</FieldLabel>
                    <Input
                      id="end-date"
                      type="date"
                      value={endDate}
                      min={startDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </Field>
                </FieldGroup>
                <div className="rounded-lg bg-muted p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Total Price</span>
                    <span className="text-2xl font-bold text-primary">
                      ${calculateTotalPrice()}
                    </span>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => setIsBookingOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleBooking} disabled={isBooking}>
                    {isBooking && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Confirm Booking
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}

          {isOwner && (
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" asChild>
                <Link href={`/items/${item.id}/edit`}>Edit Item</Link>
              </Button>
            </div>
          )}

          {item.status !== 'available' && !isOwner && (
            <p className="text-center text-muted-foreground">
              This item is currently not available for booking.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

import Link from 'next/link'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Item } from '@/lib/types'

interface ItemCardProps {
  item: Item
}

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

export function ItemCard({ item }: ItemCardProps) {
  return (
    <Link href={`/items/${item.id}`}>
      <Card className="group overflow-hidden card-hover">
        <div className="relative aspect-[4/3] overflow-hidden bg-muted">
          {item.images && item.images.length > 0 ? (
            <Image
              src={item.images[0]}
              alt={item.title}
              fill
              className="object-cover transition-transform group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              No image
            </div>
          )}
          <Badge
            variant="secondary"
            className={`absolute right-2 top-2 ${statusColors[item.status]}`}
          >
            {item.status}
          </Badge>
        </div>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-semibold text-foreground group-hover:text-primary transition-colors">
                {item.title}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {categoryLabels[item.category] || item.category}
              </p>
            </div>
            <p className="font-bold text-primary whitespace-nowrap">
              ${item.price_per_day}
              <span className="text-xs font-normal text-muted-foreground">/day</span>
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

export function ItemCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="aspect-[4/3] animate-pulse bg-muted" />
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 space-y-2">
            <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
          </div>
          <div className="h-5 w-16 animate-pulse rounded bg-muted" />
        </div>
      </CardContent>
    </Card>
  )
}

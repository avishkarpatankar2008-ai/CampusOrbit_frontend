'use client'

import Link from 'next/link'
import useSWR from 'swr'
import { Package, Plus, CalendarClock, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Empty, EmptyIcon, EmptyTitle, EmptyDescription, EmptyAction } from '@/components/ui/empty'
import { ItemCard, ItemCardSkeleton } from '@/components/item-card'
import { useAuth } from '@/lib/auth-context'
import { api } from '@/lib/api'
import type { PaginatedResponse, Item } from '@/lib/types'

const quickActions = [
  {
    title: 'List an Item',
    description: 'Share your items with the campus',
    href: '/items/new',
    icon: Plus,
  },
  {
    title: 'Browse Items',
    description: 'Find what you need',
    href: '/items',
    icon: Package,
  },
  {
    title: 'My Bookings',
    description: 'View your rental history',
    href: '/bookings',
    icon: CalendarClock,
  },
  {
    title: 'Lost & Found',
    description: 'Report or find lost items',
    href: '/lost-found',
    icon: Search,
  },
]

export default function DashboardPage() {
  const { user } = useAuth()
  const { data, isLoading, error } = useSWR<PaginatedResponse<Item>>(
    'recent-items',
    () => api.getItems({ limit: 6 })
  )

  const items = data?.items ?? []

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold">
          Welcome back, {user?.name?.split(' ')[0] || 'there'}!
        </h1>
        <p className="mt-1 text-muted-foreground">
          {"Here's what's happening in your campus community."}
        </p>
      </div>

      {/* Quick Actions */}
      <section>
        <h2 className="mb-4 text-xl font-semibold">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <Card key={action.title} className="group card-hover">
              <Link href={action.href}>
                <CardHeader className="pb-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/20">
                    <action.icon className="h-5 w-5 text-primary" />
                  </div>
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-base transition-colors group-hover:text-primary">
                    {action.title}
                  </CardTitle>
                  <CardDescription className="mt-1">{action.description}</CardDescription>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      {/* Recent Items */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Recent Items</h2>
          <Button variant="ghost" asChild>
            <Link href="/items">View all</Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ItemCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">
                Failed to load items. Make sure the backend is running at{' '}
                <code className="text-sm bg-muted px-1 rounded">
                  {process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'}
                </code>
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => window.location.reload()}
              >
                Retry
              </Button>
            </CardContent>
          </Card>
        ) : items.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <Empty>
            <EmptyIcon>
              <Package className="h-10 w-10" />
            </EmptyIcon>
            <EmptyTitle>No items listed yet</EmptyTitle>
            <EmptyDescription>Be the first to list an item!</EmptyDescription>
            <EmptyAction>
              <Button asChild className="btn-glow">
                <Link href="/items/new">
                  <Plus className="mr-2 h-4 w-4" />
                  List your first item
                </Link>
              </Button>
            </EmptyAction>
          </Empty>
        )}
      </section>
    </div>
  )
}

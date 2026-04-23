'use client'

import { useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { Plus, Package, Filter, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Empty, EmptyIcon, EmptyTitle, EmptyDescription, EmptyAction } from '@/components/ui/empty'
import { ItemCard, ItemCardSkeleton } from '@/components/item-card'
import { api } from '@/lib/api'
import type { Item, ItemCategory, ItemsFilter, PaginatedResponse } from '@/lib/types'

const categories: { value: ItemCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All Categories' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'sports', label: 'Sports' },
  { value: 'books', label: 'Books' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'vehicles', label: 'Vehicles' },
  { value: 'tools', label: 'Tools' },
  { value: 'other', label: 'Other' },
]

export default function ItemsPage() {
  const [filters, setFilters] = useState<ItemsFilter>({})
  const [searchQuery, setSearchQuery] = useState('')
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  const { data, isLoading, error } = useSWR<PaginatedResponse<Item>>(
    ['items', JSON.stringify(filters)],
    () => api.getItems(filters)
  )

  const items = data?.items ?? []

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setFilters((prev) => ({ ...prev, search: searchQuery || undefined }))
  }

  const handleCategoryChange = (value: string) => {
    setFilters((prev) => ({
      ...prev,
      category: value === 'all' ? undefined : (value as ItemCategory),
    }))
  }

  const clearFilters = () => {
    setFilters({})
    setSearchQuery('')
  }

  const hasActiveFilters =
    filters.category || filters.search || filters.min_price || filters.max_price

  const FilterControls = () => (
    <div className="space-y-4">
      <div>
        <label className="mb-2 block text-sm font-medium">Category</label>
        <Select value={filters.category || 'all'} onValueChange={handleCategoryChange}>
          <SelectTrigger>
            <SelectValue placeholder="Select category" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((cat) => (
              <SelectItem key={cat.value} value={cat.value}>
                {cat.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium">Price Range ($/day)</label>
        <div className="flex gap-2">
          <Input
            type="number"
            placeholder="Min"
            value={filters.min_price ?? ''}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                min_price: e.target.value ? Number(e.target.value) : undefined,
              }))
            }
          />
          <Input
            type="number"
            placeholder="Max"
            value={filters.max_price ?? ''}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                max_price: e.target.value ? Number(e.target.value) : undefined,
              }))
            }
          />
        </div>
      </div>

      {hasActiveFilters && (
        <Button variant="outline" onClick={clearFilters} className="w-full">
          <X className="mr-2 h-4 w-4" />
          Clear filters
        </Button>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Browse Items</h1>
          <p className="mt-1 text-muted-foreground">
            {data ? `${data.total} items available` : 'Find items available for rent in your campus'}
          </p>
        </div>
        <Button asChild>
          <Link href="/items/new">
            <Plus className="mr-2 h-4 w-4" />
            List Item
          </Link>
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex gap-4">
        <form onSubmit={handleSearch} className="flex flex-1 gap-2">
          <Input
            type="search"
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-md"
          />
          <Button type="submit" variant="secondary">
            Search
          </Button>
        </form>

        {/* Mobile filter button */}
        <Sheet open={isFilterOpen} onOpenChange={setIsFilterOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" className="lg:hidden">
              <Filter className="mr-2 h-4 w-4" />
              Filters
              {hasActiveFilters && (
                <span className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  !
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>Filters</SheetTitle>
              <SheetDescription>Narrow down your search</SheetDescription>
            </SheetHeader>
            <div className="mt-6">
              <FilterControls />
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="flex gap-6">
        {/* Desktop Filters */}
        <aside className="hidden w-64 flex-shrink-0 lg:block">
          <div className="sticky top-20 rounded-lg border bg-card p-4">
            <h2 className="mb-4 font-semibold">Filters</h2>
            <FilterControls />
          </div>
        </aside>

        {/* Items Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <ItemCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-lg border bg-card p-8 text-center">
              <p className="text-muted-foreground">
                Failed to load items. Please check that the backend is running.
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => window.location.reload()}
              >
                Retry
              </Button>
            </div>
          ) : items.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <Empty>
              <EmptyIcon>
                <Package className="h-10 w-10" />
              </EmptyIcon>
              <EmptyTitle>No items found</EmptyTitle>
              <EmptyDescription>
                {hasActiveFilters
                  ? 'Try adjusting your filters or search query.'
                  : 'Be the first to list an item!'}
              </EmptyDescription>
              <EmptyAction>
                {hasActiveFilters ? (
                  <Button variant="outline" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : (
                  <Button asChild>
                    <Link href="/items/new">
                      <Plus className="mr-2 h-4 w-4" />
                      List your first item
                    </Link>
                  </Button>
                )}
              </EmptyAction>
            </Empty>
          )}
        </div>
      </div>
    </div>
  )
}

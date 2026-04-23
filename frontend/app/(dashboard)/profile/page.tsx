'use client'

import { useState } from 'react'
import Link from 'next/link'
import useSWR from 'swr'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { format } from 'date-fns'
import { Star, Mail, Calendar, Package, Loader2, LogOut, Edit } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel, FieldError } from '@/components/ui/field'
import { Empty, EmptyIcon, EmptyTitle, EmptyDescription, EmptyAction } from '@/components/ui/empty'
import { ItemCard, ItemCardSkeleton } from '@/components/item-card'
import { useAuth } from '@/lib/auth-context'
import { api } from '@/lib/api'
import type { Item } from '@/lib/types'
import { toast } from 'sonner'

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
})

type ProfileFormData = z.infer<typeof profileSchema>

export default function ProfilePage() {
  const { user, logout, refreshUser } = useAuth()
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)

  const { data: myItems, isLoading: isLoadingItems } = useSWR<Item[]>(
    user ? 'my-items' : null,
    () => api.getMyItems()
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || '' },
  })

  const onSubmit = async (data: ProfileFormData) => {
    setIsUpdating(true)
    try {
      await api.updateProfile(data)
      await refreshUser()
      toast.success('Profile updated successfully!')
      setIsEditOpen(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update profile')
    } finally {
      setIsUpdating(false)
    }
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <Avatar className="h-24 w-24">
              <AvatarImage src={user.avatar_url} alt={user.name} />
              <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                {user.name?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-start">
                <h1 className="text-2xl font-bold">{user.name}</h1>
                {user.is_verified && (
                  <Badge variant="secondary" className="bg-green-500/10 text-green-600">
                    Verified
                  </Badge>
                )}
              </div>
              <div className="mt-2 flex flex-col items-center gap-3 text-muted-foreground sm:flex-row">
                <div className="flex items-center gap-1">
                  <Mail className="h-4 w-4" />
                  <span>{user.email}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>Joined {format(new Date(user.created_at), 'MMMM yyyy')}</span>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-center gap-1 sm:justify-start">
                <Star className="h-5 w-5 fill-primary text-primary" />
                <span className="font-semibold">{user.trust_score}</span>
                <span className="text-muted-foreground">Trust Score</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline">
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Edit Profile</DialogTitle>
                    <DialogDescription>Update your profile information.</DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <FieldGroup>
                      <Field>
                        <FieldLabel htmlFor="name">Name</FieldLabel>
                        <Input id="name" {...register('name')} />
                        {errors.name && <FieldError>{errors.name.message}</FieldError>}
                      </Field>
                    </FieldGroup>
                    <DialogFooter className="mt-4">
                      <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" disabled={isUpdating}>
                        {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
              <Button variant="destructive" onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Listed Items</CardDescription>
            <CardTitle className="text-3xl">{myItems?.length ?? 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Trust Score</CardDescription>
            <CardTitle className="text-3xl">{user.trust_score}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Account Status</CardDescription>
            <CardTitle className="text-3xl">
              {user.is_verified ? 'Verified' : 'Unverified'}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* My Items */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">My Listed Items</h2>
          <Button variant="outline" asChild>
            <Link href="/items/new">List New Item</Link>
          </Button>
        </div>

        {isLoadingItems ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <ItemCardSkeleton key={i} />
            ))}
          </div>
        ) : myItems && myItems.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <Empty>
            <EmptyIcon>
              <Package className="h-10 w-10" />
            </EmptyIcon>
            <EmptyTitle>No items listed</EmptyTitle>
            <EmptyDescription>
              Start sharing with your campus by listing your first item.
            </EmptyDescription>
            <EmptyAction>
              <Button asChild>
                <Link href="/items/new">List Your First Item</Link>
              </Button>
            </EmptyAction>
          </Empty>
        )}
      </section>
    </div>
  )
}

'use client'

import { useState } from 'react'
import Image from 'next/image'
import useSWR from 'swr'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Search, Plus, MapPin, Loader2, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Field, FieldGroup, FieldLabel, FieldError } from '@/components/ui/field'
import { Empty, EmptyIcon, EmptyTitle, EmptyDescription, EmptyAction } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusBadge } from '@/components/status-badge'
import { TimeAgo } from '@/components/time-ago'
import { api } from '@/lib/api'
import type { LostFoundReport, ReportType } from '@/lib/types'
import { toast } from 'sonner'

const reportSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  type: z.enum(['lost', 'found']),
  location: z.string().min(3, 'Location is required'),
})

type ReportFormData = z.infer<typeof reportSchema>

function ReportCard({ report }: { report: LostFoundReport }) {
  return (
    <Card className="overflow-hidden card-hover">
      <div className="relative aspect-[16/9] bg-muted">
        {report.images && report.images.length > 0 ? (
          <Image
            src={report.images[0]}
            alt={report.title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            No image
          </div>
        )}
        <div className="absolute right-2 top-2 flex gap-2">
          <Badge variant={report.type === 'lost' ? 'destructive' : 'default'}>
            {report.type === 'lost' ? 'Lost' : 'Found'}
          </Badge>
          <StatusBadge status={report.status} />
        </div>
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold truncate">{report.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
          {report.description}
        </p>
        <div className="mt-3 flex items-center justify-between text-sm">
          <div className="flex items-center gap-1 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span className="truncate">{report.location}</span>
          </div>
          <TimeAgo date={report.created_at} className="text-muted-foreground" />
        </div>
      </CardContent>
    </Card>
  )
}

function ReportCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <Skeleton className="aspect-[16/9]" />
      <CardContent className="p-4 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-1/2" />
      </CardContent>
    </Card>
  )
}

export default function LostFoundPage() {
  const [activeTab, setActiveTab] = useState('all')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [images, setImages] = useState<string[]>([])

  const { data: reports, isLoading, error, mutate } = useSWR<LostFoundReport[]>(
    'lost-found',
    () => api.getLostFoundReports()
  )

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ReportFormData>({
    resolver: zodResolver(reportSchema),
    defaultValues: {
      type: 'lost',
    },
  })

  const selectedType = watch('type')

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    const newImages = Array.from(files).map((file) => URL.createObjectURL(file))
    setImages((prev) => [...prev, ...newImages].slice(0, 3))
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  const onSubmit = async (data: ReportFormData) => {
    setIsSubmitting(true)
    try {
      await api.createLostFoundReport({
        ...data,
        images: images.length > 0 ? images : [],
      })
      toast.success('Report submitted successfully!')
      setIsDialogOpen(false)
      reset()
      setImages([])
      mutate()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to submit report')
    } finally {
      setIsSubmitting(false)
    }
  }

  const filteredReports = reports?.filter((report) => {
    if (activeTab === 'all') return true
    return report.type === activeTab
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Lost & Found</h1>
          <p className="mt-1 text-muted-foreground">
            Report lost items or help others find theirs
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Report Item
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Report Lost or Found Item</DialogTitle>
              <DialogDescription>
                Help the campus community by reporting a lost or found item.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FieldGroup>
                <Field>
                  <FieldLabel>Type</FieldLabel>
                  <Select
                    value={selectedType}
                    onValueChange={(value) => setValue('type', value as ReportType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="lost">I lost something</SelectItem>
                      <SelectItem value="found">I found something</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel htmlFor="title">Item Name</FieldLabel>
                  <Input
                    id="title"
                    placeholder="e.g., Blue Backpack"
                    {...register('title')}
                  />
                  {errors.title && <FieldError>{errors.title.message}</FieldError>}
                </Field>

                <Field>
                  <FieldLabel htmlFor="location">Location</FieldLabel>
                  <Input
                    id="location"
                    placeholder="e.g., Library, 2nd Floor"
                    {...register('location')}
                  />
                  {errors.location && <FieldError>{errors.location.message}</FieldError>}
                </Field>

                <Field>
                  <FieldLabel htmlFor="description">Description</FieldLabel>
                  <Textarea
                    id="description"
                    placeholder="Describe the item in detail..."
                    rows={3}
                    {...register('description')}
                  />
                  {errors.description && <FieldError>{errors.description.message}</FieldError>}
                </Field>

                <Field>
                  <FieldLabel>Images (Optional)</FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {images.map((image, index) => (
                      <div
                        key={index}
                        className="relative h-16 w-16 overflow-hidden rounded-lg border"
                      >
                        <img
                          src={image}
                          alt={`Upload ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute right-0.5 top-0.5 rounded-full bg-destructive p-0.5 text-destructive-foreground"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                    {images.length < 3 && (
                      <label className="flex h-16 w-16 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 transition-colors">
                        <Upload className="h-5 w-5 text-muted-foreground" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="sr-only"
                        />
                      </label>
                    )}
                  </div>
                </Field>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Submit Report
                </Button>
              </FieldGroup>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="lost">Lost</TabsTrigger>
          <TabsTrigger value="found">Found</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-6">
          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ReportCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <Card>
              <CardContent className="py-8 text-center">
                <p className="text-muted-foreground">Failed to load reports. Please try again.</p>
              </CardContent>
            </Card>
          ) : filteredReports && filteredReports.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredReports.map((report) => (
                <ReportCard key={report.id} report={report} />
              ))}
            </div>
          ) : (
            <Empty>
              <EmptyIcon>
                <Search className="h-10 w-10" />
              </EmptyIcon>
              <EmptyTitle>इथे अजून काही नाही</EmptyTitle>
              <EmptyDescription>
                {activeTab === 'all'
                  ? 'तुम्ही पहिले बना — Be the first to report!'
                  : `No ${activeTab} items reported.`}
              </EmptyDescription>
              <EmptyAction>
                <Button onClick={() => setIsDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Report Item
                </Button>
              </EmptyAction>
            </Empty>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

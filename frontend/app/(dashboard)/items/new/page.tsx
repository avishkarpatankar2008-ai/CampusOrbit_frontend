'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Loader2, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Field, FieldGroup, FieldLabel, FieldError, FieldDescription } from '@/components/ui/field'
import { api } from '@/lib/api'
import type { ItemCategory } from '@/lib/types'
import { toast } from 'sonner'

const categories: { value: ItemCategory; label: string }[] = [
  { value: 'electronics', label: 'Electronics' },
  { value: 'sports', label: 'Sports' },
  { value: 'books', label: 'Books' },
  { value: 'clothing', label: 'Clothing' },
  { value: 'furniture', label: 'Furniture' },
  { value: 'vehicles', label: 'Vehicles' },
  { value: 'tools', label: 'Tools' },
  { value: 'other', label: 'Other' },
]

const itemSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  category: z.enum(['electronics', 'sports', 'books', 'clothing', 'furniture', 'vehicles', 'tools', 'other']),
  price_per_day: z.number().min(1, 'Price must be at least $1'),
})

type ItemFormData = z.infer<typeof itemSchema>

export default function NewItemPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [images, setImages] = useState<string[]>([])

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ItemFormData>({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      price_per_day: 10,
    },
  })

  const selectedCategory = watch('category')

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    // For now, we'll create object URLs for preview
    // In production, these would be uploaded to a storage service
    const newImages = Array.from(files).map((file) => URL.createObjectURL(file))
    setImages((prev) => [...prev, ...newImages].slice(0, 5))
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  const onSubmit = async (data: ItemFormData) => {
    setIsLoading(true)
    try {
      await api.createItem({
        ...data,
        images: images.length > 0 ? images : ['https://placehold.co/400x300?text=No+Image'],
      })
      toast.success('Item listed successfully!')
      router.push('/items')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create item')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Back button */}
      <Button variant="ghost" asChild>
        <Link href="/items">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to items
        </Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">List a New Item</CardTitle>
          <CardDescription>
            Share your item with the campus community
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FieldGroup>
              {/* Images Upload */}
              <Field>
                <FieldLabel>Images</FieldLabel>
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-3">
                    {images.map((image, index) => (
                      <div
                        key={index}
                        className="relative h-24 w-24 overflow-hidden rounded-lg border bg-muted"
                      >
                        <img
                          src={image}
                          alt={`Upload ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute right-1 top-1 rounded-full bg-destructive p-1 text-destructive-foreground hover:bg-destructive/90"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                    {images.length < 5 && (
                      <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 hover:border-primary/50 transition-colors">
                        <Upload className="h-6 w-6 text-muted-foreground" />
                        <span className="mt-1 text-xs text-muted-foreground">Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleImageUpload}
                          className="sr-only"
                        />
                      </label>
                    )}
                  </div>
                  <FieldDescription>
                    Upload up to 5 images. The first image will be the cover.
                  </FieldDescription>
                </div>
              </Field>

              {/* Title */}
              <Field>
                <FieldLabel htmlFor="title">Title</FieldLabel>
                <Input
                  id="title"
                  placeholder="e.g., Sony WH-1000XM4 Headphones"
                  {...register('title')}
                />
                {errors.title && (
                  <FieldError>{errors.title.message}</FieldError>
                )}
              </Field>

              {/* Category */}
              <Field>
                <FieldLabel htmlFor="category">Category</FieldLabel>
                <Select
                  value={selectedCategory}
                  onValueChange={(value) => setValue('category', value as ItemCategory)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.value} value={cat.value}>
                        {cat.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && (
                  <FieldError>{errors.category.message}</FieldError>
                )}
              </Field>

              {/* Price */}
              <Field>
                <FieldLabel htmlFor="price">Price per Day ($)</FieldLabel>
                <Input
                  id="price"
                  type="number"
                  min={1}
                  step={1}
                  {...register('price_per_day', { valueAsNumber: true })}
                />
                {errors.price_per_day && (
                  <FieldError>{errors.price_per_day.message}</FieldError>
                )}
              </Field>

              {/* Description */}
              <Field>
                <FieldLabel htmlFor="description">Description</FieldLabel>
                <Textarea
                  id="description"
                  placeholder="Describe your item, its condition, and any important details..."
                  rows={5}
                  {...register('description')}
                />
                {errors.description && (
                  <FieldError>{errors.description.message}</FieldError>
                )}
                <FieldDescription>
                  Include condition, features, and any usage guidelines.
                </FieldDescription>
              </Field>

              {/* Submit */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading} className="flex-1">
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  List Item
                </Button>
              </div>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

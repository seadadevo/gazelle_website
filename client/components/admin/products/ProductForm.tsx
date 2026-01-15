'use client'

import { useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useQuery } from '@tanstack/react-query'

// Store
import {
  useProductFormStore,
  selectVariants,
  selectIsEditMode,
  selectIsSubmitting,
} from '@/store/product-form-store'

// Hooks
import {
  useCreateProduct,
  useUpdateProduct,
  useProduct,
  ProductPayload,
} from '@/lib/hooks/use-product-mutations'
import { categoriesApi, collectionsApi } from '@/lib/api/dashboard'

// UI Components
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// Icons
import {
  Loader2,
  X,
  Package,
  Tag,
  DollarSign,
  AlertCircle,
  Sparkles,
  FolderOpen,
} from 'lucide-react'

// Variants Editor Component
import { VariantManager } from '@/components/admin/products/variant-manager'

// ============ Zod Schema ============
const productFormSchema = z.object({
  title: z.string().min(3, 'اسم المنتج يجب أن يكون 3 أحرف على الأقل'),
  description: z.string().min(10, 'الوصف يجب أن يكون 10 أحرف على الأقل'),
  shortDescription: z.string().optional(),
  price: z.coerce.number().min(1, 'السعر يجب أن يكون أكبر من 0'),
  discountPrice: z.coerce.number().optional().nullable(),
  category: z.string().min(1, 'الرجاء اختيار التصنيف'),
  collection: z.string().optional().nullable(),
  material: z.string().optional(),
  careInstructions: z.string().optional(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isNewArrival: z.boolean().default(false),
  lowStockThreshold: z.coerce.number().min(0).default(10),
})

type ProductFormValues = z.infer<typeof productFormSchema>

// ============ Props ============
interface ProductFormProps {
  productId?: string // For edit mode
}

// ============ Main Component ============
export function ProductForm({ productId }: ProductFormProps) {
  const router = useRouter()
  
  // ============ Store ============
  const {
    formData: storeFormData,
    hydrateFromProduct,
    resetForm,
    setFormData: setStoreFormData,
    setSubmitting,
  } = useProductFormStore()
  
  // Selectors for optimized re-renders
  const variants = useProductFormStore(selectVariants)
  const isEditMode = useProductFormStore(selectIsEditMode)
  const isSubmitting = useProductFormStore(selectIsSubmitting)

  // ============ Queries ============
  // Fetch product data for editing
  const { data: product, isLoading: isLoadingProduct } = useProduct(productId)
  
  // Fetch categories
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.getAll,
  })
  const categories = categoriesData?.data?.categories || []

  // Fetch collections
  const { data: collectionsData } = useQuery({
    queryKey: ['collections'],
    queryFn: () => collectionsApi.getAll({ isActive: true }),
  })
  const collections = collectionsData?.data?.collections || []

  // ============ Mutations ============
  const createMutation = useCreateProduct({
    onSuccess: () => {
      resetForm()
    },
    onError: (error) => {
      setSubmitting(false)
      console.error('Create failed:', error)
    },
  })

  const updateMutation = useUpdateProduct({
    onSuccess: () => {
      resetForm()
    },
    onError: (error) => {
      setSubmitting(false)
      console.error('Update failed:', error)
    },
  })

  // ============ React Hook Form ============
  const {
    register,
    handleSubmit,
    control,
    watch,
    reset: resetHookForm,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      title: '',
      description: '',
      shortDescription: '',
      price: 0,
      discountPrice: null,
      category: '',
      collection: null,
      material: '',
      careInstructions: '',
      isActive: true,
      isFeatured: false,
      isNewArrival: false,
      lowStockThreshold: 10,
    },
  })

  // Watch title for SKU generation in variants
  const watchedTitle = watch('title')
  
  // Sync title changes to store for SKU generation
  useEffect(() => {
    if (watchedTitle) {
      setStoreFormData({ title: watchedTitle })
    }
  }, [watchedTitle, setStoreFormData])

  // ============ Hydrate Form on Edit Mode ============
  useEffect(() => {
    if (productId && product) {
      // Hydrate Zustand store (for variants, images, etc.)
      hydrateFromProduct(product)
      
      // Hydrate React Hook Form (for basic fields)
      resetHookForm({
        title: product.title || '',
        description: product.description || '',
        shortDescription: product.shortDescription || '',
        price: product.price || 0,
        discountPrice: product.discountPrice || null,
        category: product.category?._id || '',
        collection: product.collection?._id || null,
        material: product.material || '',
        careInstructions: product.careInstructions || '',
        isActive: product.isActive ?? true,
        isFeatured: product.isFeatured ?? false,
        isNewArrival: product.isNewArrival ?? false,
        lowStockThreshold: product.lowStockThreshold || 10,
      })
    }
  }, [productId, product, hydrateFromProduct, resetHookForm])

  // ============ Cleanup on unmount ============
  useEffect(() => {
    return () => {
      resetForm()
    }
  }, [resetForm])

  // ============ Submit Handler ============
  const onSubmit = useCallback(
    async (formValues: ProductFormValues) => {
      // Validate variants
      if (variants.length === 0) {
        alert('يجب إضافة متغير واحد على الأقل (مقاس/لون)')
        return
      }

      setSubmitting(true)

      // Merge React Hook Form data with Zustand store variants
      const payload: ProductPayload = {
        title: formValues.title,
        description: formValues.description,
        shortDescription: formValues.shortDescription || '',
        price: formValues.price,
        discountPrice: formValues.discountPrice,
        category: formValues.category,
        collection: formValues.collection || null,
        material: formValues.material,
        careInstructions: formValues.careInstructions,
        isActive: formValues.isActive,
        isFeatured: formValues.isFeatured,
        isNewArrival: formValues.isNewArrival,
        lowStockThreshold: formValues.lowStockThreshold,
        images: storeFormData.images,
        tags: storeFormData.tags,
        // Map variants: remove temp IDs for new variants, keep _id for existing
        variants: variants.map((variant) => {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { id, ...rest } = variant
          
          // Ensure colorCode is valid hex or undefined
          const validColorCode = rest.colorCode && /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(rest.colorCode) 
            ? rest.colorCode 
            : undefined
          
          // If variant has a MongoDB _id (existing), include it
          // Otherwise, it's a new variant - only include the data fields
          if (rest._id && !rest._id.startsWith('temp_')) {
            return { ...rest, colorCode: validColorCode }
          }
          // New variant - remove _id field entirely
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { _id, ...newVariantData } = rest
          return { ...newVariantData, colorCode: validColorCode }
        }),
      }

      try {
        if (isEditMode && storeFormData._id) {
          // Update existing product
          await updateMutation.mutateAsync({
            id: storeFormData._id,
            payload,
          })
        } else {
          // Create new product
          await createMutation.mutateAsync(payload)
        }
      } catch (error) {
        // Error handling is done in mutation callbacks
        console.error('Submission error:', error)
      }
    },
    [
      variants,
      storeFormData,
      isEditMode,
      createMutation,
      updateMutation,
      setSubmitting,
    ]
  )

  // ============ Loading State ============
  if (productId && isLoadingProduct) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="mr-2">جارٍ تحميل بيانات المنتج...</span>
      </div>
    )
  }

  // ============ Render ============
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 pb-20">
      {/* --- Header Actions --- */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-l from-primary/10 via-primary/5 to-transparent border p-6 mb-8">
        <div className="absolute top-0 left-0 w-32 h-32 bg-primary/10 rounded-full -translate-x-16 -translate-y-16 blur-2xl" />
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary/10 rounded-xl">
                <Package className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">
                  {isEditMode ? `تعديل: ${storeFormData.title || 'المنتج'}` : 'إضافة منتج جديد'}
                </h1>
                <p className="text-sm text-muted-foreground">
                  قم بتعبئة التفاصيل بعناية لضمان أفضل عرض للمنتج
                </p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => router.back()} 
              className="gap-2"
              disabled={isSubmitting}
            >
              <X className="w-4 h-4" />
              إلغاء
            </Button>
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting || createMutation.isPending || updateMutation.isPending}
              className="min-w-[160px] gap-2 shadow-lg shadow-primary/20"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {isEditMode ? 'حفظ التعديلات' : 'نشر المنتج'}
            </Button>
          </div>
        </div>

        {/* Error Messages */}
        {(createMutation.isError || updateMutation.isError) && (
          <div className="mt-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
            <div>
              <p className="font-medium text-destructive">حدث خطأ أثناء حفظ المنتج</p>
              <p className="text-sm text-muted-foreground">
                {(createMutation.error as Error)?.message || 
                 (updateMutation.error as Error)?.message || 
                 'يرجى المحاولة مرة أخرى'}
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* === Left Column: Main Info === */}
        <div className="lg:col-span-2 space-y-8">
          {/* Basic Details */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-primary" />
                تفاصيل المنتج
              </CardTitle>
              <CardDescription>العنوان والوصف الأساسي للمنتج</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-base font-medium">
                  اسم المنتج <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="title"
                  placeholder="مثال: قميص كتان صيفي"
                  {...register('title')}
                  className="text-lg"
                />
                {errors.title && (
                  <p className="text-sm text-destructive flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="font-medium">
                  الوصف <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="description"
                  placeholder="اكتب وصفاً جذاباً ومفصلاً للمنتج..."
                  className="min-h-[160px] resize-none leading-relaxed"
                  {...register('description')}
                />
                {errors.description && (
                  <p className="text-sm text-destructive flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    {errors.description.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="shortDescription" className="font-medium">
                  وصف مختصر
                </Label>
                <Textarea
                  id="shortDescription"
                  placeholder="وصف قصير يظهر في قوائم المنتجات..."
                  className="min-h-[80px] resize-none"
                  {...register('shortDescription')}
                />
              </div>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary" />
                التسعير
              </CardTitle>
              <CardDescription>السعر الأساسي وسعر الخصم</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">السعر الأساسي (ر.س) <span className="text-destructive">*</span></Label>
                  <Input
                    id="price"
                    type="number"
                    min={0}
                    step={0.01}
                    {...register('price')}
                  />
                  {errors.price && (
                    <p className="text-sm text-destructive">{errors.price.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="discountPrice">سعر الخصم (ر.س)</Label>
                  <Input
                    id="discountPrice"
                    type="number"
                    min={0}
                    step={0.01}
                    placeholder="اختياري"
                    {...register('discountPrice')}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Variants Editor - Uses Zustand Store */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" />
                المتغيرات (المقاسات والألوان) <span className="text-destructive">*</span>
              </CardTitle>
              <CardDescription>
                أضف متغيرات المنتج مع المخزون لكل توليفة مقاس/لون
              </CardDescription>
            </CardHeader>
            <CardContent>
              <VariantManager />
              {variants.length === 0 && (
                <p className="text-sm text-destructive mt-2 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4" />
                  يجب إضافة متغير واحد على الأقل
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* === Right Column: Categories & Settings === */}
        <div className="space-y-8">
          {/* Category & Collection */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-primary" />
                التصنيف والمجموعة
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>التصنيف <span className="text-destructive">*</span></Label>
                <Controller
                  name="category"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="اختر التصنيف" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat: { _id: string; name: string }) => (
                          <SelectItem key={cat._id} value={cat._id}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.category && (
                  <p className="text-sm text-destructive">{errors.category.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>المجموعة</Label>
                <Controller
                  name="collection"
                  control={control}
                  render={({ field }) => (
                    <Select 
                      value={field.value || 'none'} 
                      onValueChange={(val) => field.onChange(val === 'none' ? null : val)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="اختياري" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">بدون مجموعة</SelectItem>
                        {collections.map((col: { _id: string; name: string }) => (
                          <SelectItem key={col._id} value={col._id}>
                            {col.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Status Toggles */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>حالة المنتج</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>نشط</Label>
                  <p className="text-sm text-muted-foreground">إظهار المنتج في المتجر</p>
                </div>
                <Controller
                  name="isActive"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div>
                  <Label>مميز</Label>
                  <p className="text-sm text-muted-foreground">عرض في قسم المنتجات المميزة</p>
                </div>
                <Controller
                  name="isFeatured"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div>
                  <Label>جديد</Label>
                  <p className="text-sm text-muted-foreground">عرض شارة &quot;جديد&quot; على المنتج</p>
                </div>
                <Controller
                  name="isNewArrival"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Additional Settings */}
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>إعدادات إضافية</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="lowStockThreshold">حد المخزون المنخفض</Label>
                <Input
                  id="lowStockThreshold"
                  type="number"
                  min={0}
                  {...register('lowStockThreshold')}
                />
                <p className="text-xs text-muted-foreground">
                  ستظهر تحذيرات عندما يصل المخزون لهذا الحد
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="material">الخامة</Label>
                <Input
                  id="material"
                  placeholder="مثال: قطن 100%"
                  {...register('material')}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="careInstructions">تعليمات العناية</Label>
                <Textarea
                  id="careInstructions"
                  placeholder="مثال: غسيل يدوي بماء بارد..."
                  className="min-h-[80px]"
                  {...register('careInstructions')}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}

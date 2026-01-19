'use client'

import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { productsApi, Product } from '@/lib/api/dashboard'
import { revalidateProducts } from '@/lib/actions/revalidate'

// ============ Types ============
interface MutationOptions<TData = Product> {
  onSuccess?: (data: TData) => void
  onError?: (error: Error) => void
}

interface ToggleProductStatusOptions {
  onSuccess?: (product: Product) => void
  onError?: (error: Error, productId: string) => void
}

// Payload type for creating/updating products
export interface ProductPayload {
  title: string
  description: string
  shortDescription?: string
  price: number
  discountPrice?: number | null
  category: string
  collection?: string | null
  images?: Array<{ url: string; alt: string; isPrimary: boolean; color?: string | null }>
  variants: Array<{
    _id?: string
    size: string
    color: string
    colorCode: string
    sku: string
    stock: number
    price: number | null
    isActive: boolean
  }>
  material?: string
  careInstructions?: string
  tags?: string[]
  isActive?: boolean
  isFeatured?: boolean
  isNewArrival?: boolean
  lowStockThreshold?: number
}

// ============ Fetch Single Product Hook ============
export function useProduct(productId: string | undefined) {
  return useQuery({
    queryKey: ['product', productId],
    queryFn: () => productsApi.getById(productId!),
    enabled: !!productId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// ============ Create Product Hook ============
export function useCreateProduct(options?: MutationOptions) {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: async (payload: ProductPayload) => {
      return productsApi.create(payload as unknown as Partial<Product>)
    },

    onSuccess: async (data) => {
      // Invalidate ALL products queries (including paginated ones)
      await queryClient.invalidateQueries({ 
        queryKey: ['products'],
        refetchType: 'all' // Force refetch all matching queries
      })

      // Show success toast
      toast.success('تم إنشاء المنتج بنجاح', {
        description: `تم إضافة "${data.title}" إلى قائمة المنتجات`,
      })

      // Call custom success handler
      options?.onSuccess?.(data)
      
      // Navigate to products list
      router.push('/admin/products')
    },

    onError: (error: Error) => {
      console.error('Failed to create product:', error)
      
      // Show error toast
      toast.error('فشل في إنشاء المنتج', {
        description: error.message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.',
      })
      
      options?.onError?.(error)
    },
  })
}

// ============ Update Product Hook ============
export function useUpdateProduct(options?: MutationOptions) {
  const queryClient = useQueryClient()
  const router = useRouter()

  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: ProductPayload }) => {
      return productsApi.update(id, payload as unknown as Partial<Product>)
    },

    onMutate: async ({ id }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['product', id] })

      // Snapshot previous value
      const previousProduct = queryClient.getQueryData<Product>(['product', id])

      return { previousProduct }
    },

    onError: (error, { id }, context) => {
      // Rollback on error
      if (context?.previousProduct) {
        queryClient.setQueryData(['product', id], context.previousProduct)
      }
      console.error('Failed to update product:', error)
      
      // Show error toast
      toast.error('فشل في تحديث المنتج', {
        description: (error as Error).message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.',
      })
      
      options?.onError?.(error as Error)
    },

    onSuccess: async (data, { id }) => {
      // Update the single product cache with actual data
      queryClient.setQueryData(['product', id], data)
      
      // Invalidate ALL products queries
      await queryClient.invalidateQueries({ 
        queryKey: ['products'],
        refetchType: 'all'
      })

      // Show success toast
      toast.success('تم تحديث المنتج بنجاح', {
        description: `تم حفظ التعديلات على "${data.title}"`,
      })

      options?.onSuccess?.(data)
      
      // Navigate to products list
      router.push('/admin/products')
    },
  })
}

// ============ Delete Product Hook ============
export function useDeleteProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (productId: string) => {
      await productsApi.delete(productId)
    },

    onMutate: async (productId) => {
      await queryClient.cancelQueries({ queryKey: ['products'] })

      const previousProducts = queryClient.getQueryData(['products'])

      // Optimistically remove from list
      queryClient.setQueriesData<unknown>(
        { queryKey: ['products'] },
        (oldData: unknown) => {
          if (!oldData) return oldData
          const data = oldData as { data?: { products?: Product[] } }

          if (data?.data?.products) {
            return {
              ...data,
              data: {
                ...data.data,
                products: data.data.products.filter((p) => p._id !== productId),
              },
            }
          }

          if (Array.isArray(oldData)) {
            return (oldData as Product[]).filter((p) => p._id !== productId)
          }

          return oldData
        }
      )

      return { previousProducts }
    },

    onError: (error, __, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData(['products'], context.previousProducts)
      }
      
      // Show error toast
      toast.error('فشل في حذف المنتج', {
        description: (error as Error).message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.',
      })
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({ 
        queryKey: ['products'],
        refetchType: 'all'
      })
      
      // Show success toast
      toast.success('تم حذف المنتج بنجاح')
    },
  })
}

// ============ Toggle Product Status Hook (Optimistic) ============
/**
 * Custom hook for toggling product active status with optimistic updates.
 * 
 * Features:
 * - Instant UI update (optimistic)
 * - Automatic rollback on API failure
 * - Query cache invalidation on success
 * - Debounced to prevent rapid toggling
 * 
 * @example
 * ```tsx
 * const { toggleStatus, isToggling } = useToggleProductStatus()
 * 
 * <Switch
 *   checked={product.isActive}
 *   onCheckedChange={() => toggleStatus(product._id)}
 *   disabled={isToggling(product._id)}
 * />
 * ```
 */
export function useToggleProductStatus(options?: ToggleProductStatusOptions) {
  const queryClient = useQueryClient()
  const pendingIds = useRef<Set<string>>(new Set())

  const mutation = useMutation({
    mutationFn: async (productId: string) => {
      // Call the API to toggle the status
      const response = await productsApi.toggleActive(productId)
      return response
    },

    // Optimistic update - happens immediately before API call
    onMutate: async (productId: string) => {
      // Cancel any outgoing refetches to avoid overwriting optimistic update
      await queryClient.cancelQueries({ queryKey: ['products'] })

      // Track this product as pending
      pendingIds.current.add(productId)

      // Snapshot the previous value for rollback
      const previousProducts = queryClient.getQueryData(['products'])

      // Optimistically update all query caches that might contain this product
      queryClient.setQueriesData<unknown>(
        { queryKey: ['products'] },
        (oldData: unknown) => {
          if (!oldData) return oldData
          const data = oldData as { data?: { products?: Product[] } }

          // Handle paginated response structure
          if (data?.data?.products) {
            return {
              ...data,
              data: {
                ...data.data,
                products: data.data.products.map((product: Product) =>
                  product._id === productId
                    ? { ...product, isActive: !product.isActive }
                    : product
                ),
              },
            }
          }

          // Handle array of products
          if (Array.isArray(oldData)) {
            return (oldData as Product[]).map((product: Product) =>
              product._id === productId
                ? { ...product, isActive: !product.isActive }
                : product
            )
          }

          return oldData
        }
      )

      // Also update single product query if it exists
      queryClient.setQueryData<Product>(
        ['product', productId],
        (oldProduct) => {
          if (!oldProduct) return oldProduct
          return { ...oldProduct, isActive: !oldProduct.isActive }
        }
      )

      // Return context with snapshot for rollback
      return { previousProducts, productId }
    },

    // On error, rollback to the previous state
    onError: (error, productId, context) => {
      // Rollback to snapshot
      if (context?.previousProducts) {
        queryClient.setQueryData(['products'], context.previousProducts)
      }

      // Remove from pending
      pendingIds.current.delete(productId)

      // Call custom error handler
      options?.onError?.(error as Error, productId)

      console.error('Failed to toggle product status:', error)
      
      // Show error toast
      toast.error('فشل في تغيير حالة المنتج', {
        description: 'يرجى المحاولة مرة أخرى.',
      })
    },

    // On success, invalidate and refetch
    onSuccess: async (data, productId) => {
      // Remove from pending
      pendingIds.current.delete(productId)

      // Invalidate to ensure fresh data (background refetch)
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      
      // Revalidate server-side cache for SSR
      await revalidateProducts()

      // Show success toast with status info
      const statusText = data.isActive ? 'نشط' : 'معطل'
      toast.success(`تم تحديث حالة المنتج`, {
        description: `المنتج الآن ${statusText}`,
      })

      // Call custom success handler
      options?.onSuccess?.(data)
    },

    // Always cleanup pending state
    onSettled: (_, __, productId) => {
      pendingIds.current.delete(productId)
    },
  })

  // Memoized toggle function
  const toggleStatus = useCallback(
    (productId: string) => {
      // Prevent double-toggling while request is in flight
      if (pendingIds.current.has(productId)) {
        return
      }
      mutation.mutate(productId)
    },
    [mutation]
  )

  // Check if a specific product is being toggled
  const isToggling = useCallback(
    (productId: string) => pendingIds.current.has(productId) || 
      (mutation.isPending && mutation.variables === productId),
    [mutation.isPending, mutation.variables]
  )

  return {
    toggleStatus,
    isToggling,
    isPending: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  }
}

/**
 * Hook for toggling product featured status with optimistic updates
 */
export function useToggleProductFeatured(options?: ToggleProductStatusOptions) {
  const queryClient = useQueryClient()
  const pendingIds = useRef<Set<string>>(new Set())

  const mutation = useMutation({
    mutationFn: async (productId: string) => {
      const response = await productsApi.toggleFeatured(productId)
      return response
    },

    onMutate: async (productId: string) => {
      await queryClient.cancelQueries({ queryKey: ['products'] })
      pendingIds.current.add(productId)

      const previousProducts = queryClient.getQueryData(['products'])

      queryClient.setQueriesData<unknown>(
        { queryKey: ['products'] },
        (oldData: unknown) => {
          if (!oldData) return oldData
          const data = oldData as { data?: { products?: Product[] } }

          if (data?.data?.products) {
            return {
              ...data,
              data: {
                ...data.data,
                products: data.data.products.map((product: Product) =>
                  product._id === productId
                    ? { ...product, isFeatured: !product.isFeatured }
                    : product
                ),
              },
            }
          }

          if (Array.isArray(oldData)) {
            return (oldData as Product[]).map((product: Product) =>
              product._id === productId
                ? { ...product, isFeatured: !product.isFeatured }
                : product
            )
          }

          return oldData
        }
      )

      return { previousProducts, productId }
    },

    onError: (error, productId, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData(['products'], context.previousProducts)
      }
      pendingIds.current.delete(productId)
      options?.onError?.(error as Error, productId)
    },

    onSuccess: async (data, productId) => {
      pendingIds.current.delete(productId)
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      await revalidateProducts()
      options?.onSuccess?.(data)
    },

    onSettled: (_, __, productId) => {
      pendingIds.current.delete(productId)
    },
  })

  const toggleFeatured = useCallback(
    (productId: string) => {
      if (pendingIds.current.has(productId)) return
      mutation.mutate(productId)
    },
    [mutation]
  )

  const isToggling = useCallback(
    (productId: string) => pendingIds.current.has(productId) ||
      (mutation.isPending && mutation.variables === productId),
    [mutation.isPending, mutation.variables]
  )

  return {
    toggleFeatured,
    isToggling,
    isPending: mutation.isPending,
    error: mutation.error,
  }
}

/**
 * Hook for bulk status updates with optimistic updates
 */
export function useBulkToggleStatus() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async ({ productIds, isActive }: { productIds: string[]; isActive: boolean }) => {
      // This would call a bulk update endpoint
      const promises = productIds.map((id) => 
        productsApi.update(id, { isActive } as unknown as Partial<Product>)
      )
      return Promise.all(promises)
    },

    onMutate: async ({ productIds, isActive }) => {
      await queryClient.cancelQueries({ queryKey: ['products'] })

      const previousProducts = queryClient.getQueryData(['products'])

      queryClient.setQueriesData<unknown>(
        { queryKey: ['products'] },
        (oldData: unknown) => {
          if (!oldData) return oldData
          const data = oldData as { data?: { products?: Product[] } }
          if (!data?.data?.products) return oldData

          return {
            ...data,
            data: {
              ...data.data,
              products: data.data.products.map((product: Product) =>
                productIds.includes(product._id)
                  ? { ...product, isActive }
                  : product
              ),
            },
          }
        }
      )

      return { previousProducts }
    },

    onError: (_, __, context) => {
      if (context?.previousProducts) {
        queryClient.setQueryData(['products'], context.previousProducts)
      }
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['products'] })
      await revalidateProducts()
    },
  })

  return {
    bulkToggle: mutation.mutate,
    isPending: mutation.isPending,
    error: mutation.error,
  }
}

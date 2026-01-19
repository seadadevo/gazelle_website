'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { productsApi } from '@/lib/api/dashboard'
import { DataCard, TableSkeleton } from '@/components/admin/shared'
import {
  ProductsTableExpanded,
  ProductsFilters,
  ProductsHeader,
} from '@/components/admin/products'

export default function ProductsPage() {
  const searchParams = useSearchParams()
  const page = Number(searchParams.get('page')) || 1
  const search = searchParams.get('search') || ''

  // Client-side data fetching with React Query
  const { data: productsData, isLoading, isError } = useQuery({
    queryKey: ['products', { page, search }],
    queryFn: () => productsApi.getAll({ page, limit: 10, search: search || undefined }),
    staleTime: 0, // Always refetch when query key changes
  })

  const products = productsData?.data?.products || []
  const pagination = productsData?.pagination

  if (isLoading) {
    return (
      <div className="space-y-6">
        <ProductsHeader total={0} />
        <DataCard title="قائمة المنتجات" description="جارٍ التحميل...">
          <TableSkeleton rows={5} />
        </DataCard>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <ProductsHeader total={0} />
        <DataCard title="قائمة المنتجات" description="حدث خطأ في تحميل البيانات">
          <div className="text-center py-8 text-muted-foreground">
            فشل في تحميل المنتجات. يرجى المحاولة مرة أخرى.
          </div>
        </DataCard>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <ProductsHeader total={productsData?.results} />

      <DataCard
        title="قائمة المنتجات"
        description={`${productsData?.results || 0} منتج`}
      >
        <div className="space-y-4">
          <ProductsFilters searchValue={search} />

          <Suspense fallback={<TableSkeleton rows={5} />}>
            <ProductsTableExpanded
              products={products}
              pagination={pagination ? {
                currentPage: pagination.currentPage,
                totalPages: pagination.totalPages,
                totalResults: pagination.totalResults || productsData?.results || 0,
              } : undefined}
            />
          </Suspense>
        </div>
      </DataCard>
    </div>
  )
}

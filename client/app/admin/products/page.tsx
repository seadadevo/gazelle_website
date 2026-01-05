import { Suspense } from 'react'
import { getProducts } from '@/lib/api/server'
import { DataCard, TableSkeleton } from '@/components/admin/shared'
import {
  ProductsTable,
  ProductsFilters,
  ProductsHeader,
} from '@/components/admin/products/products-table'

interface PageProps {
  searchParams: Promise<{ page?: string; search?: string }>
}

export default async function ProductsPage({ searchParams }: PageProps) {
  const params = await searchParams
  const page = Number(params.page) || 1
  const search = params.search || ''

  // Server-side data fetching
  let productsData
  try {
    productsData = await getProducts({ page, limit: 10, search: search || undefined })
  } catch (error) {
    productsData = { data: { products: [] }, results: 0, pagination: null }
  }

  const products = productsData?.data?.products || []
  const pagination = productsData?.pagination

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
            <ProductsTable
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

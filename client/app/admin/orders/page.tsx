import { Suspense } from 'react'
import { getOrders } from '@/lib/api/server'
import { DataCard, TableSkeleton } from '@/components/admin/shared'
import {
  OrdersTable,
  OrdersFilters,
  OrdersHeader,
} from '@/components/admin/orders/orders-table'

interface PageProps {
  searchParams: Promise<{ page?: string; search?: string; status?: string }>
}

export default async function OrdersPage({ searchParams }: PageProps) {
  const params = await searchParams
  const page = Number(params.page) || 1
  const search = params.search || ''

  // Server-side data fetching
  let ordersData
  try {
    ordersData = await getOrders({ page, limit: 10, search: search || undefined })
  } catch (error) {
    ordersData = { data: { orders: [] }, results: 0, pagination: null }
  }

  const orders = ordersData?.data?.orders || []
  const pagination = ordersData?.pagination

  return (
    <div className="space-y-6">
      <OrdersHeader total={ordersData?.results} />

      <DataCard
        title="قائمة الطلبات"
        description={`${ordersData?.results || 0} طلب`}
      >
        <div className="space-y-4">
          <OrdersFilters searchValue={search} />

          <Suspense fallback={<TableSkeleton rows={5} />}>
            <OrdersTable
              orders={orders}
              pagination={pagination ? {
                currentPage: pagination.currentPage,
                totalPages: pagination.totalPages,
                totalResults: pagination.totalResults || ordersData?.results || 0,
              } : undefined}
            />
          </Suspense>
        </div>
      </DataCard>
    </div>
  )
}

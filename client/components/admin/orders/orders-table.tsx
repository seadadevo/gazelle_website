'use client'

import { useRouter } from 'next/navigation'
import { Order } from '@/lib/api/server'
import { Button } from '@/components/ui/button'
import {
  PageHeader,
  DataTable,
  URLPagination,
  SearchInput,
  FiltersBar,
  FilterSelect,
  ActionButton,
  OrderStatusBadge,
  PaymentStatusBadge,
  type Column,
} from '@/components/admin/shared'
import { ShoppingBag, Eye } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

interface OrdersTableProps {
  orders: Order[]
  pagination?: {
    currentPage: number
    totalPages: number
    totalResults: number
  }
}

export function OrdersTable({ orders, pagination }: OrdersTableProps) {
  const router = useRouter()

  const columns: Column<Order>[] = [
    {
      key: 'orderNumber',
      header: 'رقم الطلب',
      render: (order) => (
        <span className="font-medium">{order.orderNumber}</span>
      ),
    },
    {
      key: 'customer',
      header: 'العميل',
      render: (order) => (
        <div>
          <p className="font-medium">{order.customer?.name || '-'}</p>
          <p className="text-sm text-muted-foreground">{order.customer?.email || '-'}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'المبلغ',
      render: (order) => (
        <span className="font-medium">{formatCurrency(order.totalAmount)}</span>
      ),
    },
    {
      key: 'paymentStatus',
      header: 'حالة الدفع',
      render: (order) => <PaymentStatusBadge status={order.paymentStatus} />,
    },
    {
      key: 'status',
      header: 'حالة الطلب',
      render: (order) => <OrderStatusBadge status={order.status} />,
    },
    {
      key: 'date',
      header: 'التاريخ',
      render: (order) => (
        <span className="text-sm text-muted-foreground">
          {formatDate(order.createdAt)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'الإجراءات',
      className: 'text-center',
      render: (order) => (
        <div className="flex items-center justify-center">
          <ActionButton
            icon={<Eye className="h-4 w-4" />}
            onClick={() => router.push(`/admin/orders/${order._id}`)}
            title="عرض التفاصيل"
          />
        </div>
      ),
    },
  ]

  return (
    <>
      <DataTable
        columns={columns}
        data={orders}
        keyField="_id"
        emptyIcon={<ShoppingBag className="h-12 w-12 text-muted-foreground" />}
        emptyTitle="لا توجد طلبات"
        emptyDescription="لم يتم استلام أي طلبات بعد"
      />

      {pagination && pagination.totalPages > 1 && (
        <URLPagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalResults={pagination.totalResults}
        />
      )}
    </>
  )
}

interface OrdersFiltersProps {
  searchValue?: string
}

export function OrdersFilters({ searchValue }: OrdersFiltersProps) {
  return (
    <FiltersBar>
      <SearchInput
        placeholder="ابحث عن طلب..."
        defaultValue={searchValue}
        className="flex-1"
      />
      <FilterSelect
        paramName="status"
        placeholder="حالة الطلب"
        options={[
          { value: 'all', label: 'جميع الحالات' },
          { value: 'pending', label: 'قيد الانتظار' },
          { value: 'processing', label: 'قيد المعالجة' },
          { value: 'shipped', label: 'تم الشحن' },
          { value: 'delivered', label: 'تم التسليم' },
          { value: 'cancelled', label: 'ملغي' },
        ]}
        className="w-full lg:w-[180px]"
      />
      <FilterSelect
        paramName="payment"
        placeholder="حالة الدفع"
        options={[
          { value: 'all', label: 'جميع الحالات' },
          { value: 'pending', label: 'قيد الانتظار' },
          { value: 'paid', label: 'مدفوع' },
          { value: 'failed', label: 'فشل' },
          { value: 'refunded', label: 'مسترد' },
        ]}
        className="w-full lg:w-[180px]"
      />
    </FiltersBar>
  )
}

interface OrdersHeaderProps {
  total?: number
}

export function OrdersHeader({ total }: OrdersHeaderProps) {
  return (
    <PageHeader
      title="الطلبات"
      description={`إدارة طلبات العملاء${total ? ` • ${total} طلب` : ''}`}
      icon={ShoppingBag}
    />
  )
}

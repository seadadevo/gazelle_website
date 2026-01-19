'use client'

import { useRouter } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { productsApi, Product } from '@/lib/api/dashboard'
import { Button } from '@/components/ui/button'
import {
  PageHeader,
  DataCard,
  DataTable,
  URLPagination,
  SearchInput,
  FiltersBar,
  DeleteConfirm,
  ActionButton,
  ProductImage,
  StockBadge,
  ActiveBadge,
  PriceDisplay,
  ActionIcons,
  type Column,
} from '@/components/admin/shared'
import { revalidateProducts } from '@/lib/actions/revalidate'
import { Package, Plus, Edit } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface ProductsTableProps {
  products: Product[]
  pagination?: {
    currentPage: number
    totalPages: number
    totalResults: number
  }
}

export function ProductsTable({ products, pagination }: ProductsTableProps) {
  const router = useRouter()
  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: productsApi.delete,
    onSuccess: async () => {
      await revalidateProducts()
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })

  const columns: Column<Product>[] = [
    {
      key: 'image',
      header: 'صورة',
      render: (product) => (
        <ProductImage 
          src={product.images?.[0]?.url} 
          alt={product.title} 
          size="md" 
        />
      ),
    },
    {
      key: 'title',
      header: 'المنتج',
      render: (product) => (
        <div>
          <p className="font-medium">{product.title}</p>
          <p className="text-sm text-muted-foreground">{product.sku || '-'}</p>
        </div>
      ),
    },
    {
      key: 'price',
      header: 'السعر',
      render: (product) => (
        <PriceDisplay price={product.price} comparePrice={product.discountPrice} />
      ),
    },
    {
      key: 'stock',
      header: 'المخزون',
      render: (product) => (
        <StockBadge quantity={product.stockQuantity || product.quantity || 0} />
      ),
    },
    {
      key: 'category',
      header: 'التصنيف',
      render: (product) => (
        <Badge variant="outline">{product.category?.name || '-'}</Badge>
      ),
    },
    {
      key: 'status',
      header: 'الحالة',
      render: (product) => <ActiveBadge isActive={product.isActive} />,
    },
    {
      key: 'actions',
      header: 'الإجراءات',
      className: 'text-center',
      render: (product) => (
        <div className="flex items-center justify-center gap-1">
          <ActionButton
            icon={<Edit className="h-4 w-4" />}
            onClick={() => router.push(`/admin/products/${product._id}/edit`)}
            title="تعديل"
          />
          <DeleteConfirm
            itemName={product.title}
            onConfirm={() => deleteMutation.mutateAsync(product._id)}
            loading={deleteMutation.isPending}
          />
        </div>
      ),
    },
  ]

  return (
    <>
      <DataTable
        columns={columns}
        data={products}
        keyField="_id"
        emptyIcon={<Package className="h-12 w-12 text-muted-foreground" />}
        emptyTitle="لا توجد منتجات"
        emptyDescription="ابدأ بإضافة منتجك الأول"
        emptyAction={
          <Button onClick={() => router.push('/admin/products/new')}>
            <Plus className="h-4 w-4 ml-2" />
            إضافة منتج
          </Button>
        }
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

interface ProductsFiltersProps {
  searchValue?: string
}

export function ProductsFilters({ searchValue }: ProductsFiltersProps) {
  return (
    <FiltersBar>
      <SearchInput
        placeholder="ابحث عن منتج..."
        defaultValue={searchValue}
        className="flex-1"
      />
    </FiltersBar>
  )
}

interface ProductsHeaderProps {
  total?: number
}

export function ProductsHeader({ total }: ProductsHeaderProps) {
  const router = useRouter()

  return (
    <PageHeader
      title="المنتجات"
      description={`إدارة منتجات المتجر${total ? ` • ${total} منتج` : ''}`}
      icon={Package}
    >
      <Button onClick={() => router.push('/admin/products/new')}>
        <Plus className="h-4 w-4 ml-2" />
        إضافة منتج
      </Button>
    </PageHeader>
  )
}

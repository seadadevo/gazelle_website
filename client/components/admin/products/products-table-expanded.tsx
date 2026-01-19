'use client'

import { useMemo, useState, memo } from 'react'
import { useRouter } from 'next/navigation'
import {
  useReactTable,
  getCoreRowModel,
  getExpandedRowModel,
  flexRender,
  ColumnDef,
  Row,
  ExpandedState,
} from '@tanstack/react-table'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { productsApi } from '@/lib/api/dashboard'
import { useToggleProductStatus } from '@/lib/hooks/use-product-mutations'
import { revalidateProducts } from '@/lib/actions/revalidate'

// UI Components
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

// Icons
import {
  ChevronDown,
  ChevronRight,
  Package,
  Plus,
  Edit,
  Loader2,
  AlertCircle,
} from 'lucide-react'

// Shared components
import {
  URLPagination,
  SearchInput,
  FiltersBar,
  DeleteConfirm,
  ActionButton,
  ProductImage,
  StockBadge,
  PriceDisplay,
  PageHeader,
} from '@/components/admin/shared'

// ============ Types ============
export interface ProductVariant {
  _id: string
  size: string
  color: string
  colorCode?: string
  sku: string
  stock: number
  price: number | null
  isActive: boolean
}

export interface ProductWithVariants {
  _id: string
  title: string
  description: string
  price: number
  discountPrice?: number
  category?: {
    _id: string
    name: string
    slug?: string
  }
  collection?: {
    _id: string
    name: string
  }
  // Support multiple image formats for backwards compatibility
  images: Array<{
    url: string
    alt?: string
    isPrimary?: boolean
    color?: string
  }> | string[]
  variants?: ProductVariant[] // Make optional for backwards compatibility
  stockQuantity?: number
  quantity?: number // Legacy field name
  isActive: boolean
  isFeatured?: boolean
  createdAt: string
}

interface ProductsTableProps {
  products: ProductWithVariants[]
  pagination?: {
    currentPage: number
    totalPages: number
    totalResults: number
  }
}

/**
 * Helper to get image URL from either string array or object array format
 * Priority: 1) isPrimary: true image, 2) First image in array
 */
const getImageUrl = (images: ProductWithVariants['images']): string | undefined => {
  // Guard: No images or empty array
  if (!images || images.length === 0) return undefined
  
  const firstImage = images[0]
  
  // Case 1: Array of strings (legacy format)
  if (typeof firstImage === 'string') {
    return firstImage
  }
  
  // Case 2: Array of objects { url, alt, isPrimary, color }
  const imageObjects = images as Array<{ url: string; alt?: string; isPrimary?: boolean; color?: string }>
  
  // Find primary image first
  const primaryImage = imageObjects.find((img) => img.isPrimary === true)
  if (primaryImage?.url) {
    return primaryImage.url
  }
  
  // Fallback to first image with a valid URL
  const firstValidImage = imageObjects.find((img) => img.url && img.url.trim() !== '')
  return firstValidImage?.url || undefined
}

// ============ Memoized Sub-Components ============

/**
 * Variant sub-table row - memoized to prevent re-renders
 */
const VariantRow = memo(function VariantRow({
  variant,
  basePrice,
}: {
  variant: ProductVariant
  basePrice: number
}) {
  return (
    <TableRow className="bg-muted/20 hover:bg-muted/30">
      <TableCell className="pr-12">
        <div className="flex items-center gap-2">
          {variant.colorCode && (
            <span
              className="w-4 h-4 rounded-full border shadow-sm"
              style={{ backgroundColor: variant.colorCode }}
              title={variant.color}
            />
          )}
          <span className="font-medium">{variant.color}</span>
        </div>
      </TableCell>
      <TableCell>
        <Badge variant="outline" className="font-mono">
          {variant.size}
        </Badge>
      </TableCell>
      <TableCell>
        <code className="text-xs bg-muted px-2 py-1 rounded">
          {variant.sku}
        </code>
      </TableCell>
      <TableCell>
        <StockBadge quantity={variant.stock} />
      </TableCell>
      <TableCell>
        {variant.price ? (
          <PriceDisplay price={variant.price} />
        ) : (
          <span className="text-muted-foreground text-sm">
            السعر الأساسي ({basePrice} ر.س)
          </span>
        )}
      </TableCell>
      <TableCell>
        <Badge variant={variant.isActive ? 'default' : 'secondary'}>
          {variant.isActive ? 'نشط' : 'معطل'}
        </Badge>
      </TableCell>
    </TableRow>
  )
})

/**
 * Variants sub-table - displayed when row is expanded
 */
const VariantsSubTable = memo(function VariantsSubTable({
  variants,
  basePrice,
}: {
  variants: ProductVariant[]
  basePrice: number
}) {
  if (!variants || variants.length === 0) {
    return (
      <div className="p-4 text-center text-muted-foreground">
        <AlertCircle className="w-5 h-5 mx-auto mb-2" />
        لا توجد متغيرات
      </div>
    )
  }

  return (
    <div className="p-4 bg-muted/10">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-[150px]">اللون</TableHead>
            <TableHead className="w-[100px]">المقاس</TableHead>
            <TableHead className="w-[150px]">SKU</TableHead>
            <TableHead className="w-[100px]">المخزون</TableHead>
            <TableHead className="w-[150px]">السعر</TableHead>
            <TableHead className="w-[100px]">الحالة</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {variants.map((variant) => (
            <VariantRow
              key={variant._id || variant.sku}
              variant={variant}
              basePrice={basePrice}
            />
          ))}
        </TableBody>
      </Table>
    </div>
  )
})

/**
 * Active status switch with optimistic update
 * Features: Proper styling, disabled visual cue, loading indicator
 */
const ActiveSwitch = memo(function ActiveSwitch({
  productId,
  isActive,
}: {
  productId: string
  isActive: boolean
}) {
  const { toggleStatus, isToggling } = useToggleProductStatus()
  const isPending = isToggling(productId)

  return (
    <div className="flex items-center justify-start gap-2">
      <Switch
        checked={isActive}
        onCheckedChange={() => toggleStatus(productId)}
        disabled={isPending}
        aria-label={isActive ? 'إلغاء التفعيل' : 'تفعيل'}
        className={`
          data-[state=checked]:bg-primary
          data-[state=unchecked]:bg-input
          ${isPending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          transition-opacity duration-200
        `}
      />
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
      ) : (
        <span className={`text-xs font-medium ${
          isActive ? 'text-green-600 dark:text-green-400' : 'text-muted-foreground'
        }`}>
          {isActive ? 'نشط' : 'معطل'}
        </span>
      )}
    </div>
  )
})

/**
 * Row actions (edit, delete)
 */
const ProductActions = memo(function ProductActions({
  product,
  onDelete,
  isDeleting,
}: {
  product: ProductWithVariants
  onDelete: () => void
  isDeleting: boolean
}) {
  const router = useRouter()

  return (
    <div className="flex items-center justify-center gap-1">
      <ActionButton
        icon={<Edit className="h-4 w-4" />}
        onClick={() => router.push(`/admin/products/${product._id}/edit`)}
        title="تعديل"
      />
      <DeleteConfirm
        itemName={product.title}
        onConfirm={onDelete}
        loading={isDeleting}
      />
    </div>
  )
})

// ============ Main Table Component ============
export function ProductsTableExpanded({
  products,
  pagination,
}: ProductsTableProps) {
  const router = useRouter()
  const queryClient = useQueryClient()
  
  // Expanded state for rows
  const [expanded, setExpanded] = useState<ExpandedState>({})

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: productsApi.delete,
    onSuccess: async () => {
      await revalidateProducts()
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })

  // Column definitions - memoized to prevent unnecessary re-renders
  const columns = useMemo<ColumnDef<ProductWithVariants>[]>(
    () => [
      // Expand/collapse column
      {
        id: 'expand',
        header: () => null,
        cell: ({ row }) => (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              row.toggleExpanded()
            }}
            className="p-0 h-8 w-8"
            aria-label={row.getIsExpanded() ? 'طي' : 'توسيع'}
          >
            {row.getIsExpanded() ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>
        ),
        size: 40,
      },
      // Image column
      {
        id: 'image',
        header: 'صورة',
        cell: ({ row }) => {
          const imageUrl = getImageUrl(row.original.images)
          return (
            <ProductImage
              src={imageUrl}
              alt={row.original.title}
              size="md"
            />
          )
        },
        size: 80,
      },
      // Title & variants count
      {
        accessorKey: 'title',
        header: 'المنتج',
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.title}</p>
            <p className="text-sm text-muted-foreground">
              {row.original.variants?.length || 0} متغيرات
            </p>
          </div>
        ),
      },
      // Category
      {
        id: 'category',
        header: 'التصنيف',
        cell: ({ row }) => (
          <Badge variant="outline">
            {row.original.category?.name || '-'}
          </Badge>
        ),
      },
      // Base price
      {
        accessorKey: 'price',
        header: 'السعر الأساسي',
        cell: ({ row }) => (
          <PriceDisplay
            price={row.original.price}
            comparePrice={row.original.discountPrice}
          />
        ),
      },
      // Total stock (calculated from all variants)
      {
        id: 'totalStock',
        header: 'إجمالي المخزون',
        cell: ({ row }) => {
          const totalStock = row.original.stockQuantity ?? 
            row.original.quantity ??
            row.original.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) ?? 0
          return <StockBadge quantity={totalStock} />
        },
      },
      // Active status with optimistic toggle
      {
        accessorKey: 'isActive',
        header: 'الحالة',
        cell: ({ row }) => (
          <ActiveSwitch
            productId={row.original._id}
            isActive={row.original.isActive}
          />
        ),
      },
      // Actions
      {
        id: 'actions',
        header: 'الإجراءات',
        cell: ({ row }) => (
          <ProductActions
            product={row.original}
            onDelete={() => deleteMutation.mutateAsync(row.original._id)}
            isDeleting={
              deleteMutation.isPending &&
              deleteMutation.variables === row.original._id
            }
          />
        ),
      },
    ],
    [deleteMutation]
  )

  // Table instance
  const table = useReactTable({
    data: products,
    columns,
    state: {
      expanded,
    },
    onExpandedChange: setExpanded,
    getRowCanExpand: (row) => (row.original.variants?.length || 0) > 0,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getRowId: (row) => row._id,
  })

  // Empty state
  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">لا توجد منتجات</h3>
        <p className="text-muted-foreground mb-4">ابدأ بإضافة منتجك الأول</p>
        <Button onClick={() => router.push('/admin/products/new')}>
          <Plus className="h-4 w-4 ml-2" />
          إضافة منتج
        </Button>
      </div>
    )
  }

  return (
    <>
      <div className="rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="bg-muted/50">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    style={{ width: header.getSize() }}
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRowWithExpand
                key={row.id}
                row={row}
              />
            ))}
          </TableBody>
        </Table>
      </div>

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

/**
 * Individual table row with expansion support
 * Memoized to prevent re-renders when other rows expand/collapse
 */
const TableRowWithExpand = memo(function TableRowWithExpand({
  row,
}: {
  row: Row<ProductWithVariants>
}) {
  return (
    <>
      <TableRow
        className="hover:bg-muted/30 cursor-pointer"
        onClick={() => row.toggleExpanded()}
      >
        {row.getVisibleCells().map((cell) => (
          <TableCell key={cell.id}>
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        ))}
      </TableRow>
      
      {/* Expanded content - variants sub-table */}
      {row.getIsExpanded() && (
        <TableRow>
          <TableCell colSpan={row.getVisibleCells().length} className="p-0">
            <VariantsSubTable
              variants={row.original.variants || []}
              basePrice={row.original.price}
            />
          </TableCell>
        </TableRow>
      )}
    </>
  )
})

// ============ Filter & Header Components ============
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

// ============ Legacy Export for Backwards Compatibility ============
// This maintains the same API as the original ProductsTable
export { ProductsTableExpanded as ProductsTable }

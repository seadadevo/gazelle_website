'use client'

import { useState } from 'react'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { productsApi } from '@/lib/api/dashboard'
import { type InventoryProduct, type InventoryStats } from '@/lib/api/server'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  PageHeader,
  DataCard,
  StatsGrid,
  StatCard,
  DataTable,
  type Column,
} from '@/components/admin/shared'
import { revalidateInventory, revalidateProducts } from '@/lib/actions/revalidate'
import {
  Warehouse,
  Package,
  AlertTriangle,
  PackageX,
  Search,
  Filter,
  Eye,
  Loader2,
  Plus,
  Minus,
  Save,
  ArrowUpDown,
  RefreshCcw,
  Boxes,
} from 'lucide-react'

// ============ Types ============
interface CategoryFilter {
  _id: string
  name: string
}

// ============ Helper Functions ============
const getStatusBadge = (status: string) => {
  switch (status) {
    case 'in_stock':
      return <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">متوفر</Badge>
    case 'low_stock':
      return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">مخزون منخفض</Badge>
    case 'out_of_stock':
      return <Badge className="bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">نفد المخزون</Badge>
    default:
      return <Badge variant="secondary">غير معروف</Badge>
  }
}

// ============ Inventory Header ============
interface InventoryHeaderProps {
  stats: InventoryStats
  onRefresh: () => void
}

export function InventoryHeader({ stats, onRefresh }: InventoryHeaderProps) {
  return (
    <>
      <PageHeader title="إدارة المخزون" description="تتبع وإدارة مخزون المنتجات" icon={Warehouse}>
        <Button variant="outline" onClick={onRefresh} className="gap-2">
          <RefreshCcw className="h-4 w-4" />
          تحديث
        </Button>
      </PageHeader>

      <StatsGrid columns={4}>
        <StatCard title="إجمالي المنتجات" value={stats.totalProducts} icon={Package} color="primary" />
        <StatCard title="إجمالي المخزون" value={stats.totalStock} icon={Boxes} color="blue" />
        <StatCard title="مخزون منخفض" value={stats.lowStock} icon={AlertTriangle} color="yellow" />
        <StatCard title="نفد المخزون" value={stats.outOfStock} icon={PackageX} color="red" />
      </StatsGrid>
    </>
  )
}

// ============ Inventory Filters ============
interface InventoryFiltersProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  statusFilter: string
  onStatusChange: (value: string) => void
  categoryFilter: string
  onCategoryChange: (value: string) => void
  sortBy: string
  onSortChange: (value: string) => void
  categories: CategoryFilter[]
}

export function InventoryFilters({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  categoryFilter,
  onCategoryChange,
  sortBy,
  onSortChange,
  categories,
}: InventoryFiltersProps) {
  return (
    <Card>
      <CardContent className="pt-6">
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="ابحث عن منتج..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pr-9"
          />
        </div>

        <Select value={statusFilter} onValueChange={onStatusChange}>
          <SelectTrigger className="w-full lg:w-[180px]">
            <Filter className="h-4 w-4 ml-2" />
            <SelectValue placeholder="حالة المخزون" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الحالات</SelectItem>
            <SelectItem value="in_stock">متوفر</SelectItem>
            <SelectItem value="low_stock">مخزون منخفض</SelectItem>
            <SelectItem value="out_of_stock">نفد المخزون</SelectItem>
          </SelectContent>
        </Select>

        <Select value={categoryFilter} onValueChange={onCategoryChange}>
          <SelectTrigger className="w-full lg:w-[180px]">
            <SelectValue placeholder="التصنيف" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع التصنيفات</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat._id} value={cat._id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sortBy} onValueChange={onSortChange}>
          <SelectTrigger className="w-full lg:w-[180px]">
            <ArrowUpDown className="h-4 w-4 ml-2" />
            <SelectValue placeholder="ترتيب حسب" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="quantity_asc">الكمية: الأقل أولاً</SelectItem>
            <SelectItem value="quantity_desc">الكمية: الأكثر أولاً</SelectItem>
            <SelectItem value="name_asc">الاسم: أ - ي</SelectItem>
            <SelectItem value="name_desc">الاسم: ي - أ</SelectItem>
          </SelectContent>
        </Select>
      </div>
      </CardContent>
    </Card>
  )
}

// ============ Product Details Dialog ============
interface SizeStock {
  size: string
  stock: number
}

interface ColorStock {
  color: string
  colorCode: string
  stock: number
}

interface InventoryUpdateData {
  quantity: number
  sizes?: SizeStock[]
  colors?: ColorStock[]
}

interface ProductDetailsDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  product: InventoryProduct | null
  onSave: (data: InventoryUpdateData) => void
  isLoading: boolean
}

export function ProductDetailsDialog({
  isOpen,
  onOpenChange,
  product,
  onSave,
  isLoading,
}: ProductDetailsDialogProps) {
  const [editedQuantity, setEditedQuantity] = useState(product?.quantity || 0)
  const [editedSizes, setEditedSizes] = useState(product?.sizes || [])
  const [editedColors, setEditedColors] = useState(product?.colors || [])

  // Reset state when product changes
  useState(() => {
    if (product) {
      setEditedQuantity(product.quantity)
      setEditedSizes(product.sizes || [])
      setEditedColors(product.colors || [])
    }
  })

  const updateSizeStock = (index: number, newStock: number) => {
    const updated = [...editedSizes]
    updated[index].stock = Math.max(0, newStock)
    setEditedSizes(updated)
  }

  const updateColorStock = (index: number, newStock: number) => {
    const updated = [...editedColors]
    updated[index].stock = Math.max(0, newStock)
    setEditedColors(updated)
  }

  if (!product) return null

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-primary" />
            تفاصيل المخزون
          </DialogTitle>
          <DialogDescription>{product.title}</DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh]">
          <div className="space-y-6 p-1">
            {/* Product Info */}
            <div className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg">
              <div className="h-16 w-16 rounded-lg bg-muted overflow-hidden shrink-0">
                {product.images?.[0]?.url ? (
                  <img src={product.images[0].url} alt={product.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center">
                    <Package className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">{product.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {product.category?.name || 'بدون تصنيف'}
                  {product.sku && <span className="mr-2">• SKU: {product.sku}</span>}
                </p>
                <p className="text-sm font-medium mt-1">{product.price} جنيه</p>
              </div>
              {getStatusBadge(product.status)}
            </div>

            {/* Base Quantity */}
            <div className="space-y-2">
              <Label>الكمية الأساسية</Label>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setEditedQuantity(Math.max(0, editedQuantity - 1))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <Input
                  type="number"
                  value={editedQuantity}
                  onChange={(e) => setEditedQuantity(Math.max(0, parseInt(e.target.value) || 0))}
                  className="w-24 text-center"
                  min={0}
                />
                <Button variant="outline" size="icon" onClick={() => setEditedQuantity(editedQuantity + 1)}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Sizes */}
            {editedSizes.length > 0 && (
              <div className="space-y-3">
                <Label>المقاسات</Label>
                <div className="grid grid-cols-2 gap-3">
                  {editedSizes.map((size, index) => (
                    <div key={index} className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg">
                      <Badge variant="outline" className="min-w-[40px] justify-center">
                        {size.size}
                      </Badge>
                      <div className="flex items-center gap-1 flex-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => updateSizeStock(index, size.stock - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <Input
                          type="number"
                          value={size.stock}
                          onChange={(e) => updateSizeStock(index, parseInt(e.target.value) || 0)}
                          className="h-7 w-14 text-center text-sm"
                          min={0}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => updateSizeStock(index, size.stock + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Colors */}
            {editedColors.length > 0 && (
              <div className="space-y-3">
                <Label>الألوان</Label>
                <div className="grid grid-cols-2 gap-3">
                  {editedColors.map((color, index) => (
                    <div key={index} className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg">
                      <div
                        className="h-6 w-6 rounded-full border"
                        style={{ backgroundColor: color.colorCode }}
                        title={color.color}
                      />
                      <span className="text-sm flex-1">{color.color}</span>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => updateColorStock(index, color.stock - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <Input
                          type="number"
                          value={color.stock}
                          onChange={(e) => updateColorStock(index, parseInt(e.target.value) || 0)}
                          className="h-7 w-14 text-center text-sm"
                          min={0}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => updateColorStock(index, color.stock + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <DialogFooter className="gap-2">
          <DialogClose asChild>
            <Button variant="outline">إلغاء</Button>
          </DialogClose>
          <Button onClick={() => onSave({ quantity: editedQuantity, sizes: editedSizes, colors: editedColors })} disabled={isLoading}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin ml-2" /> : <Save className="h-4 w-4 ml-2" />}
            حفظ التغييرات
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============ Inventory Client Component ============
interface InventoryClientProps {
  initialProducts: InventoryProduct[]
  initialStats: InventoryStats
  initialCategories: CategoryFilter[]
}

export function InventoryClient({ initialProducts, initialStats, initialCategories }: InventoryClientProps) {
  const queryClient = useQueryClient()
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('quantity_asc')
  const [selectedProduct, setSelectedProduct] = useState<InventoryProduct | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  // Use query for client-side updates with filters
  const { data: inventoryData, refetch } = useQuery({
    queryKey: ['inventory', searchQuery, statusFilter, categoryFilter],
    queryFn: () =>
      productsApi.getInventory({
        search: searchQuery || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        category: categoryFilter !== 'all' ? categoryFilter : undefined,
      }),
    initialData: {
      data: {
        products: initialProducts,
        stats: initialStats,
        categories: initialCategories,
      },
    },
  })

  const products = inventoryData?.data?.products || initialProducts
  const stats = inventoryData?.data?.stats || initialStats
  const categories = inventoryData?.data?.categories || initialCategories

  // Sort products
  const sortedProducts = [...products].sort((a: InventoryProduct, b: InventoryProduct) => {
    switch (sortBy) {
      case 'quantity_asc':
        return a.quantity - b.quantity
      case 'quantity_desc':
        return b.quantity - a.quantity
      case 'name_asc':
        return a.title.localeCompare(b.title)
      case 'name_desc':
        return b.title.localeCompare(a.title)
      default:
        return 0
    }
  })

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: InventoryUpdateData }) => productsApi.updateInventory(id, data),
    onSuccess: async () => {
      await Promise.all([revalidateInventory(), revalidateProducts()])
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
      setIsDetailsOpen(false)
      setSelectedProduct(null)
    },
  })

  const handleOpenDetails = (product: InventoryProduct) => {
    setSelectedProduct(product)
    setIsDetailsOpen(true)
  }

  const handleSaveChanges = (data: InventoryUpdateData) => {
    if (!selectedProduct) return
    updateMutation.mutate({ id: selectedProduct._id, data })
  }

  const columns: Column<InventoryProduct>[] = [
    {
      key: 'product',
      header: 'المنتج',
      render: (product) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-muted overflow-hidden shrink-0">
            {product.images?.[0]?.url ? (
              <img src={product.images[0].url} alt={product.title} className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full flex items-center justify-center">
                <Package className="h-5 w-5 text-muted-foreground" />
              </div>
            )}
          </div>
          <div>
            <p className="font-medium line-clamp-1">{product.title}</p>
            <p className="text-xs text-muted-foreground">
              {product.category?.name || 'بدون تصنيف'}
              {product.sku && <span className="mr-2">• {product.sku}</span>}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'quantity',
      header: 'الكمية',
      render: (product) => (
        <span className={`font-medium ${product.quantity <= 5 ? (product.quantity === 0 ? 'text-red-600' : 'text-yellow-600') : ''}`}>
          {product.quantity}
        </span>
      ),
    },
    {
      key: 'sizes',
      header: 'المقاسات',
      render: (product) =>
        product.sizes && product.sizes.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {product.sizes.slice(0, 3).map((s, i) => (
              <Badge key={i} variant="outline" className="text-xs">
                {s.size}: {s.stock}
              </Badge>
            ))}
            {product.sizes.length > 3 && <Badge variant="secondary" className="text-xs">+{product.sizes.length - 3}</Badge>}
          </div>
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        ),
    },
    {
      key: 'status',
      header: 'الحالة',
      render: (product) => getStatusBadge(product.status),
    },
    {
      key: 'actions',
      header: 'الإجراءات',
      className: 'text-left',
      render: (product) => (
        <Button variant="ghost" size="icon" onClick={() => handleOpenDetails(product)} title="تفاصيل المخزون">
          <Eye className="h-4 w-4" />
        </Button>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <InventoryHeader stats={stats} onRefresh={() => refetch()} />

      <InventoryFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
        categories={categories}
      />

      <DataCard title="قائمة المخزون" description={`${sortedProducts.length} منتج`}>
        <DataTable
          columns={columns}
          data={sortedProducts}
          keyField="_id"
          emptyIcon={<Warehouse className="h-12 w-12 text-muted-foreground" />}
          emptyTitle="لا توجد منتجات"
          emptyDescription="لم يتم العثور على منتجات تطابق معايير البحث"
        />
      </DataCard>

      <ProductDetailsDialog
        isOpen={isDetailsOpen}
        onOpenChange={(open) => {
          setIsDetailsOpen(open)
          if (!open) setSelectedProduct(null)
        }}
        product={selectedProduct}
        onSave={handleSaveChanges}
        isLoading={updateMutation.isPending}
      />
    </div>
  )
}

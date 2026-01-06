'use client'

import React, { useState } from 'react'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { categoriesApi, productsApi } from '@/lib/api/dashboard'
import { Category } from '@/lib/api/server'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
  DeleteConfirm,
  ActionButton,
  ActiveBadge,
  type Column,
} from '@/components/admin/shared'
import { revalidateCategories } from '@/lib/actions/revalidate'
import {
  FolderTree,
  Plus,
  Edit,
  Loader2,
  ChevronDown,
  ChevronUp,
  PackagePlus,
  Search,
  Check,
  Package,
  Eye,
  Layers,
} from 'lucide-react'

// ============ Types ============
interface CategoryFormData {
  name: string
  description: string
  parent: string
  isActive: boolean
}

// ============ Categories Header ============
interface CategoriesHeaderProps {
  total: number
  active: number
  products: number
  onAddClick: () => void
}

export function CategoriesHeader({ total, active, products, onAddClick }: CategoriesHeaderProps) {
  return (
    <>
      <PageHeader title="التصنيفات" description="إدارة تصنيفات المنتجات والتصنيفات الفرعية" icon={FolderTree}>
        <Button size="lg" className="gap-2" onClick={onAddClick}>
          <Plus className="h-5 w-5" />
          إضافة تصنيف
        </Button>
      </PageHeader>

      <StatsGrid columns={3}>
        <StatCard title="إجمالي التصنيفات" value={total} icon={FolderTree} color="primary" />
        <StatCard title="التصنيفات النشطة" value={active} icon={Eye} color="green" />
        <StatCard title="إجمالي المنتجات" value={products} icon={Package} color="blue" />
      </StatsGrid>
    </>
  )
}

// ============ Category Form Dialog ============
interface CategoryFormDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  editingCategory: Category | null
  parentCategories: Category[]
  onSubmit: (data: CategoryFormData) => void
  isLoading: boolean
}

export function CategoryFormDialog({
  isOpen,
  onOpenChange,
  editingCategory,
  parentCategories,
  onSubmit,
  isLoading,
}: CategoryFormDialogProps) {
  const [formData, setFormData] = useState<CategoryFormData>({
    name: editingCategory?.name || '',
    description: editingCategory?.description || '',
    parent: (editingCategory?.parent as any)?._id || '',
    isActive: editingCategory?.isActive ?? true,
  })

  React.useEffect(() => {
    if (editingCategory) {
      setFormData({
        name: editingCategory.name,
        description: editingCategory.description || '',
        parent: (editingCategory.parent as any)?._id || '',
        isActive: editingCategory.isActive,
      })
    } else {
      setFormData({ name: '', description: '', parent: '', isActive: true })
    }
  }, [editingCategory])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{editingCategory ? 'تعديل التصنيف' : 'إضافة تصنيف جديد'}</DialogTitle>
            <DialogDescription>
              {editingCategory ? 'قم بتعديل بيانات التصنيف' : 'أضف تصنيفًا جديدًا أو تصنيفًا فرعيًا'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">اسم التصنيف *</Label>
              <Input
                id="name"
                placeholder="مثال: فساتين"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">الوصف</Label>
              <Input
                id="description"
                placeholder="وصف التصنيف"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>التصنيف الأب (اختياري)</Label>
              <Select value={formData.parent || 'none'} onValueChange={(value) => setFormData({ ...formData, parent: value === 'none' ? '' : value })}>
                <SelectTrigger>
                  <SelectValue placeholder="بدون - تصنيف رئيسي" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">بدون - تصنيف رئيسي</SelectItem>
                  {parentCategories
                    .filter((c) => c._id !== editingCategory?._id)
                    .map((category) => (
                      <SelectItem key={category._id} value={category._id}>
                        {category.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">اختر تصنيفًا أبًا لإنشاء تصنيف فرعي</p>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <Label htmlFor="isActive">تفعيل التصنيف</Label>
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button type="button" variant="outline">إلغاء</Button>
            </DialogClose>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="h-4 w-4 animate-spin ml-2" />}
              {editingCategory ? 'تحديث' : 'إضافة'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// ============ Bulk Products Dialog ============
interface BulkProductsDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  categoryName: string
  categoryId: string
  onConfirm: (productIds: string[]) => void
  isLoading: boolean
}

export function BulkProductsDialog({
  isOpen,
  onOpenChange,
  categoryName,
  categoryId,
  onConfirm,
  isLoading,
}: BulkProductsDialogProps) {
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([])
  const [productSearch, setProductSearch] = useState('')

  const { data: productsData, isSuccess } = useQuery({
    queryKey: ['all-products-for-category', productSearch],
    queryFn: () => productsApi.getAll({ limit: 100, ...(productSearch ? { search: productSearch } : {}) }),
    enabled: isOpen,
  })

  const allProducts = productsData?.data?.products || []

  // Only set initial selection when dialog opens and data loads for the first time
  const [hasInitialized, setHasInitialized] = useState(false)
  
  React.useEffect(() => {
    if (isOpen && isSuccess && !hasInitialized && allProducts.length > 0) {
      const existingProductIds = allProducts
        .filter((p: { category?: { _id: string } }) => p.category?._id === categoryId)
        .map((p: { _id: string }) => p._id)
      setSelectedProductIds(existingProductIds)
      setHasInitialized(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, isSuccess, hasInitialized, categoryId, allProducts.length])

  // Reset when dialog closes
  React.useEffect(() => {
    if (!isOpen) {
      setHasInitialized(false)
      setSelectedProductIds([])
      setProductSearch('')
    }
  }, [isOpen])

  const toggleProductSelection = (productId: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PackagePlus className="h-5 w-5 text-primary" />
            إضافة منتجات إلى: {categoryName}
          </DialogTitle>
          <DialogDescription>اختر المنتجات التي تريد إضافتها لهذا التصنيف</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="ابحث عن منتج..."
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              className="pr-9"
            />
          </div>

          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{allProducts.length} منتج متاح</span>
            <Badge variant="secondary">{selectedProductIds.length} منتج محدد</Badge>
          </div>

          <ScrollArea className="h-[300px] border rounded-lg">
            <div className="p-2 space-y-1">
              {allProducts.map((product: any) => (
                <div
                  key={product._id}
                  onClick={() => toggleProductSelection(product._id)}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                    selectedProductIds.includes(product._id)
                      ? 'bg-primary/10 border border-primary/20'
                      : 'hover:bg-muted/50'
                  }`}
                >
                  <Checkbox
                    checked={selectedProductIds.includes(product._id)}
                    onCheckedChange={() => toggleProductSelection(product._id)}
                  />
                  <div className="h-10 w-10 rounded-lg bg-muted overflow-hidden shrink-0">
                    {product.images?.[0]?.url ? (
                      <img src={product.images[0].url} alt={product.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center">
                        <Package className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{product.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {product.price} جنيه
                      {product.category && <span className="mr-2">• في: {product.category.name}</span>}
                    </p>
                  </div>
                  {selectedProductIds.includes(product._id) && <Check className="h-4 w-4 text-primary shrink-0" />}
                </div>
              ))}
              {allProducts.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">لا توجد منتجات</div>
              )}
            </div>
          </ScrollArea>
        </div>

        <DialogFooter className="gap-2">
          <DialogClose asChild>
            <Button type="button" variant="outline">إلغاء</Button>
          </DialogClose>
          <Button
            onClick={() => onConfirm(selectedProductIds)}
            disabled={selectedProductIds.length === 0 || isLoading}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin ml-2" /> : <PackagePlus className="h-4 w-4 ml-2" />}
            إضافة {selectedProductIds.length} منتج
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============ Categories Table Client Component ============
interface CategoriesClientProps {
  initialCategories: Category[]
}

export function CategoriesClient({ initialCategories }: CategoriesClientProps) {
  const queryClient = useQueryClient()
  const [isOpen, setIsOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [isProductsDialogOpen, setIsProductsDialogOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [expandedCategories, setExpandedCategories] = useState<string[]>([])

  // Use query for client-side updates
  const { data } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.getAll,
    initialData: { data: { categories: initialCategories } },
  })

  const allCategories: Category[] = data?.data?.categories || initialCategories
  const parentCategories = allCategories.filter((c) => !c.parent)

  // Stats
  const totalCategories = allCategories.length
  const activeCategories = allCategories.filter((c) => c.isActive).length
  const totalProducts = allCategories.reduce((sum, c) => sum + (c.productsCount || 0), 0)

  // Mutations
  const createMutation = useMutation({
    mutationFn: categoriesApi.create,
    onSuccess: async () => {
      await revalidateCategories()
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      setIsOpen(false)
      setEditingCategory(null)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => categoriesApi.update(id, data),
    onSuccess: async () => {
      await revalidateCategories()
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      setIsOpen(false)
      setEditingCategory(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: categoriesApi.delete,
    onSuccess: async () => {
      await revalidateCategories()
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })

  const bulkAddProductsMutation = useMutation({
    mutationFn: ({ productIds, categoryId }: { productIds: string[]; categoryId: string }) =>
      productsApi.bulkUpdateCategory(productIds, categoryId),
    onSuccess: async () => {
      await revalidateCategories()
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      setIsProductsDialogOpen(false)
      setSelectedCategory(null)
    },
  })

  const handleSubmit = (formData: CategoryFormData) => {
    const submitData = { ...formData, parent: formData.parent || null }
    if (editingCategory) {
      updateMutation.mutate({ id: editingCategory._id, data: submitData })
    } else {
      createMutation.mutate(submitData)
    }
  }

  const handleEdit = (category: Category) => {
    setEditingCategory(category)
    setIsOpen(true)
  }

  const toggleExpand = (categoryId: string) => {
    setExpandedCategories((prev) =>
      prev.includes(categoryId) ? prev.filter((id) => id !== categoryId) : [...prev, categoryId]
    )
  }

  const getSubcategories = (parentId: string) => {
    return allCategories.filter((c) => (c.parent as any)?._id === parentId)
  }

  // Build flat list with subcategories for table
  const tableData: (Category & { isSubcategory?: boolean; parentId?: string })[] = []
  parentCategories.forEach((cat) => {
    tableData.push(cat)
    if (expandedCategories.includes(cat._id)) {
      getSubcategories(cat._id).forEach((sub) => {
        tableData.push({ ...sub, isSubcategory: true, parentId: cat._id })
      })
    }
  })

  const columns: Column<Category & { isSubcategory?: boolean }>[] = [
    {
      key: 'expand',
      header: '',
      className: 'w-10',
      render: (cat) => {
        if (cat.isSubcategory) return null
        const subcats = getSubcategories(cat._id)
        if (subcats.length === 0) return null
        const isExpanded = expandedCategories.includes(cat._id)
        return (
          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => toggleExpand(cat._id)}>
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        )
      },
    },
    {
      key: 'name',
      header: 'التصنيف',
      render: (cat) => (
        <div className={`flex items-center gap-3 ${cat.isSubcategory ? 'pr-6' : ''}`}>
          <div
            className={`${cat.isSubcategory ? 'h-8 w-8' : 'h-10 w-10'} ${
              cat.isSubcategory ? 'bg-secondary/50' : 'bg-primary/10'
            } rounded-lg flex items-center justify-center`}
          >
            {cat.isSubcategory ? (
              <Layers className="h-4 w-4 text-muted-foreground" />
            ) : (
              <FolderTree className="h-5 w-5 text-primary" />
            )}
          </div>
          <div>
            <p className={`font-medium ${cat.isSubcategory ? 'text-sm' : ''}`}>{cat.name}</p>
            {cat.description && <p className="text-xs text-muted-foreground line-clamp-1">{cat.description}</p>}
            {!cat.isSubcategory && getSubcategories(cat._id).length > 0 && (
              <p className="text-xs text-primary">{getSubcategories(cat._id).length} تصنيف فرعي</p>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'products',
      header: 'المنتجات',
      render: (cat) => (
        <span className="flex items-center gap-1">
          <Package className={`${cat.isSubcategory ? 'h-3 w-3' : 'h-4 w-4'} text-muted-foreground`} />
          {cat.productsCount || 0}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'الحالة',
      render: (cat) => <ActiveBadge isActive={cat.isActive} />,
    },
    {
      key: 'actions',
      header: 'الإجراءات',
      className: 'text-left',
      render: (cat) => (
        <div className="flex items-center gap-1">
          <ActionButton
            icon={<PackagePlus className={`${cat.isSubcategory ? 'h-3 w-3' : 'h-4 w-4'} text-primary`} />}
            onClick={() => {
              setSelectedCategory(cat)
              setIsProductsDialogOpen(true)
            }}
            title="إضافة منتجات"
          />
          <ActionButton
            icon={<Edit className={`${cat.isSubcategory ? 'h-3 w-3' : 'h-4 w-4'}`} />}
            onClick={() => handleEdit(cat)}
            title="تعديل"
          />
          <DeleteConfirm
            itemName={cat.name}
            onConfirm={() => deleteMutation.mutateAsync(cat._id)}
            loading={deleteMutation.isPending}
          />
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <CategoriesHeader
        total={totalCategories}
        active={activeCategories}
        products={totalProducts}
        onAddClick={() => {
          setEditingCategory(null)
          setIsOpen(true)
        }}
      />

      <DataCard title="قائمة التصنيفات" description="التصنيفات الرئيسية والفرعية">
        <DataTable
          columns={columns}
          data={tableData}
          keyField="_id"
          emptyIcon={<FolderTree className="h-12 w-12 text-muted-foreground" />}
          emptyTitle="لا توجد تصنيفات"
          emptyDescription="ابدأ بإضافة تصنيفك الأول"
          emptyAction={
            <Button onClick={() => setIsOpen(true)}>
              <Plus className="h-4 w-4 ml-2" />
              إضافة تصنيف
            </Button>
          }
        />
      </DataCard>

      <CategoryFormDialog
        isOpen={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open)
          if (!open) setEditingCategory(null)
        }}
        editingCategory={editingCategory}
        parentCategories={parentCategories}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />

      {selectedCategory && (
        <BulkProductsDialog
          isOpen={isProductsDialogOpen}
          onOpenChange={(open) => {
            setIsProductsDialogOpen(open)
            if (!open) setSelectedCategory(null)
          }}
          categoryName={selectedCategory.name}
          categoryId={selectedCategory._id}
          onConfirm={(productIds) =>
            bulkAddProductsMutation.mutate({ productIds, categoryId: selectedCategory._id })
          }
          isLoading={bulkAddProductsMutation.isPending}
        />
      )}
    </div>
  )
}

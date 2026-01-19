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
  DialogClose,
} from '@/components/ui/dialog'
import {
  PageHeader,
  DataCard,
  StatsGrid,
  StatCard,
} from '@/components/admin/shared'
import { CategoryTreeTable } from './category-tree-table'
import { ParentCategorySelect } from './parent-category-select'
import { revalidateCategories } from '@/lib/actions/revalidate'
import {
  FolderTree,
  Plus,
  Loader2,
  PackagePlus,
  Search,
  Check,
  Package,
  Eye,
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
  preselectedParentId?: string
  preselectedParentName?: string
}

export function CategoryFormDialog({
  isOpen,
  onOpenChange,
  editingCategory,
  parentCategories,
  onSubmit,
  isLoading,
  preselectedParentId,
  preselectedParentName,
}: CategoryFormDialogProps) {
  const [formData, setFormData] = useState<CategoryFormData>({
    name: editingCategory?.name || '',
    description: editingCategory?.description || '',
    parent: (editingCategory?.parent as any)?._id || preselectedParentId || '',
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
      setFormData({ name: '', description: '', parent: preselectedParentId || '', isActive: true })
    }
  }, [editingCategory, preselectedParentId])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  // Determine dialog title based on context
  const dialogTitle = editingCategory 
    ? 'تعديل التصنيف' 
    : preselectedParentName 
      ? `إضافة تصنيف فرعي في "${preselectedParentName}"`
      : 'إضافة تصنيف جديد'

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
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
              <ParentCategorySelect
                categories={parentCategories}
                value={formData.parent || null}
                onChange={(id) => setFormData({ ...formData, parent: id || '' })}
                excludeCategoryId={editingCategory?._id}
                placeholder="اختر التصنيف الأب"
                emptyLabel="بدون - تصنيف رئيسي"
              />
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
  const [preselectedParent, setPreselectedParent] = useState<Category | null>(null)

  // Use query for client-side updates
  const { data, isLoading: isCategoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.getAll,
    initialData: { data: { categories: initialCategories } },
  })

  const allCategories: Category[] = data?.data?.categories || initialCategories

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
      setPreselectedParent(null)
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
    setPreselectedParent(null)
    setIsOpen(true)
  }

  const handleAddSubcategory = (parentCategory: Category) => {
    setEditingCategory(null)
    setPreselectedParent(parentCategory)
    setIsOpen(true)
  }

  const handleDelete = async (category: Category) => {
    if (confirm(`هل أنت متأكد من حذف التصنيف "${category.name}"؟`)) {
      await deleteMutation.mutateAsync(category._id)
    }
  }

  const handleAddProducts = (category: Category) => {
    setSelectedCategory(category)
    setIsProductsDialogOpen(true)
  }

  return (
    <div className="space-y-6">
      <CategoriesHeader
        total={totalCategories}
        active={activeCategories}
        products={totalProducts}
        onAddClick={() => {
          setEditingCategory(null)
          setPreselectedParent(null)
          setIsOpen(true)
        }}
      />

      <DataCard title="قائمة التصنيفات" description="التصنيفات الرئيسية والفرعية مع التسلسل الهرمي">
        <CategoryTreeTable
          categories={allCategories}
          isLoading={isCategoriesLoading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onAddSubcategory={handleAddSubcategory}
          onAddProducts={handleAddProducts}
        />
      </DataCard>

      <CategoryFormDialog
        isOpen={isOpen}
        onOpenChange={(open) => {
          setIsOpen(open)
          if (!open) {
            setEditingCategory(null)
            setPreselectedParent(null)
          }
        }}
        editingCategory={editingCategory}
        parentCategories={allCategories}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
        preselectedParentId={preselectedParent?._id}
        preselectedParentName={preselectedParent?.name}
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

'use client'

import { useState, useEffect } from 'react'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { collectionsApi, productsApi } from '@/lib/api/dashboard'
import { Collection } from '@/lib/api/server'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
import { revalidateCollections } from '@/lib/actions/revalidate'
import {
  Layers,
  Plus,
  Pencil,
  Loader2,
  Star,
  Eye,
  Calendar,
  Package,
  PackagePlus,
  Search,
  Check,
} from 'lucide-react'

// ============ Constants ============
const SEASONS = [
  { value: 'spring', label: 'ربيع' },
  { value: 'summer', label: 'صيف' },
  { value: 'fall', label: 'خريف' },
  { value: 'winter', label: 'شتاء' },
  { value: 'all-season', label: 'كل المواسم' },
]

// ============ Types ============
interface CollectionFormData {
  name: string
  description: string
  season: 'spring' | 'summer' | 'fall' | 'winter' | 'all-season'
  year: number
  isActive: boolean
  isFeatured: boolean
}

const initialFormData: CollectionFormData = {
  name: '',
  description: '',
  season: 'all-season',
  year: new Date().getFullYear(),
  isActive: true,
  isFeatured: false,
}

// ============ Helper Functions ============
const getSeasonLabel = (season: string) => SEASONS.find((s) => s.value === season)?.label || season

const getSeasonColor = (season: string) => {
  switch (season) {
    case 'spring':
      return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
    case 'summer':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
    case 'fall':
      return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400'
    case 'winter':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
  }
}

// ============ Season Badge Component ============
function SeasonBadge({ season }: { season: string }) {
  return <Badge className={getSeasonColor(season)}>{getSeasonLabel(season)}</Badge>
}

// ============ Featured Badge Component ============
function FeaturedBadge() {
  return (
    <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
      <Star className="h-3 w-3 ml-1 fill-current" />
      مميز
    </Badge>
  )
}

// ============ Collections Header ============
interface CollectionsHeaderProps {
  total: number
  featured: number
  active: number
  products: number
  onAddClick: () => void
}

export function CollectionsHeader({ total, featured, active, products, onAddClick }: CollectionsHeaderProps) {
  return (
    <>
      <PageHeader title="المجموعات (Collections)" description="إدارة مجموعات المنتجات الموسمية والخاصة" icon={Layers}>
        <Button size="lg" className="gap-2" onClick={onAddClick}>
          <Plus className="h-5 w-5" />
          إضافة مجموعة جديدة
        </Button>
      </PageHeader>

      <StatsGrid columns={4}>
        <StatCard title="إجمالي المجموعات" value={total} icon={Layers} color="primary" />
        <StatCard title="المجموعات المميزة" value={featured} icon={Star} color="yellow" />
        <StatCard title="المجموعات النشطة" value={active} icon={Eye} color="green" />
        <StatCard title="إجمالي المنتجات" value={products} icon={Package} color="blue" />
      </StatsGrid>
    </>
  )
}

// ============ Collection Form Dialog ============
interface CollectionFormDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  editingCollection: Collection | null
  onSubmit: (data: CollectionFormData) => void
  isLoading: boolean
}

export function CollectionFormDialog({
  isOpen,
  onOpenChange,
  editingCollection,
  onSubmit,
  isLoading,
}: CollectionFormDialogProps) {
  const [formData, setFormData] = useState<CollectionFormData>(
    editingCollection
      ? {
          name: editingCollection.name,
          description: editingCollection.description || '',
          season: editingCollection.season as CollectionFormData['season'],
          year: editingCollection.year,
          isActive: editingCollection.isActive,
          isFeatured: editingCollection.isFeatured,
        }
      : initialFormData
  )

  // Reset form when editing collection changes
  useState(() => {
    if (editingCollection) {
      setFormData({
        name: editingCollection.name,
        description: editingCollection.description || '',
        season: editingCollection.season,
        year: editingCollection.year,
        isActive: editingCollection.isActive,
        isFeatured: editingCollection.isFeatured,
      })
    } else {
      setFormData(initialFormData)
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{editingCollection ? 'تعديل المجموعة' : 'إضافة مجموعة جديدة'}</DialogTitle>
          <DialogDescription>
            {editingCollection ? 'قم بتعديل بيانات المجموعة' : 'أضف مجموعة جديدة لتنظيم منتجاتك'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">اسم المجموعة *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="مثال: مجموعة صيف 2026"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">الوصف</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="وصف المجموعة..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>الموسم</Label>
              <Select
                value={formData.season}
                onValueChange={(value: any) => setFormData((prev) => ({ ...prev, season: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEASONS.map((season) => (
                    <SelectItem key={season.value} value={season.value}>
                      {season.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="year">السنة</Label>
              <Input
                id="year"
                type="number"
                value={formData.year}
                onChange={(e) => setFormData((prev) => ({ ...prev, year: parseInt(e.target.value) }))}
                min={2020}
                max={2030}
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="isActive">تفعيل المجموعة</Label>
            </div>
            <Switch
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isActive: checked }))}
            />
          </div>

          <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-500" />
              <Label htmlFor="isFeatured">مجموعة مميزة</Label>
            </div>
            <Switch
              id="isFeatured"
              checked={formData.isFeatured}
              onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isFeatured: checked }))}
            />
          </div>

          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button type="button" variant="outline">
                إلغاء
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="h-4 w-4 animate-spin ml-2" />}
              {editingCollection ? 'تحديث' : 'إضافة'}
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
  collectionName: string
  collectionId: string
  onConfirm: (productIds: string[]) => void
  isLoading: boolean
}

export function BulkProductsDialog({
  isOpen,
  onOpenChange,
  collectionName,
  collectionId,
  onConfirm,
  isLoading,
}: BulkProductsDialogProps) {
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([])
  const [productSearch, setProductSearch] = useState('')

  const { data: productsData, isSuccess } = useQuery({
    queryKey: ['all-products-for-collection', productSearch],
    queryFn: () => productsApi.getAll({ limit: 100, ...(productSearch ? { search: productSearch } : {}) }),
    enabled: isOpen,
  })

  const allProducts = productsData?.data?.products || []

  // Only set initial selection when dialog opens and data loads for the first time
  const [hasInitialized, setHasInitialized] = useState(false)

  useEffect(() => {
    if (isOpen && isSuccess && !hasInitialized) {
      const existingProductIds = allProducts
        .filter((p: any) => p.collection?._id === collectionId)
        .map((p: any) => p._id)
      setSelectedProductIds(existingProductIds)
      setHasInitialized(true)
    }
  }, [isOpen, isSuccess, hasInitialized, collectionId])

  // Reset when dialog closes
  useEffect(() => {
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
            إضافة منتجات إلى: {collectionName}
          </DialogTitle>
          <DialogDescription>اختر المنتجات التي تريد إضافتها لهذه المجموعة</DialogDescription>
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
                      {product.collection && <span className="mr-2">• في: {product.collection.name}</span>}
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
            <Button type="button" variant="outline">
              إلغاء
            </Button>
          </DialogClose>
          <Button onClick={() => onConfirm(selectedProductIds)} disabled={selectedProductIds.length === 0 || isLoading}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin ml-2" /> : <PackagePlus className="h-4 w-4 ml-2" />}
            إضافة {selectedProductIds.length} منتج
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ============ Collections Client Component ============
interface CollectionsClientProps {
  initialCollections: Collection[]
}

export function CollectionsClient({ initialCollections }: CollectionsClientProps) {
  const queryClient = useQueryClient()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null)
  const [isProductsDialogOpen, setIsProductsDialogOpen] = useState(false)
  const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null)

  // Use query for client-side updates
  const { data } = useQuery({
    queryKey: ['collections'],
    queryFn: () => collectionsApi.getAll(),
    initialData: { data: { collections: initialCollections } },
  })

  const collections: Collection[] = data?.data?.collections || initialCollections

  // Stats
  const totalCollections = collections.length
  const featuredCollections = collections.filter((c) => c.isFeatured).length
  const activeCollections = collections.filter((c) => c.isActive).length
  const totalProducts = collections.reduce((sum, c) => sum + (c.productCount || 0), 0)

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: Partial<Collection>) => collectionsApi.create(data),
    onSuccess: async () => {
      await revalidateCollections()
      queryClient.invalidateQueries({ queryKey: ['collections'] })
      setIsDialogOpen(false)
      setEditingCollection(null)
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Collection> }) => collectionsApi.update(id, data),
    onSuccess: async () => {
      await revalidateCollections()
      queryClient.invalidateQueries({ queryKey: ['collections'] })
      setIsDialogOpen(false)
      setEditingCollection(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => collectionsApi.delete(id),
    onSuccess: async () => {
      await revalidateCollections()
      queryClient.invalidateQueries({ queryKey: ['collections'] })
    },
  })

  const toggleActiveMutation = useMutation({
    mutationFn: (id: string) => collectionsApi.toggleActive(id),
    onSuccess: async () => {
      await revalidateCollections()
      queryClient.invalidateQueries({ queryKey: ['collections'] })
    },
  })

  const toggleFeaturedMutation = useMutation({
    mutationFn: (id: string) => collectionsApi.toggleFeatured(id),
    onSuccess: async () => {
      await revalidateCollections()
      queryClient.invalidateQueries({ queryKey: ['collections'] })
    },
  })

  const bulkAddProductsMutation = useMutation({
    mutationFn: ({ productIds, collectionId }: { productIds: string[]; collectionId: string }) =>
      productsApi.bulkUpdateCollection(productIds, collectionId),
    onSuccess: async () => {
      await revalidateCollections()
      queryClient.invalidateQueries({ queryKey: ['collections'] })
      setIsProductsDialogOpen(false)
      setSelectedCollection(null)
    },
  })

  const handleSubmit = (formData: CollectionFormData) => {
    if (editingCollection) {
      updateMutation.mutate({ id: editingCollection._id, data: formData })
    } else {
      createMutation.mutate(formData)
    }
  }

  const handleEdit = (collection: Collection) => {
    setEditingCollection(collection)
    setIsDialogOpen(true)
  }

  const columns: Column<Collection>[] = [
    {
      key: 'name',
      header: 'المجموعة',
      render: (col) => (
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-primary/10 rounded-lg flex items-center justify-center">
            <Layers className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-medium">{col.name}</p>
            {col.description && <p className="text-xs text-muted-foreground line-clamp-1">{col.description}</p>}
          </div>
        </div>
      ),
    },
    {
      key: 'season',
      header: 'الموسم',
      render: (col) => (
        <div className="flex items-center gap-2">
          <SeasonBadge season={col.season} />
          <span className="text-muted-foreground flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {col.year}
          </span>
        </div>
      ),
    },
    {
      key: 'products',
      header: 'المنتجات',
      render: (col) => (
        <span className="flex items-center gap-1">
          <Package className="h-4 w-4 text-muted-foreground" />
          {col.productCount || 0}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'الحالة',
      render: (col) => (
        <div className="flex items-center gap-2">
          <ActiveBadge isActive={col.isActive} />
          {col.isFeatured && <FeaturedBadge />}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'الإجراءات',
      className: 'text-left',
      render: (col) => (
        <div className="flex items-center gap-1">
          <ActionButton
            icon={<PackagePlus className="h-4 w-4 text-primary" />}
            onClick={() => {
              setSelectedCollection(col)
              setIsProductsDialogOpen(true)
            }}
            title="إضافة منتجات"
          />
          <ActionButton
            icon={col.isActive ? <Eye className="h-4 w-4" /> : <Eye className="h-4 w-4 text-muted-foreground" />}
            onClick={() => toggleActiveMutation.mutate(col._id)}
            title={col.isActive ? 'إلغاء التفعيل' : 'تفعيل'}
          />
          <ActionButton
            icon={<Star className={`h-4 w-4 ${col.isFeatured ? 'fill-yellow-500 text-yellow-500' : ''}`} />}
            onClick={() => toggleFeaturedMutation.mutate(col._id)}
            title={col.isFeatured ? 'إلغاء التمييز' : 'تمييز'}
          />
          <ActionButton icon={<Pencil className="h-4 w-4" />} onClick={() => handleEdit(col)} title="تعديل" />
          <DeleteConfirm
            itemName={col.name}
            onConfirm={() => deleteMutation.mutateAsync(col._id)}
            loading={deleteMutation.isPending}
          />
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <CollectionsHeader
        total={totalCollections}
        featured={featuredCollections}
        active={activeCollections}
        products={totalProducts}
        onAddClick={() => {
          setEditingCollection(null)
          setIsDialogOpen(true)
        }}
      />

      <DataCard title="قائمة المجموعات" description="جميع المجموعات الموسمية والخاصة">
        <DataTable
          columns={columns}
          data={collections}
          keyField="_id"
          emptyIcon={<Layers className="h-12 w-12 text-muted-foreground" />}
          emptyTitle="لا توجد مجموعات"
          emptyDescription="ابدأ بإضافة مجموعتك الأولى"
          emptyAction={
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4 ml-2" />
              إضافة مجموعة
            </Button>
          }
        />
      </DataCard>

      <CollectionFormDialog
        isOpen={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open)
          if (!open) setEditingCollection(null)
        }}
        editingCollection={editingCollection}
        onSubmit={handleSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />

      {selectedCollection && (
        <BulkProductsDialog
          isOpen={isProductsDialogOpen}
          onOpenChange={(open) => {
            setIsProductsDialogOpen(open)
            if (!open) setSelectedCollection(null)
          }}
          collectionName={selectedCollection.name}
          collectionId={selectedCollection._id}
          onConfirm={(productIds) => bulkAddProductsMutation.mutate({ productIds, collectionId: selectedCollection._id })}
          isLoading={bulkAddProductsMutation.isPending}
        />
      )}
    </div>
  )
}

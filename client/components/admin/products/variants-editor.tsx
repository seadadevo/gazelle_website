'use client'

import { useCallback, useState, memo } from 'react'
import {
  useProductFormStore,
  selectVariants,
  selectUniqueColors,
  selectUniqueSizes,
} from '@/store/product-form-store'

import { ProductVariant } from '@/store/product-form-store'

// UI Components
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

// Icons
import { Plus, Trash2, Palette, Ruler, Package, Sparkles } from 'lucide-react'

// ============ Constants ============
const AVAILABLE_SIZES = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'One Size']

const PRESET_COLORS = [
  { name: 'أسود', code: '#000000' },
  { name: 'أبيض', code: '#FFFFFF' },
  { name: 'أحمر', code: '#EF4444' },
  { name: 'أزرق', code: '#3B82F6' },
  { name: 'أخضر', code: '#22C55E' },
  { name: 'رمادي', code: '#6B7280' },
  { name: 'بيج', code: '#D2B48C' },
  { name: 'كحلي', code: '#1E3A5F' },
]

// ============ Variant Row Component ============
const VariantRow = memo(function VariantRow({
  variant,
  onUpdate,
  onRemove,
}: {
  variant: {
    id: string
    size: string
    color: string
    colorCode: string
    sku: string
    stock: number
    price: number | null
    isActive: boolean
  }
  onUpdate: <K extends keyof ProductVariant>(field: K, value: ProductVariant[K]) => void
  onRemove: () => void
}) {
  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-2">
          <span
            className="w-5 h-5 rounded-full border shadow-sm"
            style={{ backgroundColor: variant.colorCode }}
          />
          <span className="text-sm">{variant.color}</span>
        </div>
      </TableCell>
      <TableCell>
        <Badge variant="outline">{variant.size}</Badge>
      </TableCell>
      <TableCell>
        <code className="text-xs bg-muted px-2 py-1 rounded font-mono">
          {variant.sku}
        </code>
      </TableCell>
      <TableCell>
        <Input
          type="number"
          value={variant.stock}
          onChange={(e) => onUpdate('stock', parseInt(e.target.value) || 0)}
          className="w-20 h-8"
          min={0}
        />
      </TableCell>
      <TableCell>
        <Input
          type="number"
          value={variant.price || ''}
          onChange={(e) => onUpdate('price', e.target.value ? parseFloat(e.target.value) : null)}
          placeholder="أساسي"
          className="w-24 h-8"
          min={0}
        />
      </TableCell>
      <TableCell>
        <Button
          variant="ghost"
          size="sm"
          onClick={onRemove}
          className="text-destructive hover:text-destructive"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </TableCell>
    </TableRow>
  )
})

// ============ Main Component ============
export function VariantsEditor() {
  const {
    addVariant,
    removeVariant,
    updateVariantField,
    bulkAddVariants,
    getTotalStock,
  } = useProductFormStore()

  // Use selectors for optimized re-renders
  const variants = useProductFormStore(selectVariants)
  const uniqueColors = useProductFormStore(selectUniqueColors)
  const uniqueSizes = useProductFormStore(selectUniqueSizes)

  // Local state for new variant form
  const [newSize, setNewSize] = useState('')
  const [newColor, setNewColor] = useState('')
  const [newColorCode, setNewColorCode] = useState('#000000')

  // Quick add multiple variants
  const [selectedSizes, setSelectedSizes] = useState<string[]>([])
  const [selectedColors, setSelectedColors] = useState<{ name: string; code: string }[]>([])

  // Add single variant
  const handleAddVariant = useCallback(() => {
    if (!newSize || !newColor) return

    addVariant({
      size: newSize,
      color: newColor,
      colorCode: newColorCode,
    })

    // Reset form
    setNewSize('')
    setNewColor('')
  }, [addVariant, newSize, newColor, newColorCode])

  // Bulk add variants
  const handleBulkAdd = useCallback(() => {
    if (selectedSizes.length === 0 || selectedColors.length === 0) return
    bulkAddVariants(selectedSizes, selectedColors)
    setSelectedSizes([])
    setSelectedColors([])
  }, [bulkAddVariants, selectedSizes, selectedColors])

  // Toggle size selection
  const toggleSize = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    )
  }

  // Toggle color selection
  const toggleColor = (color: { name: string; code: string }) => {
    setSelectedColors((prev) =>
      prev.find((c) => c.name === color.name)
        ? prev.filter((c) => c.name !== color.name)
        : [...prev, color]
    )
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-primary" />
              <div>
                <p className="text-2xl font-bold">{getTotalStock()}</p>
                <p className="text-sm text-muted-foreground">إجمالي المخزون</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-primary" />
              <div>
                <p className="text-2xl font-bold">{uniqueColors.length}</p>
                <p className="text-sm text-muted-foreground">ألوان متاحة</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Ruler className="w-5 h-5 text-primary" />
              <div>
                <p className="text-2xl font-bold">{uniqueSizes.length}</p>
                <p className="text-sm text-muted-foreground">مقاسات متاحة</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bulk Add Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            إضافة سريعة
          </CardTitle>
          <CardDescription>
            اختر المقاسات والألوان لإنشاء جميع التوليفات تلقائياً
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Size Selection */}
          <div className="space-y-2">
            <Label>المقاسات</Label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_SIZES.map((size) => (
                <Badge
                  key={size}
                  variant={selectedSizes.includes(size) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => toggleSize(size)}
                >
                  {size}
                </Badge>
              ))}
            </div>
          </div>

          {/* Color Selection */}
          <div className="space-y-2">
            <Label>الألوان</Label>
            <div className="flex flex-wrap gap-2">
              {PRESET_COLORS.map((color) => (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => toggleColor(color)}
                  className={`
                    flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all
                    ${selectedColors.find((c) => c.name === color.name)
                      ? 'border-primary bg-primary/10'
                      : 'border-muted hover:border-primary/50'
                    }
                  `}
                >
                  <span
                    className="w-4 h-4 rounded-full border shadow-sm"
                    style={{ backgroundColor: color.code }}
                  />
                  <span className="text-sm">{color.name}</span>
                </button>
              ))}
            </div>
          </div>

          <Button
            type="button"
            onClick={handleBulkAdd}
            disabled={selectedSizes.length === 0 || selectedColors.length === 0}
          >
            <Plus className="w-4 h-4 ml-2" />
            إنشاء {selectedSizes.length * selectedColors.length} متغير
          </Button>
        </CardContent>
      </Card>

      {/* Manual Add Section */}
      <Card>
        <CardHeader>
          <CardTitle>إضافة متغير يدوياً</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-end">
            <div className="space-y-2">
              <Label>المقاس</Label>
              <Select value={newSize} onValueChange={setNewSize}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="اختر" />
                </SelectTrigger>
                <SelectContent>
                  {AVAILABLE_SIZES.map((size) => (
                    <SelectItem key={size} value={size}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>اللون</Label>
              <Input
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                placeholder="اسم اللون"
                className="w-32"
              />
            </div>

            <div className="space-y-2">
              <Label>كود اللون</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={newColorCode}
                  onChange={(e) => setNewColorCode(e.target.value)}
                  className="w-10 h-10 rounded cursor-pointer"
                />
                <Input
                  value={newColorCode}
                  onChange={(e) => setNewColorCode(e.target.value)}
                  className="w-24 font-mono"
                />
              </div>
            </div>

            <Button type="button" onClick={handleAddVariant} disabled={!newSize || !newColor}>
              <Plus className="w-4 h-4 ml-2" />
              إضافة
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Variants Table */}
      {variants.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>المتغيرات ({variants.length})</CardTitle>
            <CardDescription>
              جميع توليفات المقاس واللون المتاحة للمنتج
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>اللون</TableHead>
                  <TableHead>المقاس</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>المخزون</TableHead>
                  <TableHead>السعر (اختياري)</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {variants.map((variant) => (
                  <VariantRow
                    key={variant.id}
                    variant={variant}
                    onUpdate={(field, value) =>
                      updateVariantField(variant.id, field as any, value)
                    }
                    onRemove={() => removeVariant(variant.id)}
                  />
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

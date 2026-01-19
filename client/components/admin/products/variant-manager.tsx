'use client'

import { memo, useCallback, useMemo, useState } from 'react'
import {
  useProductFormStore,
  selectVariants,
  selectSelectedSizes,
  selectSelectedColors,
  selectDefaultStock,
  selectMatrixCombinationCount,
  PRESET_COLORS,
  PRESET_SIZES,
  ProductVariant,
  PresetColor,
} from '@/store/product-form-store'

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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Separator } from '@/components/ui/separator'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'

// Icons
import {
  Trash2,
  Palette,
  Ruler,
  Package,
  Sparkles,
  Zap,
  Grid3X3,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  Plus,
  X,
} from 'lucide-react'

// ============ Color Swatch Component ============
const ColorSwatch = memo(function ColorSwatch({
  color,
  isSelected,
  onClick,
}: {
  color: PresetColor
  isSelected: boolean
  onClick: () => void
}) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={onClick}
            className={`
              relative w-10 h-10 rounded-full border-2 transition-all duration-200
              hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
              ${isSelected
                ? 'border-primary ring-2 ring-primary ring-offset-2 scale-110'
                : 'border-transparent hover:border-muted-foreground/30'
              }
            `}
            style={{ backgroundColor: color.code }}
            aria-label={`اختر ${color.name}`}
          >
            {isSelected && (
              <CheckCircle2
                className={`absolute -top-1 -right-1 w-4 h-4 ${
                  color.code === '#FFFFFF' ? 'text-primary' : 'text-white'
                } bg-primary rounded-full`}
              />
            )}
            {/* White border for light colors */}
            {color.code === '#FFFFFF' && (
              <span className="absolute inset-0 rounded-full border border-gray-300" />
            )}
          </button>
        </TooltipTrigger>
        <TooltipContent>
          <p>{color.name} {color.nameEn && `(${color.nameEn})`}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
})

// ============ Size Badge Component ============
const SizeBadge = memo(function SizeBadge({
  size,
  isSelected,
  onClick,
}: {
  size: string
  isSelected: boolean
  onClick: () => void
}) {
  return (
    <Badge
      variant={isSelected ? 'default' : 'outline'}
      className={`
        cursor-pointer px-4 py-2 text-sm font-medium transition-all duration-200
        hover:scale-105
        ${isSelected
          ? 'bg-primary hover:bg-primary/90'
          : 'hover:bg-muted'
        }
      `}
      onClick={onClick}
    >
      {size}
    </Badge>
  )
})

// ============ Small Color Circle for display ============
const SmallColorCircle = memo(function SmallColorCircle({
  colorCode,
  colorName,
  size = 'md',
}: {
  colorCode: string
  colorName: string
  size?: 'sm' | 'md'
}) {
  const sizeClass = size === 'sm' ? 'w-5 h-5' : 'w-6 h-6'
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            className={`${sizeClass} rounded-full border shadow-sm flex-shrink-0 inline-block`}
            style={{ backgroundColor: colorCode }}
          />
        </TooltipTrigger>
        <TooltipContent>
          <p>{colorName}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
})

// ============ Color Variant Item (inside size card) ============
const ColorVariantItem = memo(function ColorVariantItem({
  variant,
  onUpdate,
  onRemove,
}: {
  variant: ProductVariant
  onUpdate: <K extends keyof ProductVariant>(field: K, value: ProductVariant[K]) => void
  onRemove: () => void
}) {
  const [isEditing, setIsEditing] = useState(false)

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-background border hover:border-primary/30 transition-colors group">
      {/* Color indicator */}
      <SmallColorCircle colorCode={variant.colorCode} colorName={variant.color} />
      
      {/* Color name */}
      <span className="font-medium text-sm min-w-[60px]">{variant.color}</span>
      
      {/* Stock */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">الكمية:</span>
        {isEditing ? (
          <Input
            type="number"
            value={variant.stock}
            onChange={(e) => onUpdate('stock', parseInt(e.target.value) || 0)}
            className="w-20 h-8 text-center text-sm"
            min={0}
            autoFocus
            onBlur={() => setIsEditing(false)}
            onKeyDown={(e) => e.key === 'Enter' && setIsEditing(false)}
          />
        ) : (
          <Badge
            variant="secondary"
            className="cursor-pointer hover:bg-primary/20 min-w-[40px] justify-center"
            onClick={() => setIsEditing(true)}
          >
            {variant.stock}
          </Badge>
        )}
      </div>
      
      {/* Price (optional) */}
      <div className="flex items-center gap-2 mr-auto">
        <span className="text-xs text-muted-foreground">السعر:</span>
        <Input
          type="number"
          value={variant.price || ''}
          onChange={(e) => onUpdate('price', e.target.value ? parseFloat(e.target.value) : null)}
          placeholder="أساسي"
          className="w-24 h-8 text-sm"
          min={0}
          step={0.01}
        />
      </div>
      
      {/* Delete */}
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onRemove}
        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  )
})

// ============ Size Card Component (shows all colors for a size) ============
const SizeCard = memo(function SizeCard({
  size,
  variants,
  onUpdateVariant,
  onRemoveVariant,
  onAddColorToSize,
  availableColorsToAdd,
}: {
  size: string
  variants: ProductVariant[]
  onUpdateVariant: <K extends keyof ProductVariant>(variantId: string, field: K, value: ProductVariant[K]) => void
  onRemoveVariant: (variantId: string) => void
  onAddColorToSize: (size: string, color: PresetColor) => void
  availableColorsToAdd: PresetColor[]
}) {
  const [isOpen, setIsOpen] = useState(true)
  const [showAddColor, setShowAddColor] = useState(false)

  const totalStock = variants.reduce((sum, v) => sum + v.stock, 0)
  const colorCount = variants.length

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="overflow-hidden">
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-muted/30 transition-colors py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge variant="default" className="text-lg px-4 py-1 font-bold">
                  {size}
                </Badge>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    {colorCount} لون
                  </span>
                  <span className="text-muted-foreground">•</span>
                  <span className="text-sm font-medium">
                    {totalStock} قطعة
                  </span>
                </div>
                {/* Color dots preview */}
                <div className="flex items-center gap-1 mr-2">
                  {variants.slice(0, 5).map((v) => (
                    <SmallColorCircle
                      key={v.id}
                      colorCode={v.colorCode}
                      colorName={v.color}
                      size="sm"
                    />
                  ))}
                  {variants.length > 5 && (
                    <span className="text-xs text-muted-foreground">+{variants.length - 5}</span>
                  )}
                </div>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-muted-foreground transition-transform ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </div>
          </CardHeader>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="pt-0 space-y-3">
            {/* Color variants list */}
            {variants.map((variant) => (
              <ColorVariantItem
                key={variant.id}
                variant={variant}
                onUpdate={(field, value) => onUpdateVariant(variant.id, field, value)}
                onRemove={() => onRemoveVariant(variant.id)}
              />
            ))}
            
            {/* Add new color button */}
            {availableColorsToAdd.length > 0 && (
              <div className="pt-2">
                {showAddColor ? (
                  <div className="space-y-3 p-3 rounded-lg bg-muted/30 border border-dashed">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">اختر لون لإضافته:</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => setShowAddColor(false)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {availableColorsToAdd.map((color) => (
                        <TooltipProvider key={color.name}>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                type="button"
                                onClick={() => {
                                  onAddColorToSize(size, color)
                                  setShowAddColor(false)
                                }}
                                className="w-8 h-8 rounded-full border-2 border-transparent hover:border-primary hover:scale-110 transition-all"
                                style={{ backgroundColor: color.code }}
                              >
                                {color.code === '#FFFFFF' && (
                                  <span className="block w-full h-full rounded-full border border-gray-300" />
                                )}
                              </button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{color.name}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      ))}
                    </div>
                  </div>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full border-dashed"
                    onClick={() => setShowAddColor(true)}
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة لون جديد
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  )
})

// ============ Stats Card Component ============
const StatsCard = memo(function StatsCard({
  icon: Icon,
  value,
  label,
  color = 'primary',
}: {
  icon: React.ElementType
  value: number | string
  label: string
  color?: 'primary' | 'success' | 'warning'
}) {
  const colorClasses = {
    primary: 'text-primary bg-primary/10',
    success: 'text-green-600 bg-green-100 dark:bg-green-900/30',
    warning: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30',
  }

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
      <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  )
})

// ============ Main Component ============
export function VariantManager() {
  const [showAddSize, setShowAddSize] = useState(false)

  // Store actions
  const {
    toggleSizeSelection,
    toggleColorSelection,
    setDefaultStock,
    generateVariantsFromMatrix,
    clearMatrixSelection,
    selectAllSizes,
    selectCommonSizes,
    removeVariant,
    updateVariantField,
    clearVariants,
    getTotalStock,
    addVariant,
  } = useProductFormStore()

  // Selectors
  const variants = useProductFormStore(selectVariants)
  const selectedSizes = useProductFormStore(selectSelectedSizes)
  const selectedColors = useProductFormStore(selectSelectedColors)
  const defaultStock = useProductFormStore(selectDefaultStock)
  const combinationCount = useProductFormStore(selectMatrixCombinationCount)

  // Compute unique colors from variants (memoized to avoid infinite loop)
  const uniqueColors = useMemo(() => {
    const colors = new Map<string, string>()
    variants.forEach((v) => {
      if (v.color && !colors.has(v.color)) {
        colors.set(v.color, v.colorCode)
      }
    })
    return Array.from(colors.entries()).map(([name, code]) => ({ name, code }))
  }, [variants])

  // Compute unique sizes from variants (memoized)
  const uniqueSizes = useMemo(() => {
    const sizes = new Set<string>()
    variants.forEach((v) => {
      if (v.size) sizes.add(v.size)
    })
    return Array.from(sizes)
  }, [variants])

  // Group variants by size
  const variantsBySize = useMemo(() => {
    const grouped: Record<string, ProductVariant[]> = {}
    variants.forEach((variant) => {
      if (!grouped[variant.size]) {
        grouped[variant.size] = []
      }
      grouped[variant.size].push(variant)
    })
    // Sort sizes according to PRESET_SIZES order
    const presetSizesArray = PRESET_SIZES as readonly string[]
    const sortedEntries = Object.entries(grouped).sort((a, b) => {
      const indexA = presetSizesArray.indexOf(a[0])
      const indexB = presetSizesArray.indexOf(b[0])
      if (indexA === -1 && indexB === -1) return a[0].localeCompare(b[0])
      if (indexA === -1) return 1
      if (indexB === -1) return -1
      return indexA - indexB
    })
    return sortedEntries
  }, [variants])

  // Get available colors to add for a specific size
  const getAvailableColorsForSize = useCallback(
    (size: string) => {
      const existingColors = variants
        .filter((v) => v.size === size)
        .map((v) => v.color)
      return PRESET_COLORS.filter((c) => !existingColors.includes(c.name))
    },
    [variants]
  )

  // Get available sizes to add (sizes not yet in variants)
  const availableSizesToAdd = useMemo(() => {
    const existingSizes = new Set(variants.map((v) => v.size))
    return PRESET_SIZES.filter((s) => !existingSizes.has(s))
  }, [variants])

  // Handlers
  const handleGenerateVariants = useCallback(() => {
    generateVariantsFromMatrix()
  }, [generateVariantsFromMatrix])

  const handleUpdateVariant = useCallback(
    <K extends keyof ProductVariant>(
      variantId: string,
      field: K,
      value: ProductVariant[K]
    ) => {
      updateVariantField(variantId, field, value)
    },
    [updateVariantField]
  )

  const handleRemoveVariant = useCallback(
    (variantId: string) => {
      removeVariant(variantId)
    },
    [removeVariant]
  )

  // Add new color to a specific size
  const handleAddColorToSize = useCallback(
    (size: string, color: PresetColor) => {
      addVariant({
        id: crypto.randomUUID(),
        size,
        color: color.name,
        colorCode: color.code,
        stock: defaultStock,
        sku: '',
        price: null,
      })
    },
    [addVariant, defaultStock]
  )

  // Add new size with first available color
  const handleAddNewSize = useCallback(
    (size: string) => {
      const firstColor = PRESET_COLORS[0]
      addVariant({
        id: crypto.randomUUID(),
        size,
        color: firstColor.name,
        colorCode: firstColor.code,
        stock: defaultStock,
        sku: '',
        price: null,
      })
      setShowAddSize(false)
    },
    [addVariant, defaultStock]
  )

  const isColorSelected = (color: PresetColor) =>
    selectedColors.some((c) => c.name === color.name)

  const isSizeSelected = (size: string) => selectedSizes.includes(size)

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatsCard
          icon={Package}
          value={getTotalStock()}
          label="إجمالي المخزون"
          color="primary"
        />
        <StatsCard
          icon={Grid3X3}
          value={variants.length}
          label="عدد المتغيرات"
        />
        <StatsCard
          icon={Palette}
          value={uniqueColors.length}
          label="ألوان متاحة"
        />
        <StatsCard
          icon={Ruler}
          value={uniqueSizes.length}
          label="مقاسات متاحة"
        />
      </div>

      {/* Matrix Generator */}
      <Card className="border-primary/20 shadow-lg">
        <CardHeader className="bg-gradient-to-l from-primary/5 to-transparent">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">مولّد المتغيرات الذكي</CardTitle>
                <CardDescription>
                  اختر الألوان والمقاسات لإنشاء جميع التوليفات تلقائياً
                </CardDescription>
              </div>
            </div>
            {combinationCount > 0 && (
              <Badge variant="secondary" className="text-lg px-4 py-1">
                {combinationCount} توليفة
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          {/* Color Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold flex items-center gap-2">
                <Palette className="w-4 h-4 text-primary" />
                اختر الألوان
              </Label>
              <span className="text-sm text-muted-foreground">
                {selectedColors.length} لون محدد
              </span>
            </div>
            <div className="flex flex-wrap gap-3 p-4 bg-muted/30 rounded-xl">
              {PRESET_COLORS.map((color) => (
                <ColorSwatch
                  key={color.name}
                  color={color}
                  isSelected={isColorSelected(color)}
                  onClick={() => toggleColorSelection(color)}
                />
              ))}
            </div>
          </div>

          <Separator />

          {/* Size Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold flex items-center gap-2">
                <Ruler className="w-4 h-4 text-primary" />
                اختر المقاسات
              </Label>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={selectCommonSizes}
                  className="text-xs"
                >
                  الشائعة
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={selectAllSizes}
                  className="text-xs"
                >
                  الكل
                </Button>
                <span className="text-sm text-muted-foreground mr-2">
                  {selectedSizes.length} مقاس محدد
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 p-4 bg-muted/30 rounded-xl">
              {PRESET_SIZES.map((size) => (
                <SizeBadge
                  key={size}
                  size={size}
                  isSelected={isSizeSelected(size)}
                  onClick={() => toggleSizeSelection(size)}
                />
              ))}
            </div>
          </div>

          <Separator />

          {/* Default Stock & Generate Button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
            <div className="space-y-2 w-full sm:w-auto">
              <Label htmlFor="defaultStock" className="text-sm font-medium">
                المخزون الافتراضي لكل متغير
              </Label>
              <Input
                id="defaultStock"
                type="number"
                value={defaultStock}
                onChange={(e) => setDefaultStock(parseInt(e.target.value) || 0)}
                className="w-full sm:w-32"
                min={0}
              />
            </div>

            <div className="flex gap-2 w-full sm:w-auto">
              <Button
                type="button"
                variant="outline"
                onClick={clearMatrixSelection}
                disabled={selectedSizes.length === 0 && selectedColors.length === 0}
                className="flex-1 sm:flex-initial"
              >
                مسح الاختيار
              </Button>
              <Button
                type="button"
                onClick={handleGenerateVariants}
                disabled={selectedSizes.length === 0 || selectedColors.length === 0}
                className="flex-1 sm:flex-initial gap-2 bg-gradient-to-l from-primary to-primary/80"
              >
                <Sparkles className="w-4 h-4" />
                إنشاء {combinationCount} متغير
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Variants Table */}
      {variants.length > 0 ? (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-primary" />
                  المتغيرات حسب المقاس ({uniqueSizes.length} مقاس - {variants.length} متغير)
                </CardTitle>
                <CardDescription>
                  كل مقاس يعرض الألوان والكميات الخاصة به - يمكنك التعديل والإضافة بسهولة
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearVariants}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="w-4 h-4 ml-2" />
                مسح الكل
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Size Cards */}
            {variantsBySize.map(([size, sizeVariants]) => (
              <SizeCard
                key={size}
                size={size}
                variants={sizeVariants}
                onUpdateVariant={handleUpdateVariant}
                onRemoveVariant={handleRemoveVariant}
                onAddColorToSize={handleAddColorToSize}
                availableColorsToAdd={getAvailableColorsForSize(size)}
              />
            ))}

            {/* Add New Size */}
            {availableSizesToAdd.length > 0 && (
              <div className="pt-2">
                {showAddSize ? (
                  <Card className="border-dashed border-primary/30">
                    <CardContent className="py-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium">اختر مقاس جديد لإضافته:</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => setShowAddSize(false)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {availableSizesToAdd.map((size) => (
                          <Badge
                            key={size}
                            variant="outline"
                            className="cursor-pointer px-4 py-2 text-sm hover:bg-primary hover:text-primary-foreground transition-colors"
                            onClick={() => handleAddNewSize(size)}
                          >
                            <Plus className="w-3 h-3 ml-1" />
                            {size}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full border-dashed"
                    onClick={() => setShowAddSize(true)}
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة مقاس جديد
                  </Button>
                )}
              </div>
            )}

            {/* Summary */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <div className="text-sm text-muted-foreground">
                إجمالي المخزون: <span className="font-bold text-foreground">{getTotalStock()}</span> قطعة
              </div>
              <div className="text-sm text-muted-foreground">
                اضغط على الكمية لتعديلها مباشرة
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="p-4 bg-muted/50 rounded-full mb-4">
              <AlertCircle className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">لا توجد متغيرات</h3>
            <p className="text-muted-foreground text-center max-w-md">
              استخدم مولّد المتغيرات أعلاه لإنشاء توليفات الألوان والمقاسات تلقائياً
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

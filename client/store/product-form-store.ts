import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { devtools, subscribeWithSelector } from 'zustand/middleware'

// ============ Types ============
export interface ProductVariant {
  id: string // Temporary frontend ID (for new variants)
  _id?: string // MongoDB ID (for existing variants)
  size: string
  color: string
  colorCode: string
  sku: string
  stock: number
  price: number | null // Optional price override
  isActive: boolean
}

export interface ProductImage {
  url: string
  alt: string
  isPrimary: boolean
  color: string | null
}

export interface ProductFormData {
  _id?: string // Product ID when editing
  title: string
  description: string
  shortDescription: string
  price: number
  discountPrice: number | null
  category: string
  collection: string | null
  images: ProductImage[]
  variants: ProductVariant[]
  material: string
  careInstructions: string
  tags: string[]
  isActive: boolean
  isFeatured: boolean
  isNewArrival: boolean
  lowStockThreshold: number
}

// Backend variant structure (without frontend temp ID)
export interface BackendVariant {
  _id?: string
  size: string
  color: string
  colorCode: string
  sku: string
  stock: number
  price: number | null
  isActive: boolean
}

// ============ Preset Colors & Sizes ============
export interface PresetColor {
  name: string
  code: string
  nameEn?: string
}

export const PRESET_COLORS: PresetColor[] = [
  { name: 'أسود', code: '#000000', nameEn: 'Black' },
  { name: 'أبيض', code: '#FFFFFF', nameEn: 'White' },
  { name: 'أحمر', code: '#EF4444', nameEn: 'Red' },
  { name: 'أزرق', code: '#3B82F6', nameEn: 'Blue' },
  { name: 'أخضر', code: '#22C55E', nameEn: 'Green' },
  { name: 'رمادي', code: '#6B7280', nameEn: 'Gray' },
  { name: 'بيج', code: '#D2B48C', nameEn: 'Beige' },
  { name: 'كحلي', code: '#1E3A5F', nameEn: 'Navy' },
  { name: 'بني', code: '#8B4513', nameEn: 'Brown' },
  { name: 'وردي', code: '#EC4899', nameEn: 'Pink' },
  { name: 'برتقالي', code: '#F97316', nameEn: 'Orange' },
  { name: 'بنفسجي', code: '#8B5CF6', nameEn: 'Purple' },
]

export const PRESET_SIZES = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'One Size'] as const

// ============ Matrix Generator State ============
interface MatrixGeneratorState {
  selectedSizes: string[]
  selectedColors: PresetColor[]
  defaultStock: number
}

interface ProductFormState {
  // Form data
  formData: ProductFormData
  
  // Matrix Generator state
  matrixGenerator: MatrixGeneratorState
  
  // UI state
  isDirty: boolean
  isEditMode: boolean
  activeSection: string
  isSubmitting: boolean
  
  // Actions
  setFormData: (data: Partial<ProductFormData>) => void
  hydrateFromProduct: (product: Partial<ProductFormData> & { _id?: string; category?: { _id: string } | string; collection?: { _id: string } | string; images?: unknown[]; variants?: unknown[] }) => void
  resetForm: (initialData?: Partial<ProductFormData>) => void
  setEditMode: (isEdit: boolean) => void
  setSubmitting: (isSubmitting: boolean) => void
  
  // Variant actions
  addVariant: (variant?: Partial<ProductVariant>) => void
  removeVariant: (variantId: string) => void
  updateVariantField: <K extends keyof ProductVariant>(
    variantId: string,
    field: K,
    value: ProductVariant[K]
  ) => void
  bulkAddVariants: (sizes: string[], colors: { name: string; code: string }[]) => void
  clearVariants: () => void
  
  // Matrix Generator actions
  toggleSizeSelection: (size: string) => void
  toggleColorSelection: (color: PresetColor) => void
  setDefaultStock: (stock: number) => void
  generateVariantsFromMatrix: () => void
  clearMatrixSelection: () => void
  selectAllSizes: () => void
  selectCommonSizes: () => void
  
  // Image actions
  addImage: (image: ProductImage) => void
  removeImage: (index: number) => void
  setPrimaryImage: (index: number) => void
  
  // Tag actions
  addTag: (tag: string) => void
  removeTag: (tag: string) => void
  
  // Helpers
  generateSKU: (size: string, color: string) => string
  getTotalStock: () => number
  getVariantsBySizeOrColor: (filter: { size?: string; color?: string }) => ProductVariant[]
  setActiveSection: (section: string) => void
  getMatrixCombinationCount: () => number
  
  // Prepare data for backend
  getBackendPayload: () => {
    formData: Omit<ProductFormData, 'variants'> & { variants: BackendVariant[] }
    isEditMode: boolean
  }
}

// ============ Default Values ============
const defaultFormData: ProductFormData = {
  title: '',
  description: '',
  shortDescription: '',
  price: 0,
  discountPrice: null,
  category: '',
  collection: null,
  images: [],
  variants: [],
  material: '',
  careInstructions: '',
  tags: [],
  isActive: true,
  isFeatured: false,
  isNewArrival: false,
  lowStockThreshold: 10,
}

const defaultMatrixGenerator: MatrixGeneratorState = {
  selectedSizes: [],
  selectedColors: [],
  defaultStock: 10,
}

// ============ Utility Functions ============

/**
 * Generate a unique temporary ID for variants using crypto API or fallback
 */
const generateTempId = (): string => {
  // Use crypto.randomUUID if available (modern browsers)
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `temp_${crypto.randomUUID()}`
  }
  // Fallback for older environments
  return `temp_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`
}

/**
 * Check if a variant ID is a temporary frontend ID
 */
const isTempId = (id: string): boolean => {
  return id.startsWith('temp_')
}

/**
 * Slugify text for SKU generation
 */
const slugify = (text: string): string => {
  return text
    .toString()
    .toUpperCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .substring(0, 10)
}

// ============ Store ============
export const useProductFormStore = create<ProductFormState>()(
  devtools(
    subscribeWithSelector(
      immer((set, get) => ({
        // Initial state
        formData: { ...defaultFormData },
        matrixGenerator: { ...defaultMatrixGenerator },
        isDirty: false,
        isEditMode: false,
        activeSection: 'basic',
        isSubmitting: false,

        // ============ Form Data Actions ============
        setFormData: (data) => {
          set((state) => {
            Object.assign(state.formData, data)
            state.isDirty = true
          })
        },

        /**
         * Hydrate the store with existing product data for editing
         */
        hydrateFromProduct: (product) => {
          set((state) => {
            // Map backend product to form data
            state.formData = {
              _id: product._id,
              title: product.title || '',
              description: product.description || '',
              shortDescription: product.shortDescription || '',
              price: product.price || 0,
              discountPrice: product.discountPrice || null,
              category: typeof product.category === 'object' && product.category 
                ? (product.category as { _id: string })._id 
                : (product.category as string) || '',
              collection: typeof product.collection === 'object' && product.collection 
                ? (product.collection as { _id: string })._id 
                : (product.collection as string | null) || null,
            images: (product.images || []).map((img: unknown) => {
              const imageObj = img as { url?: string; alt?: string; isPrimary?: boolean; color?: string | null }
              return {
                url: typeof img === 'string' ? img : (imageObj.url || ''),
                alt: typeof img === 'string' ? (product.title || '') : (imageObj.alt || ''),
                isPrimary: typeof img === 'string' ? false : (imageObj.isPrimary || false),
                color: typeof img === 'string' ? null : (imageObj.color || null),
              }
            }),
              // Map backend variants to frontend format with temp IDs for keying
            variants: (product.variants || []).map((v: unknown) => {
              const variantObj = v as { _id?: string; size?: string; color?: string; colorCode?: string; sku?: string; stock?: number; price?: number | null; isActive?: boolean }
              return {
                id: variantObj._id || generateTempId(), // Use _id as id, or generate temp
                _id: variantObj._id, // Keep MongoDB ID for updates
                size: variantObj.size || '',
                color: variantObj.color || '',
                colorCode: variantObj.colorCode || '#000000',
                sku: variantObj.sku || '',
                stock: variantObj.stock || 0,
                price: variantObj.price ?? null,
                isActive: variantObj.isActive ?? true,
              }
            }),
              material: product.material || '',
              careInstructions: product.careInstructions || '',
              tags: product.tags || [],
              isActive: product.isActive ?? true,
              isFeatured: product.isFeatured ?? false,
              isNewArrival: product.isNewArrival ?? false,
              lowStockThreshold: product.lowStockThreshold || 10,
            }
            state.isEditMode = true
            state.isDirty = false
          })
        },

        resetForm: (initialData) => {
          set((state) => {
            state.formData = initialData 
              ? { ...defaultFormData, ...initialData }
              : { ...defaultFormData }
            state.isDirty = false
            state.isEditMode = false
            state.isSubmitting = false
          })
        },

        setEditMode: (isEdit) => {
          set((state) => {
            state.isEditMode = isEdit
          })
        },

        setSubmitting: (isSubmitting) => {
          set((state) => {
            state.isSubmitting = isSubmitting
          })
        },

    // ============ Variant Actions ============
    addVariant: (variant) => {
      set((state) => {
        const newVariant: ProductVariant = {
          id: generateTempId(),
          size: variant?.size || '',
          color: variant?.color || '',
          colorCode: variant?.colorCode || '#000000',
          sku: variant?.sku || '',
          stock: variant?.stock || 0,
          price: variant?.price ?? null,
          isActive: variant?.isActive ?? true,
        }

        // Auto-generate SKU if size and color are provided but SKU isn't
        if (newVariant.size && newVariant.color && !newVariant.sku) {
          newVariant.sku = get().generateSKU(newVariant.size, newVariant.color)
        }

        state.formData.variants.push(newVariant)
        state.isDirty = true
      })
    },

    removeVariant: (variantId) => {
      set((state) => {
        state.formData.variants = state.formData.variants.filter(
          (v) => v.id !== variantId
        )
        state.isDirty = true
      })
    },

    updateVariantField: (variantId, field, value) => {
      set((state) => {
        const variant = state.formData.variants.find((v) => v.id === variantId)
        if (variant) {
          variant[field] = value

          // Auto-regenerate SKU when size or color changes
          if ((field === 'size' || field === 'color') && variant.size && variant.color) {
            variant.sku = get().generateSKU(variant.size, variant.color)
          }

          state.isDirty = true
        }
      })
    },

    bulkAddVariants: (sizes, colors) => {
      set((state) => {
        // Generate all combinations of sizes and colors
        const existingCombos = new Set(
          state.formData.variants.map((v) => `${v.size}-${v.color}`)
        )

        for (const size of sizes) {
          for (const color of colors) {
            const combo = `${size}-${color.name}`
            if (!existingCombos.has(combo)) {
              const newVariant: ProductVariant = {
                id: generateTempId(),
                size,
                color: color.name,
                colorCode: color.code,
                sku: get().generateSKU(size, color.name),
                stock: state.matrixGenerator.defaultStock,
                price: null,
                isActive: true,
              }
              state.formData.variants.push(newVariant)
            }
          }
        }
        state.isDirty = true
      })
    },

    clearVariants: () => {
      set((state) => {
        state.formData.variants = []
        state.isDirty = true
      })
    },

    // ============ Matrix Generator Actions ============
    toggleSizeSelection: (size) => {
      set((state) => {
        const index = state.matrixGenerator.selectedSizes.indexOf(size)
        if (index === -1) {
          state.matrixGenerator.selectedSizes.push(size)
        } else {
          state.matrixGenerator.selectedSizes.splice(index, 1)
        }
      })
    },

    toggleColorSelection: (color) => {
      set((state) => {
        const index = state.matrixGenerator.selectedColors.findIndex(
          (c) => c.name === color.name
        )
        if (index === -1) {
          state.matrixGenerator.selectedColors.push(color)
        } else {
          state.matrixGenerator.selectedColors.splice(index, 1)
        }
      })
    },

    setDefaultStock: (stock) => {
      set((state) => {
        state.matrixGenerator.defaultStock = Math.max(0, stock)
      })
    },

    generateVariantsFromMatrix: () => {
      const { selectedSizes, selectedColors, defaultStock } = get().matrixGenerator
      
      if (selectedSizes.length === 0 || selectedColors.length === 0) return

      set((state) => {
        // Get existing combinations to avoid duplicates
        const existingCombos = new Set(
          state.formData.variants.map((v) => `${v.size.toUpperCase()}-${v.color.toLowerCase()}`)
        )

        // Cartesian product: sizes × colors
        for (const size of selectedSizes) {
          for (const color of selectedColors) {
            const combo = `${size.toUpperCase()}-${color.name.toLowerCase()}`
            
            if (!existingCombos.has(combo)) {
              const newVariant: ProductVariant = {
                id: generateTempId(),
                size: size.toUpperCase(),
                color: color.name,
                colorCode: color.code,
                sku: get().generateSKU(size, color.name),
                stock: defaultStock,
                price: null,
                isActive: true,
              }
              state.formData.variants.push(newVariant)
              existingCombos.add(combo) // Prevent duplicates in same batch
            }
          }
        }

        // Clear selection after generation
        state.matrixGenerator.selectedSizes = []
        state.matrixGenerator.selectedColors = []
        state.isDirty = true
      })
    },

    clearMatrixSelection: () => {
      set((state) => {
        state.matrixGenerator.selectedSizes = []
        state.matrixGenerator.selectedColors = []
      })
    },

    selectAllSizes: () => {
      set((state) => {
        state.matrixGenerator.selectedSizes = [...PRESET_SIZES]
      })
    },

    selectCommonSizes: () => {
      set((state) => {
        state.matrixGenerator.selectedSizes = ['S', 'M', 'L', 'XL']
      })
    },

    getMatrixCombinationCount: () => {
      const { selectedSizes, selectedColors } = get().matrixGenerator
      return selectedSizes.length * selectedColors.length
    },

    // ============ Image Actions ============
    addImage: (image) => {
      set((state) => {
        // If this is the first image, make it primary
        if (state.formData.images.length === 0) {
          image.isPrimary = true
        }
        state.formData.images.push(image)
        state.isDirty = true
      })
    },

    removeImage: (index) => {
      set((state) => {
        const wasPrimary = state.formData.images[index]?.isPrimary
        state.formData.images.splice(index, 1)
        
        // If removed image was primary, make the first image primary
        if (wasPrimary && state.formData.images.length > 0) {
          state.formData.images[0].isPrimary = true
        }
        state.isDirty = true
      })
    },

    setPrimaryImage: (index) => {
      set((state) => {
        state.formData.images.forEach((img, i) => {
          img.isPrimary = i === index
        })
        state.isDirty = true
      })
    },

    // ============ Tag Actions ============
    addTag: (tag) => {
      set((state) => {
        const normalizedTag = tag.toLowerCase().trim()
        if (normalizedTag && !state.formData.tags.includes(normalizedTag)) {
          state.formData.tags.push(normalizedTag)
          state.isDirty = true
        }
      })
    },

    removeTag: (tag) => {
      set((state) => {
        state.formData.tags = state.formData.tags.filter((t) => t !== tag)
        state.isDirty = true
      })
    },

    // ============ Helpers ============
    generateSKU: (size, color) => {
      const { title } = get().formData
      const titleSlug = slugify(title) || 'PROD'
      const sizeSlug = size.toUpperCase().substring(0, 3)
      const colorSlug = slugify(color).substring(0, 4)
      const timestamp = Date.now().toString(36).toUpperCase().slice(-4)
      
      return `${titleSlug}-${colorSlug}-${sizeSlug}-${timestamp}`
    },

    getTotalStock: () => {
      return get().formData.variants.reduce((total, variant) => {
        return total + (variant.isActive ? variant.stock : 0)
      }, 0)
    },

    getVariantsBySizeOrColor: (filter) => {
      return get().formData.variants.filter((variant) => {
        if (filter.size && variant.size !== filter.size) return false
        if (filter.color && variant.color !== filter.color) return false
        return true
      })
    },

    setActiveSection: (section) => {
      set((state) => {
        state.activeSection = section
      })
    },

    /**
     * Prepare data for backend submission
     * Removes temporary IDs from new variants, keeps _id for existing ones
     */
    getBackendPayload: () => {
      const { formData, isEditMode } = get()
      
      // Map variants to backend structure
      const backendVariants: BackendVariant[] = formData.variants.map((variant) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { id, ...rest } = variant
        
        // For existing variants (has MongoDB _id), include it
        // For new variants (temp ID), exclude the frontend ID
        if (variant._id && !isTempId(variant._id)) {
          return rest
        }
        
        // New variant - remove _id if it was a temp ID
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { _id, ...newVariant } = rest
        return newVariant
      })

      return {
        formData: {
          ...formData,
          variants: backendVariants,
        },
        isEditMode,
      }
    },
  }))
    )
  )
)

// ============ Selectors (for memoization optimization) ============
export const selectFormData = (state: ProductFormState) => state.formData
export const selectVariants = (state: ProductFormState) => state.formData.variants
export const selectImages = (state: ProductFormState) => state.formData.images
export const selectIsDirty = (state: ProductFormState) => state.isDirty
export const selectIsEditMode = (state: ProductFormState) => state.isEditMode
export const selectIsSubmitting = (state: ProductFormState) => state.isSubmitting
export const selectTags = (state: ProductFormState) => state.formData.tags
export const selectActiveSection = (state: ProductFormState) => state.activeSection

// Matrix Generator selectors
export const selectMatrixGenerator = (state: ProductFormState) => state.matrixGenerator
export const selectSelectedSizes = (state: ProductFormState) => state.matrixGenerator.selectedSizes
export const selectSelectedColors = (state: ProductFormState) => state.matrixGenerator.selectedColors
export const selectDefaultStock = (state: ProductFormState) => state.matrixGenerator.defaultStock

// ============ Computed Selectors ============
export const selectTotalStock = (state: ProductFormState) => {
  return state.formData.variants.reduce((total, variant) => {
    return total + (variant.isActive ? variant.stock : 0)
  }, 0)
}

export const selectUniqueColors = (state: ProductFormState) => {
  const colors = new Map<string, string>()
  state.formData.variants.forEach((v) => {
    if (v.color && !colors.has(v.color)) {
      colors.set(v.color, v.colorCode)
    }
  })
  return Array.from(colors.entries()).map(([name, code]) => ({ name, code }))
}

export const selectUniqueSizes = (state: ProductFormState) => {
  const sizes = new Set<string>()
  state.formData.variants.forEach((v) => {
    if (v.size) sizes.add(v.size)
  })
  return Array.from(sizes)
}

export const selectStockByColor = (state: ProductFormState) => {
  const stockMap = new Map<string, number>()
  state.formData.variants.forEach((v) => {
    if (v.color && v.isActive) {
      stockMap.set(v.color, (stockMap.get(v.color) || 0) + v.stock)
    }
  })
  return stockMap
}

export const selectStockBySize = (state: ProductFormState) => {
  const stockMap = new Map<string, number>()
  state.formData.variants.forEach((v) => {
    if (v.size && v.isActive) {
      stockMap.set(v.size, (stockMap.get(v.size) || 0) + v.stock)
    }
  })
  return stockMap
}

export const selectMatrixCombinationCount = (state: ProductFormState) => {
  return state.matrixGenerator.selectedSizes.length * state.matrixGenerator.selectedColors.length
}

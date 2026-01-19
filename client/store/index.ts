// Auth Store
export { useAuthStore, type User } from './auth-store'

// Cart Store
export { useCartStore } from './cart-store'

// Sidebar Store
export { useSidebarStore } from './sidebar-store'

// Product Form Store
export {
  useProductFormStore,
  // Types
  type ProductVariant,
  type ProductImage,
  type ProductFormData,
  type BackendVariant,
  // Selectors
  selectFormData,
  selectVariants,
  selectImages,
  selectIsDirty,
  selectIsEditMode,
  selectIsSubmitting,
  selectTags,
  selectActiveSection,
  selectTotalStock,
  selectUniqueColors,
  selectUniqueSizes,
  selectStockByColor,
  selectStockBySize,
} from './product-form-store'

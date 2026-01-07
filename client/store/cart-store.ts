import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartItem {
  _id: string
  productId: string
  title: string
  slug?: string
  price: number
  discountPrice?: number
  image: string
  size?: string
  color?: string
  quantity: number
  stockQuantity?: number
  isLowStock?: boolean
}

interface CartStore {
  items: CartItem[]
  isOpen: boolean
  
  // Actions
  addItem: (item: Omit<CartItem, '_id' | 'quantity'> & { quantity?: number }) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clearCart: () => void
  toggleCart: () => void
  openCart: () => void
  closeCart: () => void
  
  // Computed values (as functions for Zustand)
  getItemCount: () => number
  getSubtotal: () => number
  getTotal: () => number
}

const TAX_RATE = 0.08 // 8% tax
const FREE_SHIPPING_THRESHOLD = 100

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (item) => {
        const { items } = get()
        const existingIndex = items.findIndex(
          (i) => i.productId === item.productId && i.size === item.size && i.color === item.color
        )

        if (existingIndex > -1) {
          // Update quantity if item exists
          const updatedItems = [...items]
          updatedItems[existingIndex].quantity += item.quantity || 1
          set({ items: updatedItems })
        } else {
          // Add new item
          const newItem: CartItem = {
            ...item,
            _id: `${item.productId}-${item.size || 'default'}-${item.color || 'default'}-${Date.now()}`,
            quantity: item.quantity || 1,
          }
          set({ items: [...items, newItem] })
        }
      },

      removeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item._id !== id),
        }))
      },

      updateQuantity: (id, quantity) => {
        if (quantity < 1) return
        set((state) => ({
          items: state.items.map((item) =>
            item._id === id ? { ...item, quantity } : item
          ),
        }))
      },

      clearCart: () => set({ items: [] }),

      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      getItemCount: () => {
        const { items } = get()
        return items.reduce((total, item) => total + item.quantity, 0)
      },

      getSubtotal: () => {
        const { items } = get()
        return items.reduce((total, item) => {
          const price = item.discountPrice || item.price
          return total + price * item.quantity
        }, 0)
      },

      getTotal: () => {
        const subtotal = get().getSubtotal()
        const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 10
        const tax = subtotal * TAX_RATE
        return subtotal + shipping + tax
      },
    }),
    {
      name: 'cart-storage',
    }
  )
)

// Helper functions
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price)
}

export function getShippingCost(subtotal: number): number {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 10
}

export function getTax(subtotal: number): number {
  return subtotal * TAX_RATE
}

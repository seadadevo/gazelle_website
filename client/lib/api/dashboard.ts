import apiClient from '@/lib/api-client'

export interface DashboardStats {
  products: {
    total: number
    active: number
    inactive: number
    outOfStock: number
    lowStock: number
    featured: number
    newArrivals: number
  }
  orders: {
    total: number
    pending: number
    completed: number
    revenue: number
    today: number
    thisMonth: number
  }
  customers: {
    total: number
    newThisMonth: number
  }
  lowStockProducts: Array<{
    _id: string
    title: string
    stockQuantity: number
    price: number
    lowStockThreshold: number
  }>
  revenueChart: Array<{
    month: string
    monthName: string
    revenue: number
  }>
  topProducts: Array<{
    _id: string
    title: string
    soldCount: number
    price: number
  }>
  recentOrders: Array<{
    _id: string
    orderNumber: string
    totalAmount: number
    orderStatus: string
    createdAt: string
  }>
}

export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    const { data } = await apiClient.get('/dashboard/stats')
    const { kpis, charts, lists } = data.data

    // Map the server response to the expected client format
    return {
      products: {
        total: kpis?.products?.total || 0,
        active: kpis?.products?.active || 0,
        inactive: kpis?.products?.outOfStock || 0,
        outOfStock: kpis?.products?.outOfStock || 0,
        lowStock: kpis?.products?.lowStock || 0,
        featured: kpis?.products?.featured || 0,
        newArrivals: kpis?.products?.newArrivals || 0,
      },
      orders: {
        total: kpis?.orders?.total || 0,
        pending: kpis?.orders?.today || 0,
        completed: kpis?.orders?.thisMonth || 0,
        revenue: kpis?.revenue?.total || 0,
        today: kpis?.orders?.today || 0,
        thisMonth: kpis?.orders?.thisMonth || 0,
      },
      customers: {
        total: kpis?.customers?.total || 0,
        newThisMonth: 0,
      },
      lowStockProducts: lists?.lowStockProducts || [],
      revenueChart: charts?.revenuePerMonth?.map((item: any) => ({
        month: item.monthName,
        monthName: item.monthName,
        revenue: item.revenue,
      })) || [],
      topProducts: lists?.topSellingProducts?.map((item: any) => ({
        _id: item._id,
        title: item.title,
        soldCount: item.soldCount || 0,
        price: item.price,
        totalSales: item.soldCount || 0,
      })) || [],
      recentOrders: lists?.recentOrders || [],
    }
  },
}

// ============ Variant Type ============
export interface ProductVariant {
  _id: string
  size: string
  color: string
  colorCode?: string
  sku: string
  stock: number
  price: number | null // Optional price override for this variant
  isActive: boolean
}

// ============ Product Image Type ============
export interface ProductImage {
  url: string
  alt: string
  isPrimary: boolean
  color?: string | null
}

export interface Product {
  _id: string
  title: string
  slug: string
  description: string
  shortDescription?: string
  price: number
  discountPrice?: number
  discountPercentage?: number
  category: {
    _id: string
    name: string
  }
  collection?: {
    _id: string
    name: string
  }
  images: ProductImage[]
  // New variants array structure
  variants: ProductVariant[]
  // Computed/denormalized fields
  stockQuantity: number
  availableSizes: string[]
  availableColors: string[]
  // Legacy fields (for backwards compatibility)
  sizes?: string[]
  colors?: string[]
  sku?: string
  // Status flags
  isActive: boolean
  isFeatured: boolean
  isNewArrival: boolean
  isBestSeller: boolean
  // Metadata
  lowStockThreshold: number
  material?: string
  careInstructions?: string
  tags: string[]
  views: number
  soldCount: number
  averageRating: number
  reviewCount: number
  createdAt: string
  updatedAt: string
}

export interface ProductFilters {
  page?: number
  limit?: number
  search?: string
  category?: string
  collection?: string
  isActive?: boolean
  minPrice?: number
  maxPrice?: number
  sort?: string
  status?: string
}

export const productsApi = {
  getAll: async (filters?: ProductFilters) => {
    const { data } = await apiClient.get('/products', { params: filters })
    return data
  },

  getById: async (id: string): Promise<Product> => {
    const { data } = await apiClient.get(`/products/${id}`)
    return data.data.product
  },

  create: async (productData: Partial<Product> | FormData): Promise<Product> => {
    const isFormData = productData instanceof FormData
    const { data } = await apiClient.post('/products', productData, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    })
    return data.data.product
  },

  update: async (id: string, productData: Partial<Product> | FormData): Promise<Product> => {
    const isFormData = productData instanceof FormData
    const { data } = await apiClient.patch(`/products/${id}`, productData, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined,
    })
    return data.data.product
  },

  updateInventory: async (
    id: string,
    inventoryData: {
      quantity: number
      sizes?: { size: string; stock: number }[]
      colors?: { color: string; colorCode: string; stock: number }[]
    }
  ): Promise<Product> => {
    const { data } = await apiClient.patch(`/products/${id}`, inventoryData)
    return data.data.product
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/products/${id}`)
  },

  bulkUpdateCollection: async (productIds: string[], collectionId: string | null): Promise<{ modifiedCount: number }> => {
    const { data } = await apiClient.patch('/products/bulk-collection', { productIds, collectionId })
    return data.data
  },

  bulkUpdateCategory: async (productIds: string[], categoryId: string): Promise<{ modifiedCount: number }> => {
    const { data } = await apiClient.patch('/products/bulk-category', { productIds, categoryId })
    return data.data
  },

  toggleActive: async (id: string): Promise<Product> => {
    const { data } = await apiClient.patch(`/products/${id}/toggle-active`)
    return data.data.product
  },

  toggleFeatured: async (id: string): Promise<Product> => {
    const { data } = await apiClient.patch(`/products/${id}/toggle-featured`)
    return data.data.product
  },

  getInventory: async (filters?: ProductFilters) => {
    const { data } = await apiClient.get('/products/inventory', { params: filters })
    return data
  },
}

export interface Collection {
  _id: string
  name: string
  slug: string
  description?: string
  image?: string
  bannerImage?: string
  season: 'spring' | 'summer' | 'fall' | 'winter' | 'all-season'
  year: number
  startDate?: string
  endDate?: string
  isActive: boolean
  isFeatured: boolean
  sortOrder: number
  productCount?: number
  createdAt: string
  updatedAt: string
}

export const collectionsApi = {
  getAll: async (filters?: { isActive?: boolean }) => {
    const { data } = await apiClient.get('/collections', { params: filters })
    return data
  },

  getById: async (id: string): Promise<Collection> => {
    const { data } = await apiClient.get(`/collections/${id}`)
    return data.data.collection
  },

  create: async (collectionData: Partial<Collection>): Promise<Collection> => {
    const { data } = await apiClient.post('/collections', collectionData)
    return data.data.collection
  },

  update: async (id: string, collectionData: Partial<Collection>): Promise<Collection> => {
    const { data } = await apiClient.patch(`/collections/${id}`, collectionData)
    return data.data.collection
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/collections/${id}`)
  },

  toggleActive: async (id: string): Promise<Collection> => {
    const { data } = await apiClient.patch(`/collections/${id}/toggle-active`)
    return data.data.collection
  },

  toggleFeatured: async (id: string): Promise<Collection> => {
    const { data } = await apiClient.patch(`/collections/${id}/toggle-featured`)
    return data.data.collection
  },
}

export interface Category {
  _id: string
  name: string
  slug: string
  description?: string
  image?: string
  parent?: { _id: string; name: string; slug: string } | string | null
  ancestors?: Array<{ _id: string; name: string; slug: string }>
  depth?: number
  isActive: boolean
  productsCount?: number
  productCount?: number
  sortOrder?: number
  createdAt: string
  updatedAt?: string
}

export const categoriesApi = {
  getAll: async () => {
    const { data } = await apiClient.get('/categories')
    return data
  },

  getById: async (id: string): Promise<Category> => {
    const { data } = await apiClient.get(`/categories/${id}`)
    return data.data.category
  },

  create: async (categoryData: Partial<Category>): Promise<Category> => {
    const { data } = await apiClient.post('/categories', categoryData)
    return data.data.category
  },

  update: async (id: string, categoryData: Partial<Category>): Promise<Category> => {
    const { data } = await apiClient.patch(`/categories/${id}`, categoryData)
    return data.data.category
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/categories/${id}`)
  },
}

export interface Order {
  _id: string
  orderNumber: string
  customer: {
    _id: string
    name: string
    email: string
  }
  items: Array<{
    product: string
    title: string
    quantity: number
    price: number
    size?: string
    color?: string
  }>
  totalAmount: number
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded'
  shippingAddress: {
    street: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  createdAt: string
  updatedAt: string
}

export const ordersApi = {
  getAll: async (filters?: any) => {
    const { data } = await apiClient.get('/orders', { params: filters })
    return data
  },

  getById: async (id: string): Promise<Order> => {
    const { data } = await apiClient.get(`/orders/${id}`)
    return data.data.order
  },

  updateStatus: async (
    id: string,
    status: Order['status'],
    note?: string
  ): Promise<Order> => {
    const { data } = await apiClient.patch(`/orders/${id}/status`, {
      status,
      note,
    })
    return data.data.order
  },

  updatePaymentStatus: async (
    id: string,
    paymentStatus: Order['paymentStatus']
  ): Promise<Order> => {
    const { data } = await apiClient.patch(`/orders/${id}/payment`, {
      paymentStatus,
    })
    return data.data.order
  },
}

// ============ USERS API ============
export interface User {
  _id: string
  name: string
  email: string
  role: 'user' | 'admin'
  isActive: boolean
  avatar?: string
  phone?: string
  createdAt: string
  updatedAt: string
}

export interface UsersFilters {
  page?: number
  limit?: number
  search?: string
  role?: string
  isActive?: boolean
}

export interface UsersStats {
  total: number
  active: number
  inactive: number
  byRole: Array<{ role: string; roleArabic: string; count: number }>
}

export const usersApi = {
  getAll: async (filters?: UsersFilters) => {
    const { data } = await apiClient.get('/users', { params: filters })
    return data
  },

  getById: async (id: string): Promise<User> => {
    const { data } = await apiClient.get(`/users/${id}`)
    return data.data.user
  },

  getStats: async (): Promise<UsersStats> => {
    const { data } = await apiClient.get('/users/stats')
    return data.data
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/users/${id}`)
  },

  toggleActive: async (id: string): Promise<User> => {
    const { data } = await apiClient.patch(`/users/${id}/toggle-active`)
    return data.data.user
  },

  changeRole: async (id: string, role: 'user' | 'admin'): Promise<User> => {
    const { data } = await apiClient.patch(`/users/${id}/change-role`, { role })
    return data.data.user
  },
}

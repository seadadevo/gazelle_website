/**
 * Server-side API functions for data fetching
 * These functions are used in Server Components for SSR
 */

import { cookies } from 'next/headers'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

interface FetchOptions {
  revalidate?: number | false
  tags?: string[]
  cache?: RequestCache
}

async function serverFetch<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T | null> {
  const { revalidate = 60, tags, cache } = options

  try {
    // Get cookies from the incoming request to forward authentication
    const cookieStore = await cookies()
    const token = cookieStore.get('jwt')?.value || cookieStore.get('token')?.value

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }

    // Add authorization header if token exists
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
      headers['Cookie'] = cookieStore.toString()
    }

    const res = await fetch(`${API_URL}${endpoint}`, {
      headers,
      next: {
        revalidate: cache === 'no-store' ? undefined : revalidate,
        tags,
      },
      cache,
    })

    if (!res.ok) {
      console.error(`API error: ${res.status} for ${endpoint}`)
      return null
    }

    return res.json()
  } catch (error) {
    console.error(`Failed to fetch ${endpoint}:`, error)
    return null
  }
}

// ============ Types ============
export interface Product {
  _id: string
  title: string
  description: string
  price: number
  discountPrice?: number
  category?: { _id: string; name: string }
  collection?: { _id: string; name: string }
  images: { url: string; alt?: string }[]
  sizes?: { size: string; stock: number }[]
  colors?: { color: string; colorCode: string; stock: number }[]
  quantity: number
  stockQuantity?: number
  sku?: string
  isActive: boolean
  isFeatured: boolean
  createdAt: string
}

export interface Category {
  _id: string
  name: string
  slug: string
  description?: string
  parent?: { _id: string; name: string } | null
  isActive: boolean
  productsCount?: number
}

export interface Collection {
  _id: string
  name: string
  slug: string
  description?: string
  image?: string
  season: string
  year: number
  isActive: boolean
  isFeatured: boolean
  productCount?: number
}

export interface Order {
  _id: string
  orderNumber: string
  customer?: { _id: string; name: string; email: string }
  totalAmount: number
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded'
  createdAt: string
}

export interface User {
  _id: string
  name: string
  email: string
  role: 'user' | 'admin'
  isActive: boolean
  avatar?: string
  phone?: string
  createdAt: string
}

export interface PaginatedResponse<T> {
  status: string
  results: number
  data: T
  pagination?: {
    currentPage: number
    totalPages: number
    totalResults: number
  }
}

// ============ Products API ============
export async function getProducts(params?: {
  page?: number
  limit?: number
  search?: string
  category?: string
}) {
  const searchParams = new URLSearchParams()
  if (params?.page) searchParams.set('page', String(params.page))
  if (params?.limit) searchParams.set('limit', String(params.limit))
  if (params?.search) searchParams.set('search', params.search)
  if (params?.category) searchParams.set('category', params.category)

  const query = searchParams.toString()
  return serverFetch<PaginatedResponse<{ products: Product[] }>>(
    `/products${query ? `?${query}` : ''}`,
    { tags: ['products'], revalidate: 30 }
  )
}

export async function getProduct(id: string) {
  return serverFetch<{ data: { product: Product } }>(`/products/${id}`, {
    tags: ['products', `product-${id}`],
  })
}

// ============ Categories API ============
export async function getCategories() {
  return serverFetch<{ data: { categories: Category[] } }>('/categories', {
    tags: ['categories'],
    revalidate: 120,
  })
}

// ============ Collections API ============
export async function getCollections() {
  return serverFetch<{ data: { collections: Collection[] } }>('/collections', {
    tags: ['collections'],
    revalidate: 120,
  })
}

// ============ Orders API ============
export async function getOrders(params?: { page?: number; limit?: number; search?: string }) {
  const searchParams = new URLSearchParams()
  if (params?.page) searchParams.set('page', String(params.page))
  if (params?.limit) searchParams.set('limit', String(params.limit))
  if (params?.search) searchParams.set('search', params.search)

  const query = searchParams.toString()
  return serverFetch<PaginatedResponse<{ orders: Order[] }>>(
    `/orders${query ? `?${query}` : ''}`,
    { tags: ['orders'], revalidate: 30 }
  )
}

// ============ Users API ============
export async function getUsers(params?: { page?: number; limit?: number; search?: string }) {
  const searchParams = new URLSearchParams()
  if (params?.page) searchParams.set('page', String(params.page))
  if (params?.limit) searchParams.set('limit', String(params.limit))
  if (params?.search) searchParams.set('search', params.search)

  const query = searchParams.toString()
  return serverFetch<PaginatedResponse<{ users: User[] }>>(
    `/users${query ? `?${query}` : ''}`,
    { tags: ['users'], revalidate: 30 }
  )
}

export async function getUsersStats() {
  return serverFetch<{ data: { total: number; active: number; inactive: number } }>(
    '/users/stats',
    { tags: ['users-stats'], revalidate: 60 }
  )
}

// ============ Inventory API ============
export interface InventoryProduct extends Product {
  status: 'in_stock' | 'low_stock' | 'out_of_stock'
}

export interface InventoryStats {
  totalProducts: number
  totalStock: number
  outOfStock: number
  lowStock: number
}

export async function getInventory(params?: {
  search?: string
  status?: string
  category?: string
}) {
  const searchParams = new URLSearchParams()
  if (params?.search) searchParams.set('search', params.search)
  if (params?.status) searchParams.set('status', params.status)
  if (params?.category) searchParams.set('category', params.category)

  const query = searchParams.toString()
  return serverFetch<{
    data: {
      products: InventoryProduct[]
      stats: InventoryStats
      categories: { _id: string; name: string }[]
    }
  }>(`/products/inventory${query ? `?${query}` : ''}`, {
    tags: ['inventory'],
    revalidate: 30,
  })
}

// ============ Dashboard API ============
export async function getDashboardStats() {
  return serverFetch<{ data: unknown }>('/dashboard/stats', {
    tags: ['dashboard'],
    revalidate: 60,
  })
}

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
  slug?: string
  description: string
  shortDescription?: string
  price: number
  discountPrice?: number
  discountPercentage?: number
  category?: { _id: string; name: string; slug?: string }
  collection?: { _id: string; name: string; slug?: string }
  images: { url: string; alt?: string; isPrimary?: boolean }[]
  sizes?: string[]
  colors?: string[]
  quantity: number
  stockQuantity?: number
  lowStockThreshold?: number
  material?: string
  careInstructions?: string
  averageRating?: number
  reviewCount?: number
  isOnSale?: boolean
  isLowStock?: boolean
  isOutOfStock?: boolean
  isNew?: boolean
  isFeatured?: boolean
  sku?: string
  isActive: boolean
  createdAt: string
}

export interface Category {
  _id: string
  name: string
  slug: string
  description?: string
  image?: string
  parent?: { _id: string; name: string; slug?: string } | string | null
  ancestors?: Array<{ _id: string; name: string; slug: string }>
  depth?: number
  isActive: boolean
  productsCount?: number
  productCount?: number
  sortOrder?: number
  createdAt?: string
  updatedAt?: string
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

export async function getProductBySlug(slug: string) {
  return serverFetch<PaginatedResponse<{ products: Product[] }>>(`/products?slug=${slug}`, {
    tags: ['products', `product-slug-${slug}`],
    revalidate: 30,
  })
}

export async function getRelatedProducts(categoryId: string, excludeId: string, limit = 4) {
  return serverFetch<PaginatedResponse<{ products: Product[] }>>(
    `/products?category=${categoryId}&limit=${limit}`,
    { tags: ['products', `related-${categoryId}`], revalidate: 60 }
  )
}

// ============ Categories API ============
export async function getCategories() {
  return serverFetch<{ data: { categories: Category[] } }>('/categories', {
    tags: ['categories'],
    revalidate: 120,
  })
}

export async function getCategoryBySlug(slug: string) {
  return serverFetch<{ data: { categories: Category[] } }>(`/categories?slug=${slug}`, {
    tags: ['categories', `category-${slug}`],
    revalidate: 60,
  })
}

export async function getProductsByCategory(categoryId: string, params?: {
  page?: number
  limit?: number
  sort?: string
}) {
  const searchParams = new URLSearchParams()
  searchParams.set('category', categoryId)
  if (params?.page) searchParams.set('page', String(params.page))
  if (params?.limit) searchParams.set('limit', String(params.limit))
  if (params?.sort) searchParams.set('sort', params.sort)

  const query = searchParams.toString()
  return serverFetch<PaginatedResponse<{ products: Product[] }>>(
    `/products?${query}`,
    { tags: ['products', `category-products-${categoryId}`], revalidate: 30 }
  )
}

// ============ Collections API ============
export async function getCollections() {
  return serverFetch<{ data: { collections: Collection[] } }>('/collections', {
    tags: ['collections'],
    revalidate: 120,
  })
}

export async function getCollectionBySlug(slug: string) {
  return serverFetch<{ data: { collection: Collection } }>(`/collections/slug/${slug}`, {
    tags: ['collections', `collection-${slug}`],
    revalidate: 60,
  })
}

export async function getProductsByCollection(collectionId: string, params?: {
  page?: number
  limit?: number
  sort?: string
}) {
  const searchParams = new URLSearchParams()
  searchParams.set('collection', collectionId)
  if (params?.page) searchParams.set('page', String(params.page))
  if (params?.limit) searchParams.set('limit', String(params.limit))
  if (params?.sort) searchParams.set('sort', params.sort)

  const query = searchParams.toString()
  return serverFetch<PaginatedResponse<{ products: Product[] }>>(
    `/products?${query}`,
    { tags: ['products', `collection-products-${collectionId}`], revalidate: 30 }
  )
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

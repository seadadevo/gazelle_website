'use server'

import { revalidateTag, revalidatePath } from 'next/cache'

// Revalidation actions for cache management
export async function revalidateProducts() {
  // Revalidate the tag for fetch cache
  revalidateTag('products')
  // Also revalidate the path to ensure Server Components refresh
  revalidatePath('/admin/products', 'page')
}

export async function revalidateProduct(id: string) {
  revalidateTag(`product-${id}`)
  revalidateTag('products')
  revalidatePath('/admin/products', 'page')
  revalidatePath(`/admin/products/${id}`, 'page')
}

export async function revalidateCategories() {
  revalidateTag('categories')
  // Also revalidate the path to ensure Server Components refresh
  revalidatePath('/admin/categories', 'page')
}

export async function revalidateCollections() {
  revalidateTag('collections')
}

export async function revalidateOrders() {
  revalidateTag('orders')
}

export async function revalidateUsers() {
  revalidateTag('users')
  revalidateTag('users-stats')
}

export async function revalidateInventory() {
  revalidateTag('inventory')
}

export async function revalidateDashboard() {
  revalidateTag('dashboard')
}

export async function revalidateAll() {
  revalidatePath('/admin', 'layout')
}

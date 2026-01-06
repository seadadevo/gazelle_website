'use server'

import { revalidateTag, revalidatePath } from 'next/cache'

// Revalidation actions for cache management
export async function revalidateProducts() {
  revalidateTag('products')
}

export async function revalidateProduct(id: string) {
  revalidateTag(`product-${id}`)
  revalidateTag('products')
}

export async function revalidateCategories() {
  revalidateTag('categories')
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

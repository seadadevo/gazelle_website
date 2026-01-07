import { Metadata } from 'next'
import { getCategories } from '@/lib/api/server'
import { CategoriesContent } from './categories-content'

export const metadata: Metadata = {
  title: 'Shop by Category | Gazelle',
  description: 'Explore our curated collections and find your perfect style for every occasion.',
  openGraph: {
    title: 'Shop by Category | Gazelle',
    description: 'Explore our curated collections and find your perfect style for every occasion.',
  },
}

export default async function CategoriesPage() {
  const response = await getCategories()
  const categories = response?.data?.categories?.filter(cat => cat.isActive) || []

  return <CategoriesContent categories={categories} />
}

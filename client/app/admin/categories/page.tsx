import { getCategories } from '@/lib/api/server'
import { CategoriesClient } from '@/components/admin/categories/categories-client'

export const dynamic = 'force-dynamic'

export default async function CategoriesPage() {
  // Server-side data fetching
  const categoriesData = await getCategories()
  const categories = categoriesData?.data?.categories || []

  return <CategoriesClient initialCategories={categories} />
}

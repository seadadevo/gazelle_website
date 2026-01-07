import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getCategoryBySlug, getProductsByCategory, getCategories } from '@/lib/api/server'
import { CategoryPageContent } from './category-content'

interface PageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string; sort?: string }>
}

// Generate static params for all categories
export async function generateStaticParams() {
  const response = await getCategories()
  const categories = response?.data?.categories || []
  
  return categories
    .filter(cat => cat.isActive)
    .map(cat => ({ slug: cat.slug }))
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const response = await getCategoryBySlug(slug)
  const category = response?.data?.categories?.[0]

  if (!category) {
    return {
      title: 'Category Not Found | Gazelle',
    }
  }

  return {
    title: `${category.name} | Gazelle`,
    description: category.description || `Shop ${category.name} at Gazelle - Find your perfect style`,
    openGraph: {
      title: `${category.name} | Gazelle`,
      description: category.description || `Shop ${category.name} at Gazelle`,
      images: category.image ? [category.image] : [],
    },
  }
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params
  const { page = '1', sort = 'featured' } = await searchParams
  
  // Fetch category data
  const categoryResponse = await getCategoryBySlug(slug)
  const category = categoryResponse?.data?.categories?.[0]

  if (!category) {
    notFound()
  }

  // Map sort values to API parameters
  const sortMap: Record<string, string> = {
    'featured': '-isFeatured,-createdAt',
    'newest': '-createdAt',
    'price-asc': 'price',
    'price-desc': '-price',
  }

  // Fetch products for this category
  const productsResponse = await getProductsByCategory(category._id, {
    page: parseInt(page),
    limit: 12,
    sort: sortMap[sort] || sortMap.featured,
  })

  const products = productsResponse?.data?.products || []
  const pagination = {
    currentPage: productsResponse?.pagination?.currentPage || 1,
    totalPages: productsResponse?.pagination?.totalPages || 1,
    totalResults: productsResponse?.results || 0,
  }

  return (
    <CategoryPageContent
      category={category}
      products={products}
      pagination={pagination}
      currentSort={sort}
    />
  )
}

import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getCollectionBySlug, getProductsByCollection, getCollections } from '@/lib/api/server'
import { CollectionPageContent } from './collection-content'

interface PageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string; sort?: string }>
}

// Generate static params for all collections
export async function generateStaticParams() {
  const response = await getCollections()
  const collections = response?.data?.collections || []
  
  return collections
    .filter(col => col.isActive)
    .map(col => ({ slug: col.slug }))
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const response = await getCollectionBySlug(slug)
  const collection = response?.data?.collection

  if (!collection) {
    return {
      title: 'Collection Not Found | Gazelle',
    }
  }

  return {
    title: `${collection.name} | Gazelle`,
    description: collection.description || `Explore the ${collection.name} collection at Gazelle`,
    openGraph: {
      title: `${collection.name} | Gazelle`,
      description: collection.description,
      images: collection.image ? [collection.image] : [],
    },
  }
}

export default async function CollectionPage({ params, searchParams }: PageProps) {
  const { slug } = await params
  const { page = '1', sort = 'featured' } = await searchParams
  
  // Fetch collection data
  const collectionResponse = await getCollectionBySlug(slug)
  const collection = collectionResponse?.data?.collection

  if (!collection || !collection.isActive) {
    notFound()
  }

  // Fetch products for this collection
  const productsResponse = await getProductsByCollection(collection._id, {
    page: parseInt(page),
    limit: 12,
    sort: sort,
  })

  const products = productsResponse?.data?.products || []
  const pagination = productsResponse?.pagination || {
    currentPage: 1,
    totalPages: 1,
    totalResults: products.length,
  }

  return (
    <CollectionPageContent
      collection={collection}
      products={products}
      pagination={pagination}
      currentSort={sort}
    />
  )
}

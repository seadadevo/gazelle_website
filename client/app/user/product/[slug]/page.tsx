import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getProductBySlug, getProduct, getRelatedProducts, Product } from '@/lib/api/server'
import { ProductDetailContent } from './product-content'

interface PageProps {
  params: Promise<{ slug: string }>
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  
  // Try to fetch by slug first
  let product: Product | null = null
  const slugResponse = await getProductBySlug(slug)
  product = slugResponse?.data?.products?.[0] || null
  
  // If not found by slug, try by ID
  if (!product) {
    const idResponse = await getProduct(slug)
    product = idResponse?.data?.product || null
  }

  if (!product) {
    return {
      title: 'Product Not Found | Gazelle',
    }
  }

  const primaryImage = product.images?.find(img => img.isPrimary) || product.images?.[0]

  return {
    title: `${product.title} | Gazelle`,
    description: product.description?.substring(0, 160),
    openGraph: {
      title: `${product.title} | Gazelle`,
      description: product.description?.substring(0, 160),
      images: primaryImage ? [primaryImage.url] : [],
    },
  }
}

export default async function ProductPage({ params }: PageProps) {
  const { slug } = await params
  
  // Try to fetch by slug first
  let product: Product | null = null
  const slugResponse = await getProductBySlug(slug)
  product = slugResponse?.data?.products?.[0] || null
  
  // If not found by slug, try by ID
  if (!product) {
    const idResponse = await getProduct(slug)
    product = idResponse?.data?.product || null
  }

  if (!product) {
    notFound()
  }

  // Fetch related products from same category
  let relatedProducts: Product[] = []
  if (product.category?._id) {
    const relatedResponse = await getRelatedProducts(product.category._id, product._id, 4)
    relatedProducts = relatedResponse?.data?.products?.filter(
      (p: Product) => p._id !== product._id
    ).slice(0, 4) || []
  }

  return (
    <ProductDetailContent
      product={product}
      relatedProducts={relatedProducts}
    />
  )
}

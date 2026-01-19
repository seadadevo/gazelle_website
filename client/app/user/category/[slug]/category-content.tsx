'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight, SlidersHorizontal, ChevronDown } from 'lucide-react'
import { SiteHeader } from '@/components/user/site-header'
import { SiteFooter } from '@/components/user/site-footer'
import { ProductCard } from '@/components/user/product-card'
import { cn } from '@/lib/utils'

interface Category {
  _id: string
  name: string
  slug: string
  description?: string
  image?: string
}

interface Product {
  _id: string
  title: string
  slug?: string
  price: number
  discountPrice?: number
  images: { url: string; alt?: string; isPrimary?: boolean }[]
  category?: { _id?: string; name: string; slug?: string }
  isNew?: boolean
  isFeatured?: boolean
  colors?: string[]
}

interface Pagination {
  currentPage: number
  totalPages: number
  totalResults: number
}

interface CategoryPageContentProps {
  category: Category
  products: Product[]
  pagination: Pagination
  currentSort: string
}

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
]

// Default category images
const defaultCategoryImages: Record<string, string> = {
  'dresses': 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=1920&h=600&fit=crop',
  'tops': 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=1920&h=600&fit=crop',
  'denim': 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=1920&h=600&fit=crop',
  'outerwear': 'https://images.unsplash.com/photo-1544923246-77307dd628b7?w=1920&h=600&fit=crop',
  'activewear': 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=1920&h=600&fit=crop',
  'accessories': 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=1920&h=600&fit=crop',
  'footwear': 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=1920&h=600&fit=crop',
  'default': 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&h=600&fit=crop',
}

function getCategoryImage(category: Category): string {
  if (category.image) return category.image
  
  const nameLower = category.name.toLowerCase()
  for (const [key, url] of Object.entries(defaultCategoryImages)) {
    if (nameLower.includes(key)) return url
  }
  return defaultCategoryImages.default
}

export function CategoryPageContent({ 
  category, 
  products, 
  pagination, 
  currentSort 
}: CategoryPageContentProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  const handleSortChange = (newSort: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('sort', newSort)
    params.set('page', '1')
    router.push(`/user/category/${category.slug}?${params.toString()}`)
  }

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', String(newPage))
    router.push(`/user/category/${category.slug}?${params.toString()}`)
  }

  const categoryImage = getCategoryImage(category)

  return (
    <div className="min-h-screen bg-[#fbf9f6] dark:bg-background-dark flex flex-col">
      <SiteHeader />
      
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative w-full h-[300px] md:h-[400px] overflow-hidden">
          <Image
            src={categoryImage}
            alt={category.name}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          
          <div className="absolute inset-0 flex flex-col items-center justify-end pb-12 md:pb-16 text-center">
            {/* Breadcrumbs */}
            <nav className="absolute top-6 left-6 flex items-center gap-2 text-xs font-medium tracking-wide uppercase text-white/70">
              <Link href="/user/home" className="hover:text-white transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link href="/user/categories" className="hover:text-white transition-colors">
                Categories
              </Link>
              <span>/</span>
              <span className="text-white">{category.name}</span>
            </nav>

            <div className="animate-fade-up">
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-medium text-white mb-4">
                {category.name}
              </h1>
              {category.description && (
                <p className="text-white/80 text-lg max-w-2xl mx-auto px-6">
                  {category.description}
                </p>
              )}
              <p className="text-white/60 text-sm mt-4">
                {pagination.totalResults} {pagination.totalResults === 1 ? 'product' : 'products'}
              </p>
            </div>
          </div>
        </section>

        {/* Filters & Products */}
        <section className="w-full max-w-[1440px] mx-auto px-4 md:px-6 py-12">
          {/* Filter Bar */}
          <div className="flex items-center justify-between gap-4 mb-10 pb-6 border-b border-gray-200 dark:border-border-dark">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="flex items-center gap-2 text-sm font-medium text-text-main dark:text-white hover:text-primary transition-colors"
              >
                <SlidersHorizontal className="size-4" />
                <span className="hidden sm:inline">Filters</span>
              </button>
              
              <span className="text-gray-400 dark:text-gray-500 text-sm">
                {pagination.totalResults} results
              </span>
            </div>

            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={currentSort}
                onChange={(e) => handleSortChange(e.target.value)}
                className="appearance-none bg-transparent border border-gray-200 dark:border-border-dark rounded-full px-4 py-2 pr-10 text-sm font-medium text-text-main dark:text-white cursor-pointer hover:border-primary focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value} className="bg-white dark:bg-surface-dark">
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Products Grid */}
          <div>
            {products.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16">
                  {products.map((product, index) => (
                    <div 
                      key={product._id} 
                      className="animate-fade-up"
                      style={{ animationDelay: `${(index % 4) * 100}ms` }}
                    >
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex justify-center items-center gap-4 mt-20">
                    <button 
                      onClick={() => handlePageChange(pagination.currentPage - 1)}
                      disabled={pagination.currentPage <= 1}
                      className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 dark:border-border-dark text-text-main dark:text-white hover:border-primary hover:text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="size-5" />
                    </button>
                    
                    <div className="flex items-center gap-2">
                      {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                        let pageNum: number
                        if (pagination.totalPages <= 5) {
                          pageNum = i + 1
                        } else if (pagination.currentPage <= 3) {
                          pageNum = i + 1
                        } else if (pagination.currentPage >= pagination.totalPages - 2) {
                          pageNum = pagination.totalPages - 4 + i
                        } else {
                          pageNum = pagination.currentPage - 2 + i
                        }
                        
                        return (
                          <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            className={cn(
                              'w-10 h-10 flex items-center justify-center rounded-full text-sm font-medium transition-colors',
                              pageNum === pagination.currentPage
                                ? 'bg-primary text-white'
                                : 'text-text-main dark:text-white hover:bg-gray-100 dark:hover:bg-surface-dark'
                            )}
                          >
                            {pageNum}
                          </button>
                        )
                      })}
                    </div>
                    
                    <button 
                      onClick={() => handlePageChange(pagination.currentPage + 1)}
                      disabled={pagination.currentPage >= pagination.totalPages}
                      className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 dark:border-border-dark text-text-main dark:text-white hover:border-primary hover:text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="size-5" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20">
                <p className="text-gray-500 dark:text-gray-400 text-lg mb-4">
                  No products found in this category.
                </p>
                <Link 
                  href="/user/categories"
                  className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
                >
                  <ChevronLeft className="size-4" />
                  Browse all categories
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Newsletter Section */}
        <section className="w-full bg-white dark:bg-white/5 border-y border-black/5 dark:border-white/5 py-16 md:py-24">
          <div className="w-full max-w-[1280px] mx-auto px-6 flex flex-col lg:flex-row items-center justify-between gap-12">
            <div className="flex flex-col gap-4 max-w-xl text-center lg:text-left">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-text-main dark:text-white">
                Join the Gazelle Club
              </h2>
              <p className="text-gray-500 dark:text-gray-300 text-lg leading-relaxed">
                Subscribe to our newsletter to receive updates, access to exclusive deals, and tailored fashion advice.
              </p>
            </div>
            <div className="w-full max-w-md">
              <form className="relative flex w-full items-stretch rounded-full shadow-sm">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className="w-full rounded-full border border-gray-200 dark:border-gray-700 bg-[#fcf8f8] dark:bg-black/20 px-6 py-4 text-base text-text-main dark:text-white placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <button
                  type="submit"
                  className="absolute right-2 top-1.5 bottom-1.5 rounded-full bg-primary hover:bg-primary-hover text-white px-6 font-bold text-sm transition-colors duration-200"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

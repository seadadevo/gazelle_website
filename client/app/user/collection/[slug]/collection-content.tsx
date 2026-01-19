'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react'
import { SiteHeader } from '@/components/user/site-header'
import { SiteFooter } from '@/components/user/site-footer'
import { ProductCard } from '@/components/user/product-card'
import { cn } from '@/lib/utils'

interface Collection {
  _id: string
  name: string
  slug: string
  description?: string
  image?: string
  season: string
  year: number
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

interface CollectionPageContentProps {
  collection: Collection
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

const defaultCollectionImage = 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&h=600&fit=crop'

// Main export for the collection page content
export function CollectionPageContent({ 
  collection, 
  products, 
  pagination, 
  currentSort 
}: CollectionPageContentProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  const handleSortChange = (newSort: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('sort', newSort)
    params.set('page', '1')
    router.push(`/user/collection/${collection.slug}?${params.toString()}`)
  }

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', String(newPage))
    router.push(`/user/collection/${collection.slug}?${params.toString()}`)
  }

  return (
    <div className="min-h-screen bg-soft-bg dark:bg-background-dark text-text-main dark:text-white">
      <SiteHeader />

      <main>
        {/* Hero Section */}
        <section className="relative pt-32 pb-16 bg-gradient-to-b from-surface to-soft-bg dark:from-surface-dark dark:to-background-dark overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-30 dark:opacity-10">
            <Image
              src={collection.image || defaultCollectionImage}
              alt=""
              fill
              className="object-cover blur-3xl"
              priority
            />
          </div>
          
          <div className="max-w-[1400px] mx-auto px-6 lg:px-12 relative z-10 text-center">
            <span className="block text-primary text-xs font-bold tracking-[0.3em] uppercase mb-4 animate-fade-up">
              {collection.season} / {collection.year}
            </span>
            <h1 className="font-serif text-5xl md:text-6xl text-text-main dark:text-white mb-6 leading-tight animate-fade-up" style={{ animationDelay: '100ms' }}>
              {collection.name}
            </h1>
            {collection.description && (
              <p className="text-text-body dark:text-accent-text font-light max-w-2xl mx-auto text-lg leading-relaxed animate-fade-up" style={{ animationDelay: '200ms' }}>
                {collection.description}
              </p>
            )}
          </div>
        </section>

        {/* Filter Bar */}
        <section className="sticky top-24 z-40 bg-soft-bg/95 dark:bg-background-dark/95 backdrop-blur-sm border-b border-accent/20 dark:border-border-dark">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              {/* Left Side - Filters */}
              <div className="flex items-center gap-6 overflow-x-auto hide-scrollbar w-full md:w-auto pb-2 md:pb-0">
                <button 
                  onClick={() => setIsFilterOpen(!isFilterOpen)}
                  className="flex items-center gap-2 text-sm font-medium text-text-main dark:text-white hover:text-primary transition-colors whitespace-nowrap"
                >
                  <SlidersHorizontal className="size-4" />
                  Filters
                </button>
                <div className="h-4 w-px bg-gray-200 dark:bg-border-dark" />
                <button className="text-sm text-text-body dark:text-accent-text hover:text-primary transition-colors whitespace-nowrap">
                  Size
                </button>
                <button className="text-sm text-text-body dark:text-accent-text hover:text-primary transition-colors whitespace-nowrap">
                  Color
                </button>
                <button className="text-sm text-text-body dark:text-accent-text hover:text-primary transition-colors whitespace-nowrap">
                  Material
                </button>
                <button className="text-sm text-text-body dark:text-accent-text hover:text-primary transition-colors whitespace-nowrap">
                  Price
                </button>
              </div>

              {/* Right Side - Sort & Results Count */}
              <div className="flex items-center gap-4 text-sm ml-auto md:ml-0">
                <span className="text-text-body dark:text-accent-text hidden sm:inline">
                  {pagination.totalResults} items
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-text-body dark:text-accent-text">Sort by:</span>
                  <select 
                    value={currentSort}
                    onChange={(e) => handleSortChange(e.target.value)}
                    className="bg-transparent border-none text-text-main dark:text-white font-medium focus:ring-0 p-0 pr-8 cursor-pointer text-sm"
                  >
                    {SORT_OPTIONS.map(option => (
                      <option key={option.value} value={option.value} className="text-text-main">
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Products Grid */}
        <section className="py-12 bg-soft-bg dark:bg-background-dark min-h-screen">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
            {products.length > 0 ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16">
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
                    
                    {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                      const pageNum = i + 1
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={cn(
                            "w-10 h-10 flex items-center justify-center rounded-full text-sm transition-colors",
                            pageNum === pagination.currentPage
                              ? "bg-primary text-white font-medium shadow-md"
                              : "border border-transparent text-text-main dark:text-white hover:bg-surface dark:hover:bg-surface-dark hover:text-primary"
                          )}
                        >
                          {pageNum}
                        </button>
                      )
                    })}
                    
                    {pagination.totalPages > 5 && (
                      <span className="text-text-body dark:text-accent-text">...</span>
                    )}
                    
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
                <p className="text-text-body dark:text-accent-text text-lg">
                  No products found in this collection.
                </p>
                <Link 
                  href="/user/home"
                  className="inline-block mt-6 px-6 py-3 bg-primary text-white rounded-full hover:bg-primary-soft transition-colors"
                >
                  Browse All Products
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Collection Story Section */}
        <section className="py-20 bg-surface/40 dark:bg-surface-dark/40 border-t border-accent/20 dark:border-border-dark">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <h2 className="font-serif text-3xl text-text-main dark:text-white mb-6">
              The Art of Dressing
            </h2>
            <p className="text-text-body dark:text-accent-text font-light leading-loose text-sm md:text-base">
              At Gazelle, we believe that style is a personal journey. Our collections are curated 
              with the modern woman in mind—blending timeless elegance with contemporary trends. 
              Each piece is crafted from premium materials, ensuring that you not only look exquisite 
              but feel empowered. Whether you are searching for the perfect evening gown or a 
              sophisticated office ensemble, our range offers something for every facet of your life.
            </p>
          </div>
        </section>

        {/* Newsletter Section */}
        <section className="py-24 bg-soft-bg dark:bg-background-dark">
          <div className="max-w-xl mx-auto px-6 text-center">
            <span className="text-primary text-[10px] font-bold tracking-[0.2em] uppercase block mb-3">
              Gazelle Club
            </span>
            <h2 className="font-serif text-3xl md:text-4xl text-text-main dark:text-white mb-4">
              Unlock Exclusive Privileges
            </h2>
            <p className="text-text-body dark:text-accent-text mb-8 leading-relaxed font-light text-sm">
              Join our list for early access to new arrivals, styling tips, and{' '}
              <span className="text-primary font-medium">10% off your first purchase.</span>
            </p>
            <form className="flex flex-col gap-4 relative">
              <div className="relative">
                <input 
                  type="email"
                  placeholder="Your email address"
                  className="w-full px-6 py-4 bg-white dark:bg-surface-dark border border-gray-100 dark:border-border-dark focus:border-primary focus:ring-0 outline-none transition-all placeholder:text-gray-300 dark:placeholder:text-gray-600 font-light text-center md:text-left shadow-sm rounded-sm text-text-main dark:text-white"
                />
                <button 
                  type="submit"
                  className="absolute right-2 top-2 bottom-2 bg-text-main dark:bg-white hover:bg-primary dark:hover:bg-primary text-white dark:text-text-main dark:hover:text-white px-6 font-bold tracking-widest uppercase text-xs transition-colors rounded-sm shadow-md"
                >
                  Join
                </button>
              </div>
            </form>
            <p className="text-[10px] uppercase tracking-wider text-gray-400 dark:text-gray-600 mt-6">
              Respecting your privacy is our priority.
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />

      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  )
}

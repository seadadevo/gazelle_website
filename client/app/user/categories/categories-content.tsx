'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Search, ArrowRight } from 'lucide-react'
import { SiteHeader } from '@/components/user/site-header'
import { SiteFooter } from '@/components/user/site-footer'
import { cn } from '@/lib/utils'

interface Category {
  _id: string
  name: string
  slug: string
  description?: string
  image?: string
  productsCount?: number
  productCount?: number
}

interface CategoriesContentProps {
  categories: Category[]
}

// Default placeholder images for categories without images
const defaultImages: Record<string, string> = {
  'dresses': 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop',
  'tops': 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=600&h=800&fit=crop',
  'blouses': 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=600&h=800&fit=crop',
  'denim': 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&h=800&fit=crop',
  'jeans': 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&h=800&fit=crop',
  'outerwear': 'https://images.unsplash.com/photo-1544923246-77307dd628b7?w=600&h=800&fit=crop',
  'coats': 'https://images.unsplash.com/photo-1544923246-77307dd628b7?w=600&h=800&fit=crop',
  'jackets': 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&h=800&fit=crop',
  'activewear': 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600&h=800&fit=crop',
  'accessories': 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=600&h=800&fit=crop',
  'footwear': 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&h=800&fit=crop',
  'shoes': 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&h=800&fit=crop',
  'bags': 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&h=800&fit=crop',
  'jewelry': 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&h=800&fit=crop',
  'seasonal': 'https://images.unsplash.com/photo-1483181957632-8bda974cbc91?w=600&h=800&fit=crop',
  'default': 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=800&fit=crop',
}

function getCategoryImage(category: Category): string {
  if (category.image) return category.image
  
  const nameLower = category.name.toLowerCase()
  for (const [key, url] of Object.entries(defaultImages)) {
    if (nameLower.includes(key)) return url
  }
  return defaultImages.default
}

export function CategoriesContent({ categories }: CategoriesContentProps) {
  const [searchQuery, setSearchQuery] = useState('')
  
  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-[#fcf8f8] dark:bg-background-dark flex flex-col">
      <SiteHeader />
      
      <main className="flex-grow">
        <div className="flex flex-col items-center">
          {/* Hero Section */}
          <section className="w-full max-w-[1280px] px-6 py-12 md:py-16 text-center">
            <div className="flex flex-col items-center gap-4 animate-fade-up">
              <h1 className="text-text-main dark:text-white text-4xl md:text-5xl font-black leading-tight tracking-tight">
                Shop by Category
              </h1>
              <p className="text-primary dark:text-primary text-lg font-medium max-w-2xl leading-relaxed">
                Explore our curated collections and find your perfect style for every occasion.
              </p>
            </div>
          </section>

          {/* Search Bar - Mobile */}
          <div className="w-full max-w-[1280px] px-6 pb-8 md:hidden">
            <div className="relative flex h-12 items-center rounded-full bg-white dark:bg-white/10 shadow-sm border border-black/5 dark:border-white/10">
              <Search className="ml-4 size-5 text-primary" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search categories..."
                className="flex-1 bg-transparent px-3 text-sm text-text-main dark:text-white placeholder:text-gray-400 focus:outline-none border-none"
              />
            </div>
          </div>

          {/* Categories Grid */}
          <section className="w-full max-w-[1280px] px-6 pb-20">
            {filteredCategories.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
                {filteredCategories.map((category, index) => (
                  <CategoryCard 
                    key={category._id} 
                    category={category} 
                    index={index}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-20">
                <p className="text-gray-500 dark:text-gray-400 text-lg">
                  {searchQuery 
                    ? `No categories found matching "${searchQuery}"`
                    : 'No categories available at the moment.'
                  }
                </p>
              </div>
            )}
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
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}

// Separate component for category cards with animation
function CategoryCard({ category, index }: { category: Category; index: number }) {
  const productCount = category.productCount || category.productsCount || 0
  const imageUrl = getCategoryImage(category)
  
  return (
    <Link
      href={`/user/category/${category.slug}`}
      className="group flex flex-col gap-4 cursor-pointer animate-fade-up"
      style={{ animationDelay: `${(index % 4) * 100}ms` }}
    >
      {/* Image Container */}
      <div className="relative w-full aspect-[3/4] overflow-hidden rounded-2xl shadow-sm group-hover:shadow-2xl transition-all duration-500">
        <Image
          src={imageUrl}
          alt={category.name}
          fill
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
      </div>
      
      {/* Category Info */}
      <div className="flex flex-col px-1">
        <div className="flex justify-between items-center">
          <h3 className="text-text-main dark:text-white text-xl font-bold tracking-tight group-hover:text-primary transition-colors">
            {category.name}
          </h3>
          <ArrowRight className="size-5 text-gray-300 group-hover:text-primary transition-all transform group-hover:translate-x-1" />
        </div>
        <p className="text-gray-500 text-sm font-medium mt-1">
          {productCount} {productCount === 1 ? 'item' : 'items'}
        </p>
      </div>
    </Link>
  )
}

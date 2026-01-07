'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Heart, ShoppingBag } from 'lucide-react'
import { cn, formatPrice } from '@/lib/utils'

export interface ProductCardProps {
  product: {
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
  variant?: 'default' | 'minimal'
}

export function ProductCard({ product, variant = 'default' }: ProductCardProps) {
  const [isLiked, setIsLiked] = useState(false)
  
  const primaryImage = product.images?.find(img => img.isPrimary) || product.images?.[0]
  const currentPrice = product.discountPrice || product.price
  const hasDiscount = product.discountPrice && product.discountPrice < product.price

  return (
    <div className="group cursor-pointer">
      <Link href={`/user/product/${product.slug || product._id}`}>
        <div className="relative aspect-[3/4.2] overflow-hidden rounded-lg bg-surface dark:bg-surface-dark mb-6">
          <Image
            src={primaryImage?.url || '/placeholder.jpg'}
            alt={primaryImage?.alt || product.title}
            fill
            className="object-cover transition-transform duration-1000 group-hover:scale-105"
          />
          
          {/* Badges */}
          <div className="absolute top-4 left-4 flex flex-col gap-2">
            {product.isNew && (
              <span className="bg-white/90 dark:bg-white backdrop-blur-sm px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-primary shadow-sm rounded-sm">
                New In
              </span>
            )}
            {product.isFeatured && (
              <span className="bg-accent-rose/90 backdrop-blur-sm px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-text-main shadow-sm rounded-sm">
                Best Seller
              </span>
            )}
            {hasDiscount && (
              <span className="bg-primary/90 backdrop-blur-sm px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white shadow-sm rounded-sm">
                Sale
              </span>
            )}
          </div>

          {/* Wishlist Button */}
          <div className="absolute top-4 right-4">
            <button 
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setIsLiked(!isLiked)
              }}
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center transition-colors shadow-sm opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 duration-300",
                isLiked 
                  ? "bg-primary text-white" 
                  : "bg-white/80 dark:bg-surface-dark/80 hover:bg-white dark:hover:bg-surface-dark text-text-main dark:text-white hover:text-primary"
              )}
            >
              <Heart className={cn("size-4", isLiked && "fill-current")} />
            </button>
          </div>

          {/* Quick View Button */}
          <div className="absolute bottom-4 left-4 right-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
            <button 
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
              }}
              className="w-full bg-white/95 dark:bg-surface-dark/95 backdrop-blur-md text-text-main dark:text-white py-3 text-xs font-bold uppercase tracking-[0.15em] hover:bg-primary hover:text-white transition-colors shadow-lg rounded-sm flex items-center justify-center gap-2"
            >
              <ShoppingBag className="size-4" />
              Quick View
            </button>
          </div>
        </div>
      </Link>

      {/* Product Info */}
      <Link href={`/user/product/${product.slug || product._id}`}>
        <div className="flex flex-col text-center">
          <h3 className="font-serif text-lg text-text-main dark:text-white group-hover:text-primary transition-colors duration-300">
            {product.title}
          </h3>
          <div className="flex justify-center items-center gap-2 mt-2">
            {product.category && (
              <>
                <span className="text-text-body dark:text-accent-text font-light text-sm">
                  {product.category.name}
                </span>
                <span className="w-1 h-1 rounded-full bg-accent dark:bg-border-dark" />
              </>
            )}
            <div className="flex items-center gap-2">
              {hasDiscount && (
                <span className="text-text-muted dark:text-accent-text line-through text-xs">
                  {formatPrice(product.price)}
                </span>
              )}
              <span className="font-medium text-primary text-sm">
                {formatPrice(currentPrice)}
              </span>
            </div>
          </div>
          
          {/* Colors */}
          {product.colors && product.colors.length > 0 && variant === 'default' && (
            <div className="flex justify-center gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              {product.colors.slice(0, 3).map((color, index) => (
                <div 
                  key={index}
                  className="w-3 h-3 rounded-full cursor-pointer hover:ring-1 hover:ring-offset-2 hover:ring-gray-200 dark:hover:ring-gray-600 transition-all"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          )}
        </div>
      </Link>
    </div>
  )
}

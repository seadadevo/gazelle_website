'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { 
  X, 
  Minus, 
  Plus, 
  Lock, 
  Truck, 
  ShieldCheck, 
  RefreshCw,
  Clock,
  ShoppingBag,
  ArrowRight
} from 'lucide-react'
import { SiteHeader } from '@/components/user/site-header'
import { SiteFooter } from '@/components/user/site-footer'
import { useCartStore, formatPrice, getShippingCost, getTax } from '@/store/cart-store'
import { cn } from '@/lib/utils'

// Recommendation products (could be fetched from API)
const RECOMMENDATIONS = [
  {
    id: '1',
    title: 'Scarlet Leather Tote',
    price: 295,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&h=533&fit=crop',
    slug: 'scarlet-leather-tote',
  },
  {
    id: '2',
    title: 'Gold Chain Necklace',
    price: 120,
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=533&fit=crop',
    slug: 'gold-chain-necklace',
  },
  {
    id: '3',
    title: 'Noir Stiletto Heels',
    price: 185,
    image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400&h=533&fit=crop',
    slug: 'noir-stiletto-heels',
  },
  {
    id: '4',
    title: 'Printed Silk Scarf',
    price: 85,
    image: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=400&h=533&fit=crop',
    slug: 'printed-silk-scarf',
  },
]

export function CartContent() {
  const { items, removeItem, updateQuantity, getSubtotal, addItem } = useCartStore()
  const [promoCode, setPromoCode] = useState('')
  const [isPromoApplied, setIsPromoApplied] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Handle hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  const subtotal = mounted ? getSubtotal() : 0
  const shipping = getShippingCost(subtotal)
  const tax = getTax(subtotal)
  const total = subtotal + shipping + tax

  const handleApplyPromo = () => {
    if (promoCode.trim()) {
      // In real app, validate promo code with backend
      setIsPromoApplied(true)
    }
  }

  const handleAddRecommendation = (rec: typeof RECOMMENDATIONS[0]) => {
    addItem({
      productId: rec.id,
      title: rec.title,
      slug: rec.slug,
      price: rec.price,
      image: rec.image,
    })
  }

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#fcf8f8] dark:bg-background-dark flex flex-col">
        <SiteHeader />
        <main className="flex-grow flex items-center justify-center">
          <div className="animate-pulse">Loading...</div>
        </main>
        <SiteFooter />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#fcf8f8] dark:bg-background-dark flex flex-col">
      <SiteHeader />
      
      <main className="flex-grow w-full px-4 md:px-10 py-8 md:py-12">
        <div className="mx-auto max-w-[1200px]">
          {/* Page Heading */}
          <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#f3e7e7] dark:border-white/10 pb-6">
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl md:text-4xl font-black leading-tight tracking-tight text-gray-900 dark:text-white">
                Your Shopping Bag
              </h1>
              {items.length > 0 && (
                <p className="text-primary font-medium text-base flex items-center gap-2">
                  <Clock className="size-4" />
                  {items.length} {items.length === 1 ? 'Item' : 'Items'} reserved for 30 minutes
                </p>
              )}
            </div>
            <Link 
              href="/user/home"
              className="text-sm font-semibold underline decoration-2 underline-offset-4 decoration-primary/30 hover:decoration-primary text-gray-600 dark:text-gray-400 hover:text-primary transition-all"
            >
              Continue Shopping
            </Link>
          </div>

          {items.length > 0 ? (
            <div className="flex flex-col lg:flex-row gap-12 relative">
              {/* Left Column: Cart Items */}
              <div className="flex-1 flex flex-col gap-6">
                {items.map((item) => (
                  <CartItemCard
                    key={item._id}
                    item={item}
                    onRemove={() => removeItem(item._id)}
                    onUpdateQuantity={(qty) => updateQuantity(item._id, qty)}
                  />
                ))}
              </div>

              {/* Right Column: Order Summary */}
              <div className="w-full lg:w-[400px] shrink-0">
                <div className="sticky top-24 rounded-xl bg-white dark:bg-surface-dark shadow-lg border border-[#f3e7e7] dark:border-white/5 p-6 md:p-8">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                    Order Summary
                  </h2>

                  {/* Calculations */}
                  <div className="space-y-4 border-b border-[#f3e7e7] dark:border-white/10 pb-6">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatPrice(subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Shipping Estimate</span>
                      <span className={cn(
                        "font-medium",
                        shipping === 0 ? "text-green-600" : "text-gray-900 dark:text-white"
                      )}>
                        {shipping === 0 ? 'Free' : formatPrice(shipping)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Tax</span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {formatPrice(tax)}
                      </span>
                    </div>
                  </div>

                  {/* Coupon */}
                  <div className="py-6 border-b border-[#f3e7e7] dark:border-white/10">
                    <label className="text-sm font-medium text-gray-900 dark:text-white block mb-2">
                      Promo Code
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        placeholder="Enter code"
                        className="flex-1 rounded-lg border border-gray-300 dark:border-white/10 bg-[#fcf8f8] dark:bg-black/20 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 px-3 py-2 focus:ring-primary focus:border-primary focus:outline-none"
                      />
                      <button 
                        onClick={handleApplyPromo}
                        className="px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-bold rounded-lg hover:opacity-90 transition-opacity"
                      >
                        APPLY
                      </button>
                    </div>
                    {isPromoApplied && (
                      <p className="text-green-600 text-sm mt-2">Promo code applied!</p>
                    )}
                  </div>

                  {/* Total */}
                  <div className="pt-6 pb-8">
                    <div className="flex justify-between items-end">
                      <span className="text-lg font-bold text-gray-900 dark:text-white">Total</span>
                      <div className="text-right">
                        <span className="text-3xl font-black text-primary">
                          {formatPrice(total)}
                        </span>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Including VAT</p>
                      </div>
                    </div>
                  </div>

                  {/* Checkout Button */}
                  <Link
                    href="/user/checkout"
                    className="w-full bg-primary hover:bg-primary-hover text-white text-base font-bold py-4 rounded-lg shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
                  >
                    <Lock className="size-5" />
                    PROCEED TO CHECKOUT
                  </Link>

                  {/* Trust Badges */}
                  <div className="mt-6 flex justify-center gap-6 text-gray-400 dark:text-gray-500">
                    <div className="flex flex-col items-center gap-1">
                      <Truck className="size-5" />
                      <span className="text-[10px] uppercase font-bold tracking-wider">Free Ship</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <ShieldCheck className="size-5" />
                      <span className="text-[10px] uppercase font-bold tracking-wider">Secure</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <RefreshCw className="size-5" />
                      <span className="text-[10px] uppercase font-bold tracking-wider">Returns</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Empty Cart State */
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-surface-dark flex items-center justify-center mb-6">
                <ShoppingBag className="size-12 text-gray-400" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Your cart is empty
              </h2>
              <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-md">
                Looks like you haven&apos;t added anything to your cart yet. Start shopping to fill it up!
              </p>
              <Link
                href="/user/home"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-full font-medium hover:bg-primary-hover transition-all shadow-lg shadow-primary/20"
              >
                Start Shopping
                <ArrowRight className="size-4" />
              </Link>
            </div>
          )}

          {/* Recommendations */}
          <div className="mt-20">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
              You Might Also Like
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {RECOMMENDATIONS.map((rec) => (
                <div key={rec.id} className="group cursor-pointer">
                  <Link href={`/user/product/${rec.slug}`}>
                    <div className="relative overflow-hidden rounded-lg aspect-[3/4] mb-3">
                      <Image
                        src={rec.image}
                        alt={rec.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={(e) => {
                            e.preventDefault()
                            handleAddRecommendation(rec)
                          }}
                          className="h-10 w-10 bg-white dark:bg-surface-dark text-primary rounded-full shadow-md flex items-center justify-center hover:bg-primary hover:text-white transition-colors"
                        >
                          <ShoppingBag className="size-5" />
                        </button>
                      </div>
                    </div>
                  </Link>
                  <Link href={`/user/product/${rec.slug}`}>
                    <h4 className="font-bold text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                      {rec.title}
                    </h4>
                  </Link>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{formatPrice(rec.price)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}

// Cart Item Card Component
interface CartItemCardProps {
  item: {
    _id: string
    title: string
    slug?: string
    price: number
    discountPrice?: number
    image: string
    size?: string
    color?: string
    quantity: number
    stockQuantity?: number
    isLowStock?: boolean
  }
  onRemove: () => void
  onUpdateQuantity: (quantity: number) => void
}

function CartItemCard({ item, onRemove, onUpdateQuantity }: CartItemCardProps) {
  const currentPrice = item.discountPrice || item.price
  const totalPrice = currentPrice * item.quantity
  const isLowStock = item.isLowStock || (item.stockQuantity && item.stockQuantity <= 3)

  return (
    <div className="flex flex-col sm:flex-row gap-6 p-4 rounded-xl bg-white dark:bg-surface-dark shadow-sm border border-[#f3e7e7] dark:border-white/5 transition-shadow hover:shadow-md">
      {/* Image */}
      <div className="shrink-0">
        <Link href={`/user/product/${item.slug || item._id}`}>
          <div className="w-full sm:w-[120px] aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden relative">
            <Image
              src={item.image}
              alt={item.title}
              fill
              className="object-cover"
            />
          </div>
        </Link>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col justify-between py-1">
        <div>
          <div className="flex justify-between items-start">
            <Link href={`/user/product/${item.slug || item._id}`}>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white hover:text-primary transition-colors">
                {item.title}
              </h3>
            </Link>
            <button 
              onClick={onRemove}
              className="text-gray-400 hover:text-primary transition-colors p-1"
              aria-label="Remove item"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Stock Status */}
          {isLowStock ? (
            <p className="text-sm text-primary font-medium mt-1 flex items-center gap-1">
              <Clock className="size-4" /> 
              Only {item.stockQuantity || 2} left!
            </p>
          ) : (
            <p className="text-sm text-green-600 dark:text-green-400 font-medium mt-1">
              In Stock
            </p>
          )}

          {/* Variants */}
          <div className="mt-2 space-y-1 text-sm text-gray-500 dark:text-gray-400">
            {item.size && (
              <p>Size: <span className="text-gray-900 dark:text-white font-medium">{item.size}</span></p>
            )}
            {item.color && (
              <p>Color: <span className="text-gray-900 dark:text-white font-medium">{item.color}</span></p>
            )}
          </div>
        </div>

        {/* Quantity & Price */}
        <div className="flex justify-between items-center mt-4 sm:mt-0">
          {/* Quantity Controls */}
          <div className="flex items-center rounded-lg border border-[#f3e7e7] dark:border-white/10 bg-[#fcf8f8] dark:bg-black/20">
            <button 
              onClick={() => onUpdateQuantity(item.quantity - 1)}
              disabled={item.quantity <= 1}
              className="w-8 h-8 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 rounded-l-lg transition-colors text-gray-600 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Minus className="size-4" />
            </button>
            <input
              type="number"
              value={item.quantity}
              onChange={(e) => {
                const val = parseInt(e.target.value)
                if (!isNaN(val) && val >= 1) {
                  onUpdateQuantity(val)
                }
              }}
              className="w-10 text-center bg-transparent border-none p-0 text-sm font-medium focus:ring-0 text-gray-900 dark:text-white appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              min="1"
            />
            <button 
              onClick={() => onUpdateQuantity(item.quantity + 1)}
              className="w-8 h-8 flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 rounded-r-lg transition-colors text-gray-600 dark:text-gray-300"
            >
              <Plus className="size-4" />
            </button>
          </div>

          {/* Price */}
          <div className="text-right">
            <p className="text-lg font-bold text-gray-900 dark:text-white">
              {formatPrice(totalPrice)}
            </p>
            {item.quantity > 1 && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {formatPrice(currentPrice)} each
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

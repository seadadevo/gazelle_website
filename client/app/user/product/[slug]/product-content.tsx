'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { 
  Star, 
  StarHalf, 
  Heart, 
  ShoppingBag, 
  Shield, 
  Truck, 
  RotateCcw,
  ChevronDown,
  Ruler
} from 'lucide-react'
import { SiteHeader } from '@/components/user/site-header'
import { SiteFooter } from '@/components/user/site-footer'
import { cn, formatPrice } from '@/lib/utils'
import { useCartStore } from '@/store/cart-store'

// Types
interface ProductImage {
  url: string
  alt?: string
  isPrimary?: boolean
}

interface Product {
  _id: string
  title: string
  slug?: string
  description: string
  shortDescription?: string
  price: number
  discountPrice?: number
  category?: { _id: string; name: string; slug?: string }
  collection?: { _id: string; name: string; slug?: string }
  images: ProductImage[]
  sizes?: string[]
  colors?: string[]
  stockQuantity?: number
  material?: string
  careInstructions?: string
  averageRating?: number
  reviewCount?: number
  isOnSale?: boolean
  isLowStock?: boolean
  isOutOfStock?: boolean
}

interface RelatedProduct {
  _id: string
  title: string
  slug?: string
  price: number
  discountPrice?: number
  images: ProductImage[]
}

interface ProductDetailContentProps {
  product: Product
  relatedProducts: RelatedProduct[]
}

// Color mapping for display
const COLOR_MAP: Record<string, string> = {
  'ruby red': '#70080a',
  'red': '#70080a',
  'black': '#1a1a1a',
  'midnight black': '#1a1a1a',
  'emerald green': '#0f3d2e',
  'green': '#0f3d2e',
  'navy': '#1e3a5f',
  'white': '#ffffff',
  'cream': '#f5f5dc',
  'pink': '#d4a5a5',
  'burgundy': '#800020',
  'gold': '#d4af37',
  'silver': '#c0c0c0',
}

function getColorHex(colorName: string): string {
  return COLOR_MAP[colorName.toLowerCase()] || '#888888'
}

function renderStars(rating: number) {
  const stars = []
  const fullStars = Math.floor(rating)
  const hasHalf = rating % 1 >= 0.5

  for (let i = 0; i < fullStars; i++) {
    stars.push(<Star key={`full-${i}`} className="size-4 fill-primary text-primary" />)
  }
  if (hasHalf) {
    stars.push(<StarHalf key="half" className="size-4 fill-primary text-primary" />)
  }
  for (let i = stars.length; i < 5; i++) {
    stars.push(<Star key={`empty-${i}`} className="size-4 text-gray-300 dark:text-gray-600" />)
  }
  return stars
}

export function ProductDetailContent({ product, relatedProducts }: ProductDetailContentProps) {
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [selectedColor, setSelectedColor] = useState<string | null>(
    product.colors?.[0] || null
  )
  const [openAccordion, setOpenAccordion] = useState<string>('description')
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const addItem = useCartStore((state) => state.addItem)

  const currentPrice = product.discountPrice || product.price
  const primaryImage = product.images?.find(img => img.isPrimary) || product.images?.[0]

  const handleAddToCart = () => {
    if (product.isOutOfStock) return
    
    setIsAdding(true)
    
    addItem({
      productId: product._id,
      title: product.title,
      slug: product.slug,
      price: product.price,
      discountPrice: product.discountPrice,
      image: primaryImage?.url || '/placeholder.jpg',
      size: selectedSize || undefined,
      color: selectedColor || undefined,
      stockQuantity: product.stockQuantity,
      isLowStock: product.isLowStock,
    })
    
    // Brief animation feedback
    setTimeout(() => setIsAdding(false), 500)
  }

  return (
    <div className="min-h-screen bg-[#fbf9f6] dark:bg-background-dark flex flex-col">
      <SiteHeader />
      
      <main className="flex-grow w-full max-w-[1440px] mx-auto px-4 md:px-6 py-6 md:py-10">
        {/* Breadcrumbs */}
        <Breadcrumbs product={product} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
          {/* Product Images */}
          <ProductGallery 
            images={product.images}
            selectedImage={selectedImage}
            onSelectImage={setSelectedImage}
            primaryImage={primaryImage}
          />

          {/* Product Details */}
          <div className="lg:col-span-5 xl:col-span-4 relative">
            <div className="lg:sticky lg:top-28 flex flex-col gap-8 pb-24 lg:pb-0">
              {/* Title & Price */}
              <ProductInfo 
                product={product}
                currentPrice={currentPrice}
              />

              {/* Options */}
              <ProductOptions
                product={product}
                selectedSize={selectedSize}
                selectedColor={selectedColor}
                onSelectSize={setSelectedSize}
                onSelectColor={setSelectedColor}
              />

              {/* Add to Cart - Desktop */}
              <AddToCartSection
                product={product}
                currentPrice={currentPrice}
                isWishlisted={isWishlisted}
                onToggleWishlist={() => setIsWishlisted(!isWishlisted)}
                onAddToCart={handleAddToCart}
                isAdding={isAdding}
              />

              {/* Features */}
              <ProductFeatures />

              {/* Accordion */}
              <ProductAccordion
                product={product}
                openAccordion={openAccordion}
                onToggleAccordion={setOpenAccordion}
              />
            </div>
          </div>
        </div>

        {/* Mobile Add to Cart */}
        <MobileAddToCart 
          product={product} 
          currentPrice={currentPrice}
          onAddToCart={handleAddToCart}
          isAdding={isAdding}
        />

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <RelatedProductsSection products={relatedProducts} />
        )}
      </main>

      <SiteFooter />
    </div>
  )
}

// Sub-components
function Breadcrumbs({ product }: { product: Product }) {
  return (
    <nav className="hidden md:flex flex-wrap items-center gap-2 mb-8 text-xs font-medium tracking-wide uppercase text-gray-500 dark:text-gray-400">
      <Link href="/user/home" className="hover:text-primary transition-colors">
        Home
      </Link>
      <span className="text-gray-300 dark:text-gray-600">/</span>
      {product.category && (
        <>
          <Link 
            href={`/user/category/${product.category.slug}`}
            className="hover:text-primary transition-colors"
          >
            {product.category.name}
          </Link>
          <span className="text-gray-300 dark:text-gray-600">/</span>
        </>
      )}
      <span className="text-gray-900 dark:text-white">{product.title}</span>
    </nav>
  )
}

function ProductGallery({ 
  images, 
  selectedImage, 
  onSelectImage,
  primaryImage 
}: { 
  images: ProductImage[]
  selectedImage: number
  onSelectImage: (index: number) => void
  primaryImage?: ProductImage
}) {
  return (
    <div className="lg:col-span-7 xl:col-span-8">
      <div className="flex flex-col-reverse md:flex-row gap-4 lg:gap-6">
        {/* Thumbnails */}
        <div className="flex md:flex-col gap-3 md:gap-4 overflow-x-auto md:overflow-y-auto no-scrollbar w-full md:w-20 lg:w-24 shrink-0 justify-start pb-1 md:pb-0">
          {images?.map((image, index) => (
            <button
              key={index}
              onClick={() => onSelectImage(index)}
              className={cn(
                "relative aspect-[3/4] w-20 md:w-full rounded-lg overflow-hidden flex-shrink-0 cursor-pointer transition-all shadow-sm group",
                selectedImage === index 
                  ? "ring-2 ring-primary ring-offset-2 ring-offset-[#fbf9f6] dark:ring-offset-background-dark" 
                  : "border border-transparent hover:border-primary/50 opacity-70 hover:opacity-100"
              )}
            >
              <Image
                src={image.url}
                alt={image.alt || ''}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </button>
          ))}
        </div>

        {/* Main Image */}
        <div className="flex-1 w-full min-w-0">
          <div className="w-full aspect-[3/4] bg-white dark:bg-surface-dark rounded-xl overflow-hidden relative group shadow-[0_10px_40px_-10px_rgba(0,0,0,0.05)]">
            <div className="md:hidden absolute right-4 top-4 z-10 bg-white/50 dark:bg-black/30 backdrop-blur rounded-full px-3 py-1 text-[10px] text-gray-900 dark:text-white font-bold uppercase tracking-wider shadow-sm pointer-events-none">
              Swipe
            </div>
            <Image
              src={images?.[selectedImage]?.url || primaryImage?.url || '/placeholder.jpg'}
              alt={images?.[selectedImage]?.alt || ''}
              fill
              className="object-cover hover:scale-105 transition-transform duration-1000 ease-out cursor-zoom-in"
              priority
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function ProductInfo({ product, currentPrice }: { product: Product; currentPrice: number }) {
  return (
    <div className="space-y-4 border-b border-gray-200 dark:border-border-dark pb-6">
      <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-medium leading-tight text-gray-900 dark:text-white">
        {product.title}
      </h1>
      
      <div className="flex items-center justify-between">
        <div className="flex items-baseline gap-3">
          <span className="text-2xl md:text-3xl font-serif text-primary">
            {formatPrice(currentPrice)}
          </span>
          {product.discountPrice && (
            <span className="text-sm text-gray-500 dark:text-gray-400 line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>
        
        {(product.reviewCount ?? 0) > 0 && (
          <button className="group flex items-center gap-1.5 hover:bg-gray-100 dark:hover:bg-surface-dark px-2 py-1 rounded-full transition-colors">
            <div className="flex text-primary">
              {renderStars(product.averageRating || 0)}
            </div>
            <span className="text-xs font-semibold text-gray-900 dark:text-white underline decoration-gray-300 dark:decoration-gray-600 underline-offset-2 group-hover:text-primary">
              {product.reviewCount} Reviews
            </span>
          </button>
        )}
      </div>

      <p className="text-gray-500 dark:text-gray-400 font-light leading-relaxed text-sm md:text-base">
        {product.shortDescription || product.description?.substring(0, 200)}
      </p>
    </div>
  )
}

function ProductOptions({ 
  product, 
  selectedSize, 
  selectedColor, 
  onSelectSize, 
  onSelectColor 
}: {
  product: Product
  selectedSize: string | null
  selectedColor: string | null
  onSelectSize: (size: string) => void
  onSelectColor: (color: string) => void
}) {
  return (
    <div className="space-y-6">
      {/* Colors */}
      {product.colors && product.colors.length > 0 && (
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-gray-900 dark:text-white">
            Color: <span className="text-gray-500 dark:text-gray-400 font-normal capitalize">{selectedColor}</span>
          </span>
          <div className="flex gap-4">
            {product.colors.map((color) => (
              <button
                key={color}
                onClick={() => onSelectColor(color)}
                aria-label={color}
                className={cn(
                  "w-12 h-12 rounded-full shadow-sm transition-all hover:scale-105 active:scale-95",
                  selectedColor === color 
                    ? "ring-2 ring-offset-2 ring-primary ring-offset-[#fbf9f6] dark:ring-offset-background-dark" 
                    : "ring-1 ring-gray-200 dark:ring-gray-600 hover:ring-2 hover:ring-offset-2"
                )}
                style={{ backgroundColor: getColorHex(color) }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Sizes */}
      {product.sizes && product.sizes.length > 0 && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-900 dark:text-white">
              Size
            </span>
            <button className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 hover:text-primary transition-colors group">
              <Ruler className="size-4" />
              <span className="underline decoration-transparent group-hover:decoration-primary underline-offset-4 transition-all">
                Size Guide
              </span>
            </button>
          </div>
          <div className="grid grid-cols-5 gap-3">
            {product.sizes.map((size) => (
              <button
                key={size}
                onClick={() => onSelectSize(size)}
                className={cn(
                  "h-12 rounded-lg text-sm font-medium transition-colors",
                  selectedSize === size 
                    ? "bg-gray-900 dark:bg-white text-white dark:text-gray-900 border border-gray-900 dark:border-white shadow-lg" 
                    : "border border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:border-gray-900 dark:hover:border-white hover:text-gray-900 dark:hover:text-white"
                )}
              >
                {size}
              </button>
            ))}
          </div>
          {product.isLowStock && (
            <p className="text-xs text-primary mt-1 font-medium">
              Only {product.stockQuantity} left{selectedSize ? ` in size ${selectedSize}` : ''}
            </p>
          )}
        </div>
      )}
    </div>
  )
}

function AddToCartSection({ 
  product, 
  currentPrice, 
  isWishlisted, 
  onToggleWishlist,
  onAddToCart,
  isAdding
}: {
  product: Product
  currentPrice: number
  isWishlisted: boolean
  onToggleWishlist: () => void
  onAddToCart: () => void
  isAdding?: boolean
}) {
  return (
    <div className="hidden lg:flex flex-col gap-4 pt-4">
      <div className="flex gap-4">
        <button 
          onClick={onAddToCart}
          className={cn(
            "flex-1 bg-primary hover:bg-primary-hover text-white h-14 rounded-full font-bold text-sm uppercase tracking-widest shadow-xl shadow-primary/20 transition-all transform hover:-translate-y-0.5 active:scale-[0.98] flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed",
            isAdding && "scale-95"
          )}
          disabled={product.isOutOfStock || isAdding}
        >
          <span>{product.isOutOfStock ? 'Out of Stock' : isAdding ? 'Added!' : 'Add to Cart'}</span>
          {!product.isOutOfStock && !isAdding && (
            <>
              <span className="w-px h-4 bg-white/20" />
              <span>{formatPrice(currentPrice)}</span>
            </>
          )}
        </button>
        <button 
          onClick={onToggleWishlist}
          className={cn(
            "w-14 h-14 rounded-full border flex items-center justify-center transition-all shadow-sm",
            isWishlisted 
              ? "bg-primary border-primary text-white" 
              : "border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white hover:border-primary hover:text-primary hover:bg-white dark:hover:bg-transparent"
          )}
        >
          <Heart className={cn("size-5", isWishlisted && "fill-current")} />
        </button>
      </div>
      
      <div className="flex flex-col gap-2 text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
        <p className="flex items-center justify-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
          Free returns within 14 days
        </p>
        <p>Cash on delivery available</p>
      </div>
    </div>
  )
}

function ProductFeatures() {
  const features = [
    { icon: Shield, label: 'Secure Payment' },
    { icon: Truck, label: 'Fast Delivery' },
    { icon: RotateCcw, label: 'Easy Returns' },
  ]

  return (
    <div className="grid grid-cols-3 gap-2 py-6 border-t border-b border-gray-200 dark:border-border-dark">
      {features.map((feature, index) => (
        <div 
          key={feature.label}
          className={cn(
            "flex flex-col items-center text-center gap-2",
            index === 1 && "border-l border-r border-gray-200 dark:border-border-dark"
          )}
        >
          <feature.icon className="size-6 text-gray-500 dark:text-gray-400" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            {feature.label}
          </span>
        </div>
      ))}
    </div>
  )
}

function ProductAccordion({ 
  product, 
  openAccordion, 
  onToggleAccordion 
}: {
  product: Product
  openAccordion: string
  onToggleAccordion: (key: string) => void
}) {
  const sections = [
    {
      key: 'description',
      title: 'Description',
      content: product.description,
    },
    ...(product.material || product.careInstructions ? [{
      key: 'fabric',
      title: 'Fabric & Care',
      content: [
        product.material && `Material: ${product.material}`,
        product.careInstructions,
      ].filter(Boolean).join('\n\n'),
    }] : []),
    {
      key: 'shipping',
      title: 'Shipping & Returns',
      content: 'Free standard shipping on all orders over $300.\n\nReturns accepted within 14 days of delivery. Items must be unworn and in original condition with tags attached.',
    },
  ]

  return (
    <div className="space-y-0">
      {sections.map((section) => (
        <details 
          key={section.key}
          className="group border-b border-gray-200 dark:border-border-dark"
          open={openAccordion === section.key}
          onClick={(e) => {
            e.preventDefault()
            onToggleAccordion(openAccordion === section.key ? '' : section.key)
          }}
        >
          <summary className="flex items-center justify-between cursor-pointer py-5 text-gray-900 dark:text-white hover:text-primary transition-colors">
            <span className="font-serif font-medium text-lg">{section.title}</span>
            <ChevronDown className={cn(
              "size-5 text-gray-300 dark:text-gray-600 transition-transform duration-300",
              openAccordion === section.key && "rotate-180"
            )} />
          </summary>
          {openAccordion === section.key && (
            <div className="pb-6 text-gray-500 dark:text-gray-400 text-sm leading-relaxed whitespace-pre-line">
              {section.content}
            </div>
          )}
        </details>
      ))}
    </div>
  )
}

function MobileAddToCart({ 
  product, 
  currentPrice,
  onAddToCart,
  isAdding
}: { 
  product: Product
  currentPrice: number
  onAddToCart: () => void
  isAdding?: boolean
}) {
  return (
    <div className="fixed bottom-0 left-0 right-0 p-4 bg-white dark:bg-surface-dark border-t border-gray-200 dark:border-border-dark shadow-[0_-5px_20px_rgba(0,0,0,0.05)] z-50 lg:hidden flex gap-3 items-center">
      <div className="flex flex-col">
        <span className="text-xs text-gray-500 dark:text-gray-400">Total</span>
        <span className="text-lg font-bold text-primary">{formatPrice(currentPrice)}</span>
      </div>
      <button 
        onClick={onAddToCart}
        className={cn(
          "flex-1 bg-primary text-white h-12 rounded-full font-bold text-sm uppercase tracking-widest shadow-lg active:scale-95 transition-transform flex items-center justify-center disabled:opacity-50",
          isAdding && "scale-95"
        )}
        disabled={product.isOutOfStock || isAdding}
      >
        {product.isOutOfStock ? 'Out of Stock' : isAdding ? 'Added!' : 'Add to Cart'}
      </button>
    </div>
  )
}

function RelatedProductsSection({ products }: { products: RelatedProduct[] }) {
  return (
    <section className="mt-24 mb-12 border-t border-gray-200 dark:border-border-dark pt-16">
      <div className="flex items-end justify-between mb-8">
        <div>
          <span className="text-primary text-xs font-bold uppercase tracking-widest mb-2 block">
            Curated For You
          </span>
          <h3 className="font-serif text-3xl text-gray-900 dark:text-white font-medium">
            Complete The Look
          </h3>
        </div>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
        {products.map((item) => {
          const itemImage = item.images?.find(img => img.isPrimary) || item.images?.[0]
          const itemPrice = item.discountPrice || item.price
          
          return (
            <Link 
              key={item._id}
              href={`/user/product/${item.slug || item._id}`}
              className="group cursor-pointer"
            >
              <div className="relative aspect-[3/4] overflow-hidden rounded-lg mb-4 bg-white dark:bg-surface-dark shadow-sm">
                <Image
                  src={itemImage?.url || '/placeholder.jpg'}
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-500" />
                <button className="absolute bottom-3 right-3 bg-white dark:bg-surface-dark text-gray-900 dark:text-white p-2 rounded-full hover:bg-primary hover:text-white transition-all opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 duration-300 shadow-md">
                  <ShoppingBag className="size-5" />
                </button>
              </div>
              <div>
                <h4 className="font-serif text-gray-900 dark:text-white text-lg mb-1 group-hover:text-primary transition-colors">
                  {item.title}
                </h4>
                <div className="flex items-center gap-2">
                  <p className="text-gray-500 dark:text-gray-400 text-sm">
                    {formatPrice(itemPrice)}
                  </p>
                  {item.discountPrice && (
                    <p className="text-gray-400 dark:text-gray-500 text-xs line-through">
                      {formatPrice(item.price)}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

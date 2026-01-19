'use client'

import { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { 
  ArrowRight, 
  Heart, 
  ShoppingBag, 
  Star, 
  Truck, 
  CreditCard, 
  RotateCcw, 
  Shield,
  ChevronLeft,
  ChevronRight,
  Quote,
  Play,
  Sparkles
} from 'lucide-react'
import { SiteHeader } from '@/components/user/site-header'
import { SiteFooter } from '@/components/user/site-footer'
import { cn } from '@/lib/utils'

// Types
interface Category {
  _id: string
  name: string
  slug: string
  description?: string
  image?: string
  isActive: boolean
}

interface Collection {
  _id: string
  name: string
  slug: string
  description?: string
  image?: string
  season: string
  year: number
  isActive: boolean
  isFeatured: boolean
  productCount?: number
}

interface Product {
  id: string
  name: string
  price: number
  originalPrice?: number
  image: string
  isNew?: boolean
  isBestseller?: boolean
  rating: number
  reviews: number
}

// Default category images for fallback
const defaultCategoryImages = [
  'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=1983&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?q=80&w=1974&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=1980&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1935&auto=format&fit=crop',
]

// Default collection images for fallback
const defaultCollectionImages = [
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&h=1000&fit=crop',
  'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&h=1000&fit=crop',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&h=1000&fit=crop',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=1000&fit=crop',
]

// Mock product data - In production, this would come from your API
const newCollectionProducts: Product[] = [
  {
    id: '1',
    name: 'Silk Evening Gown',
    price: 1299,
    originalPrice: 1599,
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=500&fit=crop',
    isNew: true,
    rating: 4.9,
    reviews: 128,
  },
  {
    id: '2',
    name: 'Cashmere Blazer',
    price: 899,
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400&h=500&fit=crop',
    isNew: true,
    rating: 4.8,
    reviews: 89,
  },
  {
    id: '3',
    name: 'Designer Handbag',
    price: 2450,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&h=500&fit=crop',
    isBestseller: true,
    rating: 5.0,
    reviews: 256,
  },
  {
    id: '4',
    name: 'Tailored Trousers',
    price: 459,
    originalPrice: 599,
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400&h=500&fit=crop',
    rating: 4.7,
    reviews: 67,
  },
]

const mostLovedProducts: Product[] = [
  {
    id: '5',
    name: 'Vintage Pearl Necklace',
    price: 899,
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=500&fit=crop',
    rating: 4.9,
    reviews: 312,
  },
  {
    id: '6',
    name: 'Italian Leather Boots',
    price: 1150,
    originalPrice: 1400,
    image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=400&h=500&fit=crop',
    isBestseller: true,
    rating: 4.8,
    reviews: 189,
  },
  {
    id: '7',
    name: 'Wool Blend Coat',
    price: 1890,
    image: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=400&h=500&fit=crop',
    isNew: true,
    rating: 4.9,
    reviews: 156,
  },
  {
    id: '8',
    name: 'Silk Scarf Collection',
    price: 320,
    image: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=400&h=500&fit=crop',
    rating: 4.7,
    reviews: 234,
  },
]

const testimonials = [
  {
    id: '1',
    name: 'Sophia Laurent',
    role: 'Fashion Editor',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    content: 'Gazelle has completely transformed my wardrobe. The quality is exceptional, and every piece feels like a timeless investment.',
    rating: 5,
  },
  {
    id: '2',
    name: 'Emma Richardson',
    role: 'Interior Designer',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    content: "I've never experienced such attention to detail. From packaging to the garments themselves, everything speaks luxury.",
    rating: 5,
  },
  {
    id: '3',
    name: 'Isabella Chen',
    role: 'Creative Director',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
    content: 'Finally found a brand that understands modern elegance. Their pieces are versatile and always get compliments.',
    rating: 5,
  },
]

const instagramPosts = [
  'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=300&h=300&fit=crop',
  'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=300&h=300&fit=crop',
]

const features = [
  {
    icon: Truck,
    title: 'Free Shipping',
    description: 'Complimentary shipping on orders over $500',
  },
  {
    icon: CreditCard,
    title: 'Secure Payment',
    description: 'Your payment information is always protected',
  },
  {
    icon: RotateCcw,
    title: 'Easy Returns',
    description: '30-day hassle-free return policy',
  },
  {
    icon: Shield,
    title: 'Authenticity Guaranteed',
    description: 'Every piece verified for authenticity',
  },
]

// Custom hook for scroll animations
function useScrollAnimation() {
  const ref = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.1, rootMargin: '50px' }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [])

  return { ref, isVisible }
}

// Animated section wrapper
function AnimatedSection({ 
  children, 
  className,
  delay = 0 
}: { 
  children: React.ReactNode
  className?: string
  delay?: number 
}) {
  const { ref, isVisible } = useScrollAnimation()

  return (
    <div
      ref={ref}
      className={cn(
        'transition-all duration-700 ease-out',
        isVisible 
          ? 'opacity-100 translate-y-0' 
          : 'opacity-0 translate-y-10',
        className
      )}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

function ProductCard({ product }: { product: Product }) {
  const [isHovered, setIsHovered] = useState(false)
  const [isLiked, setIsLiked] = useState(false)

  return (
    <div 
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image Container */}
      <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-surface dark:bg-surface-dark mb-4">
        <Image
          src={product.image}
          alt={product.name}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        
        {/* Badges */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          {product.isNew && (
            <span className="bg-text-main dark:bg-white text-white dark:text-text-main text-xs font-medium px-3 py-1 rounded-full">
              New
            </span>
          )}
          {product.isBestseller && (
            <span className="bg-primary text-white text-xs font-medium px-3 py-1 rounded-full">
              Bestseller
            </span>
          )}
          {product.originalPrice && (
            <span className="bg-accent-rose text-primary text-xs font-medium px-3 py-1 rounded-full">
              Sale
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button 
          onClick={() => setIsLiked(!isLiked)}
          className={cn(
            "absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300",
            isLiked 
              ? "bg-primary text-white" 
              : "bg-white/90 dark:bg-surface-dark/90 text-text-main dark:text-white hover:bg-white dark:hover:bg-surface-dark hover:text-primary"
          )}
        >
          <Heart className={cn("size-5", isLiked && "fill-current")} />
        </button>

        {/* Quick Add Button */}
        <div 
          className={cn(
            "absolute bottom-0 left-0 right-0 p-4 transition-all duration-300",
            isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}
        >
          <button className="w-full bg-text-main dark:bg-white hover:bg-primary dark:hover:bg-primary text-white dark:text-text-main dark:hover:text-white py-3 rounded-full font-medium flex items-center justify-center gap-2 transition-colors">
            <ShoppingBag className="size-5" />
            Add to Bag
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div>
        <div className="flex items-center gap-1 mb-2">
          <Star className="size-4 fill-primary text-primary" />
          <span className="text-sm font-medium text-text-main dark:text-white">{product.rating}</span>
          <span className="text-sm text-text-muted dark:text-accent-text">({product.reviews})</span>
        </div>
        <h3 className="font-medium text-text-main dark:text-white mb-1 group-hover:text-primary transition-colors">
          {product.name}
        </h3>
        <div className="flex items-center gap-2">
          <span className="font-semibold text-text-main dark:text-white">${product.price}</span>
          {product.originalPrice && (
            <span className="text-sm text-text-muted dark:text-accent-text line-through">${product.originalPrice}</span>
          )}
        </div>
      </div>
    </div>
  )
}

export default function UserHomePage() {
  const [currentTestimonial, setCurrentTestimonial] = useState(0)
  const [categories, setCategories] = useState<Category[]>([])
  const [collections, setCollections] = useState<Collection[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
        
        // Fetch categories and collections in parallel
        const [categoriesRes, collectionsRes] = await Promise.all([
          fetch(`${apiUrl}/categories`),
          fetch(`${apiUrl}/collections`)
        ])

        const categoriesData = await categoriesRes.json()
        const collectionsData = await collectionsRes.json()

        if (categoriesData.data?.categories) {
          const activeCategories = categoriesData.data.categories.filter(
            (cat: Category) => cat.isActive
          ).slice(0, 4) // Limit to 4 categories for display
          setCategories(activeCategories)
        }

        if (collectionsData.data?.collections) {
          const activeCollections = collectionsData.data.collections.filter(
            (col: Collection) => col.isActive
          ).slice(0, 3) // Limit to 3 collections for display
          setCollections(activeCollections)
        }
      } catch (error) {
        console.error('Failed to fetch data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const nextTestimonial = () => {
    setCurrentTestimonial((prev) => (prev + 1) % testimonials.length)
  }

  const prevTestimonial = () => {
    setCurrentTestimonial((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  const getCategoryImage = (category: Category, index: number) => {
    if (category.image) return category.image
    return defaultCategoryImages[index % defaultCategoryImages.length]
  }

  const getCollectionImage = (collection: Collection, index: number) => {
    if (collection.image) return collection.image
    return defaultCollectionImages[index % defaultCollectionImages.length]
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark relative text-text-main dark:text-white">
      {/* Background Glow Effect */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/5 dark:bg-primary/10 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-primary/10 dark:bg-primary/15 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-0 w-[400px] h-[400px] bg-primary-soft/10 dark:bg-primary/10 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10">
        <SiteHeader />

        {/* Hero Section */}
        <section className="relative min-h-[90vh] flex items-center overflow-hidden">
          {/* Background Image */}
          <div className="absolute inset-0">
            <Image
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&h=1080&fit=crop"
              alt="Hero"
              fill
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
          </div>

          {/* Hero Content */}
          <div className="relative max-w-[1400px] mx-auto px-6 lg:px-12 py-20">
            <div className="max-w-2xl">
              <span className="inline-block text-primary font-medium tracking-widest uppercase text-sm mb-6 animate-fade-up">
                Spring Collection 2025
              </span>
              <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl text-white leading-tight mb-6 animate-fade-up" style={{ animationDelay: '100ms' }}>
                Elegance in Every Detail
              </h1>
              <p className="text-gray-300 text-lg md:text-xl mb-10 max-w-lg animate-fade-up" style={{ animationDelay: '200ms' }}>
                Discover our curated collection of timeless pieces designed for the modern woman.
              </p>
              <div className="flex flex-wrap gap-4 animate-fade-up" style={{ animationDelay: '300ms' }}>
                <Link 
                  href="/user/shop"
                  className="bg-primary hover:bg-primary-soft text-white px-8 py-4 rounded-full font-medium inline-flex items-center gap-2 transition-colors group"
                >
                  Shop Collection
                  <ArrowRight className="size-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link 
                  href="/user/lookbook"
                  className="bg-white/10 hover:bg-white/20 text-white px-8 py-4 rounded-full font-medium inline-flex items-center gap-2 backdrop-blur-sm transition-colors"
                >
                  <Play className="size-5" />
                  Watch Lookbook
                </Link>
              </div>
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
            <div className="w-8 h-12 rounded-full border-2 border-white/30 flex items-start justify-center pt-2">
              <div className="w-1 h-3 bg-white/50 rounded-full" />
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="py-20 lg:py-28">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
            <AnimatedSection>
              <div className="text-center mb-14">
                <h2 className="font-serif text-3xl lg:text-4xl text-text-main dark:text-white mb-4">
                  Shop by Category
                </h2>
                <p className="text-text-body dark:text-accent-text max-w-lg mx-auto">
                  Explore our thoughtfully curated collections for every occasion
                </p>
              </div>
            </AnimatedSection>

            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="aspect-[3/4] rounded-2xl bg-surface dark:bg-surface-dark animate-pulse" />
                ))}
              </div>
            ) : categories.length > 0 ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {categories.map((category, index) => (
                  <AnimatedSection key={category._id} delay={index * 100}>
                    <Link 
                      href={`/user/category/${category.slug}`}
                      className="group relative aspect-[3/4] rounded-2xl overflow-hidden block"
                    >
                      <Image
                        src={getCategoryImage(category, index)}
                        alt={category.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-6">
                        <h3 className="font-serif text-xl lg:text-2xl text-white mb-1">{category.name}</h3>
                        <span className="text-white/80 text-sm group-hover:text-primary transition-colors">
                          Shop Now →
                        </span>
                      </div>
                    </Link>
                  </AnimatedSection>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Sparkles className="size-12 text-primary/50 mx-auto mb-4" />
                <p className="text-text-muted dark:text-accent-text">Categories coming soon</p>
              </div>
            )}
          </div>
        </section>

        {/* Collections Section */}
        <section className="py-20 lg:py-28 bg-surface/50 dark:bg-surface-dark/50 backdrop-blur-sm">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
            <AnimatedSection>
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
                <div>
                  <span className="text-primary font-medium tracking-widest uppercase text-sm mb-3 block">
                    Seasonal Collections
                  </span>
                  <h2 className="font-serif text-3xl lg:text-4xl text-text-main dark:text-white">
                    Our Collections
                  </h2>
                </div>
                <Link 
                  href="/user/collections"
                  className="text-text-main dark:text-white hover:text-primary font-medium inline-flex items-center gap-2 transition-colors group"
                >
                  View All
                  <ArrowRight className="size-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </AnimatedSection>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="aspect-[3/4] rounded-2xl bg-surface dark:bg-surface-dark animate-pulse" />
                ))}
              </div>
            ) : collections.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
                {collections.map((collection, index) => (
                  <AnimatedSection key={collection._id} delay={index * 150}>
                    <Link 
                      href={`/user/collection/${collection.slug}`}
                      className="group relative aspect-[3/4] rounded-2xl overflow-hidden block"
                    >
                      <Image
                        src={getCollectionImage(collection, index)}
                        alt={collection.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-6 lg:p-8">
                        <span className="text-primary text-sm font-medium uppercase tracking-wider mb-2 block">
                          {collection.season} {collection.year}
                        </span>
                        <h3 className="font-serif text-2xl lg:text-3xl text-white mb-2">{collection.name}</h3>
                        {collection.description && (
                          <p className="text-white/70 text-sm line-clamp-2 mb-4">{collection.description}</p>
                        )}
                        <span className="inline-flex items-center gap-2 text-white text-sm font-medium group-hover:text-primary transition-colors">
                          Explore Collection
                          <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
                        </span>
                      </div>
                    </Link>
                  </AnimatedSection>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Sparkles className="size-12 text-primary/50 mx-auto mb-4" />
                <p className="text-text-muted dark:text-accent-text">Collections coming soon</p>
              </div>
            )}
          </div>
        </section>

        {/* New Collection Section */}
        <section className="py-20 lg:py-28">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
            <AnimatedSection>
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
                <div>
                  <span className="text-primary font-medium tracking-widest uppercase text-sm mb-3 block">
                    Just Arrived
                  </span>
                  <h2 className="font-serif text-3xl lg:text-4xl text-text-main dark:text-white">
                    New Collection
                  </h2>
                </div>
                <Link 
                  href="/user/shop/new"
                  className="text-text-main dark:text-white hover:text-primary font-medium inline-flex items-center gap-2 transition-colors group"
                >
                  View All
                  <ArrowRight className="size-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </AnimatedSection>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {newCollectionProducts.map((product, index) => (
                <AnimatedSection key={product.id} delay={index * 100}>
                  <ProductCard product={product} />
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>

        {/* Mid-Season Sale Banner */}
        <AnimatedSection>
          <section className="py-20 lg:py-28 relative overflow-hidden">
            <div className="absolute inset-0">
              <Image
                src="https://images.unsplash.com/photo-1558171813-4c088753af8f?w=1920&h=800&fit=crop"
                alt="Sale"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-primary/85" />
            </div>
            
            <div className="relative max-w-[1400px] mx-auto px-6 lg:px-12 text-center text-white">
              <span className="inline-block text-white/80 font-medium tracking-widest uppercase text-sm mb-4">
                Limited Time Offer
              </span>
              <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl mb-6">
                Mid-Season Sale
              </h2>
              <p className="text-white/90 text-lg mb-8 max-w-xl mx-auto">
                Enjoy up to 40% off on selected styles. Discover timeless pieces at exceptional prices.
              </p>
              <Link 
                href="/user/shop/sale"
                className="inline-flex items-center gap-2 bg-white text-primary hover:bg-gray-100 px-8 py-4 rounded-full font-medium transition-colors group"
              >
                Shop Sale
                <ArrowRight className="size-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </section>
        </AnimatedSection>

        {/* Most Loved Section */}
        <section className="py-20 lg:py-28">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
            <AnimatedSection>
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
                <div>
                  <span className="text-primary font-medium tracking-widest uppercase text-sm mb-3 block">
                    Customer Favorites
                  </span>
                  <h2 className="font-serif text-3xl lg:text-4xl text-text-main dark:text-white">
                    Most Loved
                  </h2>
                </div>
                <Link 
                  href="/user/shop/bestsellers"
                  className="text-text-main dark:text-white hover:text-primary font-medium inline-flex items-center gap-2 transition-colors group"
                >
                  View All
                  <ArrowRight className="size-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </AnimatedSection>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {mostLovedProducts.map((product, index) => (
                <AnimatedSection key={product.id} delay={index * 100}>
                  <ProductCard product={product} />
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <AnimatedSection>
          <section className="py-16 lg:py-20 bg-surface dark:bg-surface-dark">
            <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
                {features.map((feature, index) => (
                  <AnimatedSection key={feature.title} delay={index * 100}>
                    <div className="text-center">
                      <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-white dark:bg-background-dark flex items-center justify-center shadow-soft">
                        <feature.icon className="size-6 text-primary" />
                      </div>
                      <h3 className="font-medium text-text-main dark:text-white mb-2">{feature.title}</h3>
                      <p className="text-sm text-text-body dark:text-accent-text">{feature.description}</p>
                    </div>
                  </AnimatedSection>
                ))}
              </div>
            </div>
          </section>
        </AnimatedSection>

        {/* Testimonials Section */}
        <section className="py-20 lg:py-28">
          <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
            <AnimatedSection>
              <div className="text-center mb-14">
                <span className="text-primary font-medium tracking-widest uppercase text-sm mb-3 block">
                  Testimonials
                </span>
                <h2 className="font-serif text-3xl lg:text-4xl text-text-main dark:text-white">
                  What Our Clients Say
                </h2>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={200}>
              <div className="max-w-4xl mx-auto">
                <div className="relative">
                  {/* Testimonial Card */}
                  <div className="bg-white dark:bg-surface-dark rounded-3xl shadow-soft p-8 lg:p-12 text-center">
                    <Quote className="size-12 text-primary/20 mx-auto mb-6" />
                    
                    <p className="text-lg lg:text-xl text-text-main dark:text-white leading-relaxed mb-8">
                      &ldquo;{testimonials[currentTestimonial].content}&rdquo;
                    </p>

                    <div className="flex items-center justify-center gap-1 mb-6">
                      {[...Array(testimonials[currentTestimonial].rating)].map((_, i) => (
                        <Star key={i} className="size-5 fill-primary text-primary" />
                      ))}
                    </div>

                    <div className="flex items-center justify-center gap-4">
                      <Image
                        src={testimonials[currentTestimonial].avatar}
                        alt={testimonials[currentTestimonial].name}
                        width={56}
                        height={56}
                        className="rounded-full object-cover"
                      />
                      <div className="text-left">
                        <h4 className="font-medium text-text-main dark:text-white">
                          {testimonials[currentTestimonial].name}
                        </h4>
                        <p className="text-sm text-text-body dark:text-accent-text">
                          {testimonials[currentTestimonial].role}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Navigation Buttons */}
                  <div className="flex items-center justify-center gap-4 mt-8">
                    <button 
                      onClick={prevTestimonial}
                      className="w-12 h-12 rounded-full border border-gray-200 dark:border-border-dark flex items-center justify-center hover:bg-gray-50 dark:hover:bg-surface-dark transition-colors"
                    >
                      <ChevronLeft className="size-5 text-text-main dark:text-white" />
                    </button>
                    
                    <div className="flex gap-2">
                      {testimonials.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentTestimonial(index)}
                          className={cn(
                            "w-2.5 h-2.5 rounded-full transition-colors",
                            index === currentTestimonial ? "bg-primary" : "bg-gray-300 dark:bg-border-dark"
                          )}
                        />
                      ))}
                    </div>

                    <button 
                      onClick={nextTestimonial}
                      className="w-12 h-12 rounded-full border border-gray-200 dark:border-border-dark flex items-center justify-center hover:bg-gray-50 dark:hover:bg-surface-dark transition-colors"
                    >
                      <ChevronRight className="size-5 text-text-main dark:text-white" />
                    </button>
                  </div>
                </div>
              </div>
            </AnimatedSection>
          </div>
        </section>

        {/* Instagram Section */}
        <AnimatedSection>
          <section className="py-20 lg:py-28 bg-surface dark:bg-surface-dark">
            <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
              <div className="text-center mb-14">
                <span className="text-primary font-medium tracking-widest uppercase text-sm mb-3 block">
                  @gazelle.fashion
                </span>
                <h2 className="font-serif text-3xl lg:text-4xl text-text-main dark:text-white">
                  Follow Us on Instagram
                </h2>
              </div>

              <div className="grid grid-cols-3 lg:grid-cols-6 gap-4">
                {instagramPosts.map((post, index) => (
                  <AnimatedSection key={index} delay={index * 50}>
                    <a
                      href="https://instagram.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative aspect-square rounded-xl overflow-hidden group"
                    >
                      <Image
                        src={post}
                        alt={`Instagram post ${index + 1}`}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/40 transition-colors flex items-center justify-center">
                        <Heart className="size-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </a>
                  </AnimatedSection>
                ))}
              </div>
            </div>
          </section>
        </AnimatedSection>

        <SiteFooter />
      </div>
    </div>
  )
}

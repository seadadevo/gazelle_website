'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowRight, ChevronRight, Mail, Sparkles } from 'lucide-react'
import { SiteHeader } from '@/components/user/site-header'
import { SiteFooter } from '@/components/user/site-footer'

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

// Default placeholder images for collections
const defaultImages = [
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&h=1000&fit=crop',
  'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&h=1000&fit=crop',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&h=1000&fit=crop',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=1000&fit=crop',
  'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&h=1000&fit=crop',
]

export default function CollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([])
  const [featuredCollection, setFeaturedCollection] = useState<Collection | null>(null)
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')

  useEffect(() => {
    fetchCollections()
  }, [])

  const fetchCollections = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/collections`)
      const data = await res.json()
      if (data.data?.collections) {
        const activeCollections = data.data.collections.filter((col: Collection) => col.isActive)
        
        // Find featured collection
        const featured = activeCollections.find((col: Collection) => col.isFeatured)
        if (featured) {
          setFeaturedCollection(featured)
          setCollections(activeCollections.filter((col: Collection) => col._id !== featured._id))
        } else if (activeCollections.length > 0) {
          setFeaturedCollection(activeCollections[0])
          setCollections(activeCollections.slice(1))
        }
      }
    } catch (error) {
      console.error('Failed to fetch collections:', error)
    } finally {
      setLoading(false)
    }
  }

  const getCollectionImage = (collection: Collection, index: number) => {
    if (collection.image) return collection.image
    return defaultImages[index % defaultImages.length]
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle subscription
    console.log('Subscribe:', email)
    setEmail('')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background-light dark:bg-background-dark flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Sparkles className="size-12 text-primary animate-pulse" />
          <p className="text-text-body dark:text-accent-text">Loading collections...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark text-text-main dark:text-white">
      <SiteHeader />
      
      <main className="flex-grow flex flex-col">
        {/* Breadcrumb */}
        <div className="w-full border-b border-gray-200 dark:border-border-dark bg-gradient-to-r from-background-light via-surface dark:from-background-dark dark:via-surface-dark to-background-light dark:to-background-dark">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <nav aria-label="Breadcrumb" className="flex">
              <ol className="flex items-center space-x-2 text-xs text-text-body dark:text-accent-text tracking-wide uppercase">
                <li>
                  <Link href="/user/home" className="hover:text-primary transition-colors">
                    Home
                  </Link>
                </li>
                <li className="flex items-center text-primary/60">
                  <ChevronRight className="size-3.5 mx-1" />
                </li>
                <li className="flex items-center">
                  <span className="text-primary font-bold">Collections</span>
                </li>
              </ol>
            </nav>
          </div>
        </div>

        <div className="w-full max-w-7xl mx-auto px-6 py-16 lg:py-24 flex flex-col gap-20">
          {/* Page Header */}
          <div className="flex flex-col items-center text-center gap-6 animate-fade-up">
            <h1 className="text-5xl md:text-7xl font-black text-text-main dark:text-white uppercase tracking-tight leading-none">
              Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent-text">Collections</span>
            </h1>
            <div className="h-1 w-24 bg-primary rounded-full"></div>
            <p className="text-text-body dark:text-accent-text max-w-2xl text-lg md:text-xl font-light leading-relaxed">
              Curated aesthetics for the uncompromising. Explore selections designed to define your moments.
            </p>
          </div>

          {/* Featured Collection */}
          {featuredCollection && (
            <section className="group relative w-full h-[600px] lg:h-[700px] rounded-[2rem] overflow-hidden cursor-pointer shadow-2xl shadow-black/20 dark:shadow-black/50 transition-all duration-700 hover:shadow-primary/10 border border-gray-200 dark:border-border-dark/30">
              <div 
                className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-1000 group-hover:scale-105"
                style={{ backgroundImage: `url('${getCollectionImage(featuredCollection, 0)}')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background-dark via-background-dark/20 to-transparent opacity-90 group-hover:opacity-80 transition-opacity duration-500" />
              <div className="absolute inset-0 bg-gradient-to-r from-background-dark/80 via-transparent to-transparent opacity-60" />
              
              <div className="absolute bottom-0 left-0 w-full p-8 md:p-16 flex flex-col md:flex-row md:items-end justify-between gap-8 z-10">
                <div className="flex flex-col gap-4 max-w-2xl">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="h-px w-8 bg-primary" />
                    <span className="text-primary font-bold tracking-[0.25em] uppercase text-xs">Featured Collection</span>
                  </div>
                  <h2 className="text-5xl md:text-7xl font-bold text-white leading-tight tracking-tighter group-hover:text-primary-soft transition-colors duration-300">
                    {featuredCollection.name}
                  </h2>
                  {featuredCollection.description && (
                    <p className="text-gray-300 text-lg md:text-xl font-light border-l-2 border-primary/50 pl-4 mt-2">
                      {featuredCollection.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-6">
                  {featuredCollection.productCount !== undefined && (
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-3xl font-bold text-white">{featuredCollection.productCount}</span>
                      <span className="text-xs text-accent-text uppercase tracking-widest">Items</span>
                    </div>
                  )}
                  <Link 
                    href={`/user/collection/${featuredCollection.slug}`}
                    className="bg-primary/90 backdrop-blur-sm text-white size-20 rounded-full flex items-center justify-center hover:bg-white hover:text-primary hover:scale-110 transition-all duration-300 shadow-xl shadow-primary/20 group-hover:shadow-primary/40 border border-white/10"
                  >
                    <ArrowRight className="size-8 group-hover:-rotate-45 transition-transform duration-300" />
                  </Link>
                </div>
              </div>
            </section>
          )}

          {/* Collections Grid */}
          {collections.length > 0 && (
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {collections.map((collection, index) => (
                <Link 
                  key={collection._id}
                  href={`/user/collection/${collection.slug}`}
                  className="group relative aspect-[3/4] overflow-hidden rounded-[1.5rem] bg-surface dark:bg-surface-dark border border-gray-200 dark:border-border-dark shadow-lg hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500"
                >
                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-110"
                    style={{ backgroundImage: `url('${getCollectionImage(collection, index + 1)}')` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background-dark via-background-dark/40 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-500" />
                  <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500 mix-blend-overlay" />
                  
                  <div className="absolute bottom-0 left-0 w-full p-8 flex flex-col justify-end h-full">
                    <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500 ease-out">
                      <h3 className="text-3xl font-bold text-white mb-2 group-hover:text-primary-soft transition-colors tracking-tight">
                        {collection.name}
                      </h3>
                      <div className="h-0 group-hover:h-auto overflow-hidden transition-all duration-500 opacity-0 group-hover:opacity-100">
                        {collection.description && (
                          <p className="text-accent-text text-sm mb-6 leading-relaxed border-l border-primary pl-3">
                            {collection.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center justify-between pt-4 border-t border-white/10 group-hover:border-primary/50 transition-colors">
                        <span className="text-xs font-medium text-white/70 uppercase tracking-wider">
                          {collection.productCount !== undefined ? `${collection.productCount} Items` : collection.season}
                        </span>
                        <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest group-hover:text-white transition-colors">
                          Shop Now
                          <ArrowRight className="size-4" />
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </section>
          )}

          {/* Empty State */}
          {!featuredCollection && collections.length === 0 && !loading && (
            <div className="text-center py-20">
              <Sparkles className="size-16 text-primary mx-auto mb-6 opacity-50" />
              <h2 className="text-2xl font-bold text-text-main dark:text-white mb-4">No Collections Yet</h2>
              <p className="text-text-body dark:text-accent-text max-w-md mx-auto">
                Our collections are being curated. Check back soon for exclusive fashion selections.
              </p>
            </div>
          )}

          {/* Newsletter Section */}
          <div className="relative rounded-[2rem] bg-surface dark:bg-surface-dark border border-gray-200 dark:border-border-dark p-10 md:p-16 text-center overflow-hidden">
            <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-primary/10 dark:bg-primary/20 rounded-full blur-[80px]" />
            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-primary/10 dark:bg-primary/20 rounded-full blur-[80px]" />
            
            <div className="relative z-10 max-w-2xl mx-auto flex flex-col gap-6 items-center">
              <div className="size-16 rounded-full bg-white dark:bg-background-dark border border-primary/30 flex items-center justify-center mb-2 shadow-lg shadow-primary/10">
                <Mail className="size-8 text-primary" />
              </div>
              <h2 className="text-4xl font-bold text-text-main dark:text-white tracking-tight">Join the Gazelle Club</h2>
              <p className="text-text-body dark:text-accent-text text-lg font-light">
                Subscribe to receive updates, access to exclusive deals, and more.
              </p>
              <form onSubmit={handleSubscribe} className="flex flex-col md:flex-row w-full max-w-lg gap-3 mt-4">
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 rounded-full bg-white dark:bg-background-dark border border-gray-200 dark:border-border-dark text-text-main dark:text-white placeholder-text-muted dark:placeholder-accent-text/40 focus:border-primary focus:ring-1 focus:ring-primary px-6 py-4 text-sm transition-all"
                  required
                />
                <button 
                  type="submit"
                  className="bg-primary hover:bg-white dark:hover:bg-white hover:text-primary text-white px-8 py-4 rounded-full font-bold uppercase tracking-wider text-xs transition-all duration-300 shadow-lg shadow-primary/20 whitespace-nowrap"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}

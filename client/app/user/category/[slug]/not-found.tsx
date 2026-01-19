import Link from 'next/link'
import { SiteHeader } from '@/components/user/site-header'
import { SiteFooter } from '@/components/user/site-footer'
import { Sparkle, ArrowLeft, Grid3X3 } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#fbf9f6] dark:bg-background-dark flex flex-col">
      <SiteHeader />
      
      <main className="flex-grow flex items-center justify-center px-4">
        <div className="max-w-md text-center py-20">
          {/* Icon */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <Sparkle className="size-20 text-gray-200 dark:text-gray-700" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-serif text-primary">404</span>
              </div>
            </div>
          </div>
          
          {/* Content */}
          <h1 className="font-serif text-3xl md:text-4xl text-gray-900 dark:text-white mb-4">
            Category Not Found
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8 leading-relaxed">
            The category you&apos;re looking for doesn&apos;t exist or has been removed. 
            Explore our other categories to find what you&apos;re looking for.
          </p>
          
          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/user/home"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white rounded-full font-medium hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 hover:-translate-y-0.5"
            >
              <ArrowLeft className="size-4" />
              Back to Home
            </Link>
            <Link 
              href="/user/categories"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white rounded-full font-medium hover:border-primary hover:text-primary transition-colors"
            >
              <Grid3X3 className="size-4" />
              Browse Categories
            </Link>
          </div>
        </div>
      </main>
      
      <SiteFooter />
    </div>
  )
}

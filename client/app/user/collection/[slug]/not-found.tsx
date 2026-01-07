import Link from 'next/link'
import { Sparkles } from 'lucide-react'
import { SiteHeader } from '@/components/user/site-header'
import { SiteFooter } from '@/components/user/site-footer'

export default function CollectionNotFound() {
  return (
    <div className="min-h-screen bg-soft-bg dark:bg-background-dark flex flex-col">
      <SiteHeader />
      
      <main className="flex-grow flex items-center justify-center px-6">
        <div className="max-w-md text-center">
          <Sparkles className="size-16 mx-auto text-primary/30 mb-6" />
          <h1 className="font-serif text-4xl text-text-main dark:text-white mb-4">
            Collection Not Found
          </h1>
          <p className="text-text-body dark:text-accent-text mb-8 leading-relaxed">
            The collection you&apos;re looking for doesn&apos;t exist or has been removed.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              href="/user/collections"
              className="px-6 py-3 bg-primary text-white rounded-full hover:bg-primary-soft transition-colors font-medium"
            >
              View All Collections
            </Link>
            <Link 
              href="/user/home"
              className="px-6 py-3 border border-gray-200 dark:border-border-dark text-text-main dark:text-white rounded-full hover:border-primary hover:text-primary transition-colors font-medium"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </main>
      
      <SiteFooter />
    </div>
  )
}

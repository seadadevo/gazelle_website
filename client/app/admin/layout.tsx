'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth-store'
import { Sidebar } from '@/components/admin/sidebar'
import { Navbar } from '@/components/admin/navbar'
import { AdminLayoutSkeleton } from '@/components/ui/skeleton'
import { useSidebarStore } from '@/store/sidebar-store'
import { cn } from '@/lib/utils'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()
  const { isOpen } = useSidebarStore()
  const [hasHydrated, setHasHydrated] = useState(false)

  // Wait for Zustand to hydrate from localStorage
  useEffect(() => {
    setHasHydrated(true)
  }, [])

  // Handle authentication redirect after hydration
  useEffect(() => {
    if (!hasHydrated) return

    if (!isAuthenticated) {
      router.push('/login')
    } else if (user?.role !== 'admin') {
      router.push('/user/home')
    }
  }, [hasHydrated, isAuthenticated, user, router])

  // Show skeleton while hydrating or checking auth
  if (!hasHydrated || !isAuthenticated || user?.role !== 'admin') {
    return <AdminLayoutSkeleton />
  }

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div
        className={cn(
          'flex flex-col min-h-screen transition-all duration-300',
          isOpen ? 'md:mr-64' : 'md:mr-20'
        )}
      >
        <Navbar />
        <main className="flex-1 p-4 pt-20 md:pt-6 md:p-6">{children}</main>
      </div>
    </div>
  )
}


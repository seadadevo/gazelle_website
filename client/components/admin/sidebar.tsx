'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  FolderTree,
  Layers,
  Warehouse,
  Settings,
  ChevronLeft,
  Menu,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSidebarStore } from '@/store/sidebar-store'
import { Button } from '@/components/ui/button'

const menuItems = [
  {
    title: 'لوحة التحكم',
    icon: LayoutDashboard,
    href: '/admin',
  },
  {
    title: 'الطلبات',
    icon: ShoppingBag,
    href: '/admin/orders',
  },
  {
    title: 'المنتجات',
    icon: Package,
    href: '/admin/products',
  },
  {
    title: 'التصنيفات',
    icon: FolderTree,
    href: '/admin/categories',
  },
  {
    title: 'الكولكشن',
    icon: Layers,
    href: '/admin/collections',
  },
  {
    title: 'المستخدمين',
    icon: Users,
    href: '/admin/users',
  },
  {
    title: 'المخزون',
    icon: Warehouse,
    href: '/admin/inventory',
  },
  {
    title: 'الإعدادات',
    icon: Settings,
    href: '/admin/settings',
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const { isOpen, toggle, setOpen } = useSidebarStore()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  // Handle responsive detection
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768)
      if (window.innerWidth < 768) {
        setOpen(false)
      }
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [setOpen])

  // Close mobile menu when navigating
  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [pathname])

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex h-16 items-center justify-between border-b px-4">
        <Link
          href="/admin"
          className={cn(
            'flex items-center gap-2 font-bold text-xl transition-opacity',
            !isOpen && !isMobile && 'opacity-0'
          )}
        >
          <span className="bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            غازيل
          </span>
        </Link>
        {!isMobile && (
          <button
            onClick={toggle}
            className="rounded-lg p-2 hover:bg-accent transition-colors"
          >
            <ChevronLeft
              className={cn(
                'h-5 w-5 transition-transform',
                isOpen && 'rotate-180'
              )}
            />
          </button>
        )}
        {isMobile && (
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="rounded-lg p-2 hover:bg-accent transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Menu Items */}
      <nav className="flex-1 space-y-1 p-4 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                !isOpen && !isMobile && 'justify-center'
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span
                className={cn(
                  'transition-opacity',
                  !isOpen && !isMobile && 'hidden'
                )}
              >
                {item.title}
              </span>
            </Link>
          )
        })}
      </nav>
    </div>
  )

  return (
    <>
      {/* Mobile Menu Button - Fixed position */}
      {isMobile && (
        <Button
          variant="ghost"
          size="icon"
          className="fixed top-4 right-4 z-50 md:hidden"
          onClick={() => setIsMobileMenuOpen(true)}
        >
          <Menu className="h-6 w-6" />
        </Button>
      )}

      {/* Mobile Overlay */}
      {isMobile && isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      {isMobile && (
        <aside
          className={cn(
            'fixed right-0 top-0 z-50 h-screen w-64 border-l bg-card transition-transform duration-300 md:hidden',
            isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          )}
        >
          <SidebarContent />
        </aside>
      )}

      {/* Desktop Sidebar */}
      {!isMobile && (
        <aside
          className={cn(
            'fixed right-0 top-0 z-40 h-screen border-l bg-card transition-all duration-300 hidden md:block',
            isOpen ? 'w-64' : 'w-20'
          )}
        >
          <SidebarContent />
        </aside>
      )}
    </>
  )
}

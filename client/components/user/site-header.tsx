'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Menu, Search, Heart, ShoppingBag, Sun, Moon, Sparkles, X, ChevronDown, User } from 'lucide-react'
import { mainNavLinks, siteConfig, NavLink } from '@/config/site'
import { cn } from '@/lib/utils'
import { useCartStore } from '@/store/cart-store'

interface Category {
  _id: string
  name: string
  slug: string
  isActive: boolean
}

export function SiteHeader() {
  const [isDark, setIsDark] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [navLinks, setNavLinks] = useState<NavLink[]>(mainNavLinks)
  const [cartCount, setCartCount] = useState(0)
  const getItemCount = useCartStore((state) => state.getItemCount)

  useEffect(() => {
    // Update cart count
    setCartCount(getItemCount())
  }, [getItemCount])

  useEffect(() => {
    // Subscribe to cart changes
    const unsubscribe = useCartStore.subscribe(() => {
      setCartCount(getItemCount())
    })
    return () => unsubscribe()
  }, [getItemCount])

  useEffect(() => {
    // Check initial theme
    const savedTheme = localStorage.getItem('theme')
    const isDarkMode = savedTheme === 'dark' || document.documentElement.classList.contains('dark')
    setIsDark(isDarkMode)

    // Handle scroll
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    
    // Fetch categories from backend
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}/categories`)
        const data = await res.json()
        if (data.data?.categories) {
          const activeCategories = data.data.categories.filter((cat: Category) => cat.isActive)
          
          // Update nav links with fetched categories
          const updatedLinks = mainNavLinks.map(link => {
            if (link.label === 'Categories') {
              return {
                ...link,
                children: activeCategories.map((cat: Category) => ({
                  label: cat.name,
                  href: `/user/category/${cat.slug}`
                }))
              }
            }
            return link
          })
          setNavLinks(updatedLinks)
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error)
      }
    }
    
    fetchCategories()
    
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const toggleTheme = () => {
    const newTheme = !isDark
    setIsDark(newTheme)
    if (newTheme) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }

  return (
    <>
      <header 
        className={cn(
          "sticky top-0 z-50 transition-all duration-300 border-b",
          isScrolled 
            ? "bg-white/95 dark:bg-surface-dark/95 backdrop-blur-md border-gray-100 dark:border-border-dark shadow-sm" 
            : "bg-white/80 dark:bg-background-dark/90 backdrop-blur-md border-gray-50/50 dark:border-border-dark/50"
        )}
      >
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="flex h-20 lg:h-24 items-center justify-between">
            {/* Mobile Menu Button */}
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden text-text-main dark:text-white hover:text-primary transition-colors"
            >
              <Menu className="size-6" />
            </button>

            {/* Logo */}
            <Link 
              href="/user/home" 
              className="flex-shrink-0 flex items-center gap-3 cursor-pointer group"
            >
              <Sparkles className="text-primary size-7 lg:size-8 group-hover:rotate-12 transition-transform duration-500" />
              <span className="font-serif text-2xl lg:text-3xl font-medium tracking-wide text-text-main dark:text-white">
                {siteConfig.name}
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center space-x-10">
              {navLinks.map((link) => (
                <div
                  key={link.href}
                  className="relative"
                  onMouseEnter={() => link.children && link.children.length > 0 && setOpenDropdown(link.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <Link 
                    href={link.href}
                    className={cn(
                      "text-sm font-medium uppercase tracking-widest transition-colors relative group flex items-center gap-1",
                      link.highlight 
                        ? "text-primary hover:text-primary-soft font-bold" 
                        : "text-text-main dark:text-white hover:text-primary"
                    )}
                  >
                    {link.label}
                    {link.children && link.children.length > 0 && <ChevronDown className="size-3" />}
                    {link.badge && (
                      <span className="absolute -top-3 -right-6 bg-primary text-white text-[8px] px-1.5 py-0.5 rounded-full">
                        {link.badge}
                      </span>
                    )}
                    {!link.highlight && (
                      <span className="absolute -bottom-1 left-0 w-0 h-px bg-primary transition-all duration-300 group-hover:w-full" />
                    )}
                  </Link>
                  
                  {/* Dropdown Menu */}
                  {link.children && link.children.length > 0 && openDropdown === link.label && (
                    <div className="absolute top-full left-0 pt-2">
                      <div className="bg-white dark:bg-surface-dark rounded-lg shadow-hover border border-gray-100 dark:border-border-dark py-2 min-w-[180px]">
                        {link.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            className="block px-4 py-2 text-sm text-text-main dark:text-white hover:text-primary hover:bg-gray-50 dark:hover:bg-background-dark transition-colors"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </nav>

            {/* Right Icons */}
            <div className="flex items-center space-x-4 lg:space-x-6">
              {/* Theme Toggle */}
              <button 
                onClick={toggleTheme}
                className="text-text-main dark:text-white hover:text-primary transition-colors"
                aria-label="Toggle theme"
              >
                {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
              </button>

              {/* Search */}
              <button className="text-text-main dark:text-white hover:text-primary transition-colors">
                <Search className="size-5 lg:size-6" />
              </button>

              {/* Wishlist */}
              <button className="text-text-main dark:text-white hover:text-primary transition-colors hidden sm:block">
                <Heart className="size-5 lg:size-6" />
              </button>

              {/* Cart */}
              <Link href="/user/cart" className="text-text-main dark:text-white hover:text-primary transition-colors relative group">
                <ShoppingBag className="size-5 lg:size-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 h-4 w-4 bg-primary text-white text-[10px] font-medium flex items-center justify-center rounded-full group-hover:scale-110 transition-transform">
                    {cartCount > 99 ? '99+' : cartCount}
                  </span>
                )}
              </Link>
              
              {/* User */}
              <Link href="/login" className="text-text-main dark:text-white hover:text-primary transition-colors">
                <User className="size-5 lg:size-6" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <div 
        className={cn(
          "fixed inset-0 z-50 lg:hidden transition-opacity duration-300",
          isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      >
        {/* Backdrop */}
        <div 
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        
        {/* Menu Panel */}
        <div 
          className={cn(
            "absolute top-0 left-0 h-full w-80 max-w-[85vw] bg-white dark:bg-background-dark shadow-xl transition-transform duration-300",
            isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <div className="p-6">
            {/* Close Button */}
            <div className="flex justify-between items-center mb-8">
              <Link 
                href="/user/home" 
                className="flex items-center gap-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <Sparkles className="text-primary size-6" />
                <span className="font-serif text-xl font-medium text-text-main dark:text-white">
                  {siteConfig.name}
                </span>
              </Link>
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-text-main dark:text-white"
              >
                <X className="size-6" />
              </button>
            </div>

            {/* Mobile Nav Links */}
            <nav className="space-y-1">
              {navLinks.map((link) => (
                <div key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "block py-3 text-lg transition-colors",
                      link.highlight 
                        ? "text-primary font-bold" 
                        : "text-text-main dark:text-white hover:text-primary"
                    )}
                  >
                    {link.label}
                    {link.badge && (
                      <span className="ml-2 bg-primary text-white text-xs px-2 py-0.5 rounded-full">
                        {link.badge}
                      </span>
                    )}
                  </Link>
                  {link.children && link.children.length > 0 && (
                    <div className="pl-4 space-y-1">
                      {link.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="block py-2 text-text-body dark:text-accent-text hover:text-primary transition-colors"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>

            {/* Mobile Theme Toggle */}
            <div className="mt-8 pt-8 border-t border-gray-100 dark:border-border-dark">
              <button 
                onClick={toggleTheme}
                className="flex items-center gap-3 text-text-main dark:text-white"
              >
                {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
                <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

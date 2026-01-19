'use client'

import { useRouter, usePathname } from 'next/navigation'
import { Bell, Moon, Sun, LogOut, User, Settings, ChevronDown } from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/auth-store'
import { authApi } from '@/lib/api/auth'
import { useMutation } from '@tanstack/react-query'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const { theme, setTheme } = useTheme()
  const { user, logout } = useAuthStore()

  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => {
      // Clear JWT cookie
      document.cookie = 'jwt=; path=/; max-age=0'
      logout()
      router.push('/login')
    },
  })

  const handleLogout = () => {
    logoutMutation.mutate()
  }

  // Get page title based on pathname
  const getPageTitle = () => {
    const titles: Record<string, string> = {
      '/admin': 'لوحة التحكم',
      '/admin/orders': 'الطلبات',
      '/admin/products': 'المنتجات',
      '/admin/products/new': 'إضافة منتج',
      '/admin/categories': 'التصنيفات',
      '/admin/collections': 'الكولكشن',
      '/admin/users': 'المستخدمين',
      '/admin/inventory': 'المخزون',
      '/admin/settings': 'الإعدادات',
      '/admin/profile': 'الملف الشخصي',
    }
    return titles[pathname] || 'لوحة التحكم'
  }

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center gap-4 px-6">
        <div className="flex-1">
          <h2 className="text-lg font-semibold">{getPageTitle()}</h2>
          <p className="text-xs text-muted-foreground">
            مرحباً، {user?.name || 'Admin'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="relative"
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">تبديل المظهر</span>
          </Button>

          {/* Notifications */}
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary" />
            <span className="sr-only">الإشعارات</span>
          </Button>

          {/* Separator */}
          <div className="h-8 w-px bg-border" />

          {/* User Menu Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="flex items-center gap-2 px-2">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-sm font-bold text-primary-foreground">
                  {user?.name?.charAt(0) || 'A'}
                </div>
                <div className="hidden md:block text-right">
                  <p className="text-sm font-medium">{user?.name || 'Admin'}</p>
                  <p className="text-xs text-muted-foreground">
                    {user?.role === 'admin' ? 'مدير' : 'مستخدم'}
                  </p>
                </div>
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="flex flex-col">
                <span className="font-medium">{user?.name}</span>
                <span className="text-xs text-muted-foreground font-normal" dir="ltr">
                  {user?.email}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => router.push('/admin/profile')}>
                <User className="ml-2 h-4 w-4" />
                الملف الشخصي
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push('/admin/settings')}>
                <Settings className="ml-2 h-4 w-4" />
                الإعدادات
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleLogout}
                disabled={logoutMutation.isPending}
                className="text-destructive focus:text-destructive"
              >
                <LogOut className="ml-2 h-4 w-4" />
                {logoutMutation.isPending ? 'جاري الخروج...' : 'تسجيل الخروج'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}

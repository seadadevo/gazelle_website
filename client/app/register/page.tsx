'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useMutation } from '@tanstack/react-query'
import { Loader2, Mail, Eye, EyeOff, Search, Heart, ShoppingBag, Menu, Sun, Moon, Sparkles, User } from 'lucide-react'

import { authApi } from '@/lib/api/auth'
import { useAuthStore } from '@/store/auth-store'

const registerSchema = z
  .object({
    name: z.string().min(2, 'الاسم يجب أن يكون حرفين على الأقل'),
    email: z.string().email('البريد الإلكتروني غير صالح'),
    password: z.string().min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'كلمتا المرور غير متطابقتين',
    path: ['confirmPassword'],
  })

type RegisterFormData = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const router = useRouter()
  const { setUser, setToken } = useAuthStore()
  const [error, setError] = useState<string>('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    // Check initial theme
    const isDarkMode = document.documentElement.classList.contains('dark')
    setIsDark(isDarkMode)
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

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const registerMutation = useMutation({
    mutationFn: authApi.register,
    onSuccess: () => {
      // بعد التسجيل بنجاح، نوجه المستخدم لصفحة تسجيل الدخول
      router.push('/login')
    },
    onError: (error: any) => {
      setError(
        error.response?.data?.message || 'حدث خطأ أثناء إنشاء الحساب'
      )
    },
  })

  const onSubmit = (data: RegisterFormData) => {
    setError('')
    registerMutation.mutate(data)
  }

  return (
    <div className="font-sans bg-background-light dark:bg-background-dark min-h-screen flex flex-col overflow-x-hidden selection:bg-primary/20 selection:text-primary">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-background-dark/80 backdrop-blur-md transition-all duration-300 border-b border-gray-50/50 dark:border-gray-800/50">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="flex h-20 items-center justify-between">
            {/* Mobile Menu */}
            <button className="lg:hidden text-text-main dark:text-white hover:text-primary transition-colors">
              <Menu className="size-6" />
            </button>

            {/* Logo */}
            <Link href="/" className="flex-shrink-0 flex items-center gap-3 cursor-pointer group">
              <Sparkles className="text-primary size-7 group-hover:rotate-12 transition-transform duration-500" />
              <span className="font-serif text-2xl font-medium tracking-wide text-text-main dark:text-white">Gazelle</span>
            </Link>

            {/* Navigation */}
            <nav className="hidden lg:flex items-center space-x-10">
              <Link className="text-sm font-medium uppercase tracking-widest text-text-main dark:text-gray-300 hover:text-primary transition-colors relative group" href="#">
                Home
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-primary transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link className="text-sm font-medium uppercase tracking-widest text-text-main dark:text-gray-300 hover:text-primary transition-colors relative group" href="#">
                New In
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-primary transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link className="text-sm font-medium uppercase tracking-widest text-text-main dark:text-gray-300 hover:text-primary transition-colors relative group" href="#">
                Clothing
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-primary transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link className="text-sm font-medium uppercase tracking-widest text-text-main dark:text-gray-300 hover:text-primary transition-colors relative group" href="#">
                Accessories
                <span className="absolute -bottom-1 left-0 w-0 h-px bg-primary transition-all duration-300 group-hover:w-full"></span>
              </Link>
              <Link className="text-sm font-bold uppercase tracking-widest text-primary hover:text-primary-hover transition-colors" href="#">
                Sale
              </Link>
            </nav>

            {/* Right Icons */}
            <div className="flex items-center space-x-5">
              <button 
                onClick={toggleTheme}
                className="text-text-main dark:text-gray-300 hover:text-primary transition-colors"
              >
                {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
              </button>
              <button className="text-text-main dark:text-gray-300 hover:text-primary transition-colors">
                <Search className="size-5" />
              </button>
              <button className="text-text-main dark:text-gray-300 hover:text-primary transition-colors hidden sm:block">
                <Heart className="size-5" />
              </button>
              <button className="text-text-main dark:text-gray-300 hover:text-primary transition-colors relative group">
                <ShoppingBag className="size-5" />
                <span className="absolute -top-1.5 -right-1.5 h-4 w-4 bg-primary text-white text-[10px] font-medium flex items-center justify-center rounded-full group-hover:scale-110 transition-transform">2</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 w-full overflow-hidden">
        {/* Left Side - Form */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center items-center p-6 lg:p-12 relative bg-background-light dark:bg-background-dark overflow-y-auto">
          <div className="w-full max-w-[420px] flex flex-col gap-4 animate-fade-in-up">
            {/* Header */}
            <div className="text-center mb-2">
              <h1 className="text-text-main dark:text-white text-3xl font-serif mb-3">
                Create Account
              </h1>
              <p className="text-text-muted dark:text-gray-400 text-sm font-light">
                Fill in your details to get started
              </p>
            </div>

            {/* Form */}
            <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 rounded-2xl border border-red-200 dark:border-red-800">
                  {error}
                </div>
              )}

              {/* Name Field */}
              <div className="flex flex-col gap-1.5">
                <label 
                  className="text-text-main/80 dark:text-gray-300 text-xs font-semibold uppercase tracking-widest ml-3" 
                  htmlFor="name"
                >
                  Full Name
                </label>
                <div className="relative group">
                  <input
                    className="w-full h-12 px-5 rounded-2xl border border-border-soft dark:border-gray-700 bg-white dark:bg-[#2a141a] text-text-main dark:text-white placeholder-text-muted/50 dark:placeholder-gray-600 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm group-hover:border-primary/30 shadow-sm"
                    id="name"
                    placeholder="John Doe"
                    type="text"
                    {...registerField('name')}
                  />
                  <User className="absolute right-5 top-1/2 -translate-y-1/2 text-text-muted/70 dark:text-gray-500 pointer-events-none size-5" />
                </div>
                {errors.name && (
                  <p className="text-sm text-red-500 ml-3">{errors.name.message}</p>
                )}
              </div>

              {/* Email Field */}
              <div className="flex flex-col gap-1.5">
                <label 
                  className="text-text-main/80 dark:text-gray-300 text-xs font-semibold uppercase tracking-widest ml-3" 
                  htmlFor="email"
                >
                  Email
                </label>
                <div className="relative group">
                  <input
                    className="w-full h-12 px-5 rounded-2xl border border-border-soft dark:border-gray-700 bg-white dark:bg-[#2a141a] text-text-main dark:text-white placeholder-text-muted/50 dark:placeholder-gray-600 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm group-hover:border-primary/30 shadow-sm"
                    id="email"
                    placeholder="hello@example.com"
                    type="email"
                    dir="ltr"
                    {...registerField('email')}
                  />
                  <Mail className="absolute right-5 top-1/2 -translate-y-1/2 text-text-muted/70 dark:text-gray-500 pointer-events-none size-5" />
                </div>
                {errors.email && (
                  <p className="text-sm text-red-500 ml-3">{errors.email.message}</p>
                )}
              </div>

              {/* Password Field */}
              <div className="flex flex-col gap-1.5">
                <label 
                  className="text-text-main/80 dark:text-gray-300 text-xs font-semibold uppercase tracking-widest ml-3" 
                  htmlFor="password"
                >
                  Password
                </label>
                <div className="relative group">
                  <input
                    className="w-full h-12 px-5 rounded-2xl border border-border-soft dark:border-gray-700 bg-white dark:bg-[#2a141a] text-text-main dark:text-white placeholder-text-muted/50 dark:placeholder-gray-600 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm group-hover:border-primary/30 shadow-sm"
                    id="password"
                    placeholder="••••••••"
                    type={showPassword ? 'text' : 'password'}
                    {...registerField('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-text-muted/70 dark:text-gray-500 cursor-pointer hover:text-primary transition-colors"
                  >
                    {showPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm text-red-500 ml-3">{errors.password.message}</p>
                )}
              </div>

              {/* Confirm Password Field */}
              <div className="flex flex-col gap-1.5">
                <label 
                  className="text-text-main/80 dark:text-gray-300 text-xs font-semibold uppercase tracking-widest ml-3" 
                  htmlFor="confirmPassword"
                >
                  Confirm Password
                </label>
                <div className="relative group">
                  <input
                    className="w-full h-12 px-5 rounded-2xl border border-border-soft dark:border-gray-700 bg-white dark:bg-[#2a141a] text-text-main dark:text-white placeholder-text-muted/50 dark:placeholder-gray-600 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-sm group-hover:border-primary/30 shadow-sm"
                    id="confirmPassword"
                    placeholder="••••••••"
                    type={showConfirmPassword ? 'text' : 'password'}
                    {...registerField('confirmPassword')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-text-muted/70 dark:text-gray-500 cursor-pointer hover:text-primary transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-sm text-red-500 ml-3">{errors.confirmPassword.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={registerMutation.isPending}
                className="w-full h-12 mt-2 rounded-2xl bg-primary text-white font-medium text-sm tracking-wide uppercase hover:bg-primary-hover hover:shadow-soft active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-md shadow-primary/20 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {registerMutation.isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Creating Account...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-border-soft dark:border-gray-700" />
              <span className="flex-shrink-0 mx-4 text-text-muted/60 dark:text-gray-500 text-xs font-serif italic">
                Or sign up with
              </span>
              <div className="flex-grow border-t border-border-soft dark:border-gray-700" />
            </div>

            {/* Social Login */}
            <div className="grid grid-cols-2 gap-3">
              <button 
                type="button"
                className="h-12 rounded-xl border border-border-soft dark:border-gray-700 bg-white dark:bg-transparent hover:bg-primary-light/50 dark:hover:bg-white/5 hover:border-primary/20 transition-all flex items-center justify-center gap-2 group"
              >
                <svg className="w-5 h-5 opacity-80 group-hover:opacity-100 transition-opacity" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span className="text-text-main dark:text-white font-medium text-sm">Google</span>
              </button>
              <button 
                type="button"
                className="h-12 rounded-xl border border-border-soft dark:border-gray-700 bg-white dark:bg-transparent hover:bg-primary-light/50 dark:hover:bg-white/5 hover:border-primary/20 transition-all flex items-center justify-center gap-2 group"
              >
                <svg className="w-5 h-5 text-text-main dark:text-white opacity-80 group-hover:opacity-100 transition-opacity" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                </svg>
                <span className="text-text-main dark:text-white font-medium text-sm">Apple</span>
              </button>
            </div>

            {/* Login Link */}
            <div className="text-center mt-3">
              <p className="text-text-muted dark:text-gray-400 text-sm">
                Already have an account?{' '}
                <Link 
                  href="/login" 
                  className="text-primary font-bold hover:text-primary-hover hover:underline transition-colors"
                >
                  Sign In
                </Link>
              </p>
            </div>

            {/* Footer Links */}
            <div className="flex justify-center gap-6 mt-1 text-[10px] text-text-muted/50 dark:text-gray-600 uppercase tracking-widest">
              <Link href="#" className="hover:text-primary transition-colors">Privacy</Link>
              <Link href="#" className="hover:text-primary transition-colors">Terms</Link>
            </div>
          </div>
        </div>

        {/* Right Side - Image */}
        <div className="hidden lg:flex lg:w-1/2 p-4 relative">
          <div className="w-full h-full rounded-3xl overflow-hidden relative group shadow-2xl shadow-primary/5">
            <div 
              className="absolute inset-0 bg-cover bg-center transition-transform duration-1000 group-hover:scale-105"
              style={{
                backgroundImage: "url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2070&auto=format&fit=crop')"
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#4a2e32]/70 via-[#4a2e32]/10 to-transparent" />
            <div className="absolute bottom-12 left-12 right-12 text-white z-10">
              <div className="mb-6 inline-flex items-center justify-center size-14 rounded-full bg-white/10 backdrop-blur-md border border-white/20 shadow-lg">
                <Sparkles className="text-white size-7" />
              </div>
              <h2 className="font-serif text-4xl xl:text-5xl font-medium leading-tight mb-4 tracking-tight">
                Join our exclusive community.
              </h2>
              <p className="font-sans text-base xl:text-lg text-white/90 font-light leading-relaxed max-w-md">
                Create your account and discover a world of elegance, style, and comfort with Gazelle.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

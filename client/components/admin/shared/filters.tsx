'use client'

import { ReactNode, useState, useTransition } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Search, Filter, X, Loader2 } from 'lucide-react'

// ============ Search Input ============
interface SearchInputProps {
  placeholder?: string
  defaultValue?: string
  paramName?: string
  className?: string
}

export function SearchInput({
  placeholder = 'بحث...',
  defaultValue = '',
  paramName = 'search',
  className,
}: SearchInputProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()
  const [value, setValue] = useState(defaultValue || searchParams.get(paramName) || '')

  const handleSearch = (newValue: string) => {
    setValue(newValue)
    
    // Debounce search
    const timeoutId = setTimeout(() => {
      startTransition(() => {
        const params = new URLSearchParams(searchParams.toString())
        if (newValue) {
          params.set(paramName, newValue)
        } else {
          params.delete(paramName)
        }
        params.delete('page') // Reset to page 1 on search
        router.push(`${pathname}?${params.toString()}`)
      })
    }, 300)
    
    return () => clearTimeout(timeoutId)
  }

  return (
    <div className={`relative ${className}`}>
      <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
      <Input
        placeholder={placeholder}
        value={value}
        onChange={(e) => handleSearch(e.target.value)}
        className="pr-9"
      />
      {isPending && (
        <Loader2 className="absolute left-3 top-3 h-4 w-4 animate-spin text-muted-foreground" />
      )}
    </div>
  )
}

// ============ Filter Select ============
interface FilterOption {
  value: string
  label: string
}

interface FilterSelectProps {
  options: FilterOption[]
  placeholder?: string
  paramName: string
  defaultValue?: string
  icon?: boolean
  className?: string
}

export function FilterSelect({
  options,
  placeholder = 'فلتر',
  paramName,
  defaultValue,
  icon = true,
  className,
}: FilterSelectProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const currentValue = searchParams.get(paramName) || defaultValue || ''

  const handleChange = (value: string) => {
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString())
      if (value && value !== 'all') {
        params.set(paramName, value)
      } else {
        params.delete(paramName)
      }
      params.delete('page')
      router.push(`${pathname}?${params.toString()}`)
    })
  }

  return (
    <Select value={currentValue} onValueChange={handleChange} disabled={isPending}>
      <SelectTrigger className={className}>
        {icon && <Filter className="h-4 w-4 ml-2" />}
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

// ============ Filters Bar ============
interface FiltersBarProps {
  children: ReactNode
  onClear?: () => void
  showClear?: boolean
}

export function FiltersBar({ children, onClear, showClear }: FiltersBarProps) {
  const router = useRouter()
  const pathname = usePathname()

  const handleClear = () => {
    if (onClear) {
      onClear()
    } else {
      router.push(pathname)
    }
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4">
      {children}
      {showClear && (
        <Button variant="ghost" size="icon" onClick={handleClear}>
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}

// ============ URL Pagination ============
interface URLPaginationProps {
  currentPage: number
  totalPages: number
  totalResults?: number
}

export function URLPagination({ currentPage, totalPages, totalResults }: URLPaginationProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const handlePageChange = (page: number) => {
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString())
      params.set('page', String(page))
      router.push(`${pathname}?${params.toString()}`)
    })
  }

  return (
    <div className="flex items-center justify-between mt-4">
      <p className="text-sm text-muted-foreground">
        {totalResults ? `${totalResults} نتيجة • ` : ''}
        صفحة {currentPage} من {totalPages || 1}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1 || isPending}
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'السابق'}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage >= totalPages || isPending}
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'التالي'}
        </Button>
      </div>
    </div>
  )
}

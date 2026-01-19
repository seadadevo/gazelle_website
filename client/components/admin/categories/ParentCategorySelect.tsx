// components/admin/categories/ParentCategorySelect.tsx
'use client'

import { useState } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { useCategoryFlatList } from '@/lib/hooks/use-categories'
import { Category } from '@/types/category'

interface ParentCategorySelectProps {
  value?: string
  onChange: (value: string | null) => void
  currentCategoryId?: string // لتجنب اختيار النفس كأب
}

export function ParentCategorySelect({
  value,
  onChange,
  currentCategoryId,
}: ParentCategorySelectProps) {
  const [open, setOpen] = useState(false)
  const { data: categories = [], isLoading } = useCategoryFlatList()

  // Helper: بناء المسار النصي الكامل (Breadcrumb String)
  const getFullPath = (cat: Category) => {
    const ancestors = cat.ancestors.map((a) => a.name).join(' > ')
    return ancestors ? `${ancestors} > ${cat.name}` : cat.name
  }

  // تصفية القائمة: إخفاء التصنيف الحالي وأولاده لتجنب الـ Circular Reference
  const availableCategories = categories.filter((cat) => {
    if (!currentCategoryId) return true
    // لا تعرض التصنيف نفسه
    if (cat._id === currentCategoryId) return false
    // لا تعرض أولاد التصنيف الحالي (backend logic protection visualised)
    const isDescendant = cat.ancestors.some(a => a._id === currentCategoryId)
    return !isDescendant
  })

  const selectedCategory = categories.find((c) => c._id === value)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={isLoading}
        >
          {value
            ? selectedCategory
              ? getFullPath(selectedCategory)
              : 'التصنيف غير موجود'
            : 'بدون أب (تصنيف رئيسي)'}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0" align="start">
        <Command>
          <CommandInput placeholder="ابحث عن تصنيف..." />
          <CommandList>
            <CommandEmpty>لا توجد نتائج.</CommandEmpty>
            <CommandGroup>
              {/* خيار الروت */}
              <CommandItem
                value="root"
                onSelect={() => {
                  onChange(null)
                  setOpen(false)
                }}
                className="font-semibold text-primary"
              >
                <Check
                  className={cn(
                    'mr-2 h-4 w-4',
                    value === null ? 'opacity-100' : 'opacity-0'
                  )}
                />
                بدون أب (تصنيف رئيسي)
              </CommandItem>

              {availableCategories.map((category) => (
                <CommandItem
                  key={category._id}
                  value={getFullPath(category)} // البحث يتم في المسار الكامل
                  onSelect={() => {
                    onChange(category._id)
                    setOpen(false)
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === category._id ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  <span className="flex flex-col">
                    <span className="font-medium">{category.name}</span>
                    {category.ancestors.length > 0 && (
                      <span className="text-xs text-muted-foreground">
                        {category.ancestors.map((a) => a.name).join(' > ')}
                      </span>
                    )}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
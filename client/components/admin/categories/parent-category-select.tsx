'use client'

import React, { useState, useMemo } from 'react'
import { Check, ChevronsUpDown, Folder, FolderOpen, X } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import {
  buildFullPath,
  getAvailableParents,
  sortByPath,
  groupByRoot,
  getCategoryDepth,
  type FlatCategory,
} from '@/lib/utils/category-tree'

// ============ Types ============
interface ParentCategorySelectProps {
  /** All available categories */
  categories: FlatCategory[]
  /** Currently selected category ID */
  value?: string | null
  /** Callback when selection changes */
  onChange: (categoryId: string | null) => void
  /** Category ID to exclude (itself and descendants) - used when editing */
  excludeCategoryId?: string
  /** Placeholder text */
  placeholder?: string
  /** Label for empty/root option */
  emptyLabel?: string
  /** Whether the field is disabled */
  disabled?: boolean
  /** Custom class name */
  className?: string
  /** Show grouped by root category */
  grouped?: boolean
}

// ============ Category Item Component ============
interface CategoryItemProps {
  category: FlatCategory
  isSelected: boolean
  onSelect: () => void
}

function CategoryItem({ category, isSelected, onSelect }: CategoryItemProps) {
  const depth = getCategoryDepth(category)
  const fullPath = buildFullPath(category)

  return (
    <CommandItem
      value={fullPath}
      onSelect={onSelect}
      className="flex items-center gap-2 py-2"
    >
      {/* Selection Check */}
      <Check
        className={cn(
          'h-4 w-4 shrink-0',
          isSelected ? 'opacity-100' : 'opacity-0'
        )}
      />

      {/* Folder Icon with depth-based styling */}
      <div
        className={cn(
          'flex h-6 w-6 shrink-0 items-center justify-center rounded',
          depth === 0
            ? 'bg-primary/10'
            : depth === 1
            ? 'bg-blue-50 dark:bg-blue-900/20'
            : depth === 2
            ? 'bg-purple-50 dark:bg-purple-900/20'
            : 'bg-muted'
        )}
      >
        <Folder
          className={cn(
            'h-3.5 w-3.5',
            depth === 0
              ? 'text-primary'
              : depth === 1
              ? 'text-blue-600 dark:text-blue-400'
              : depth === 2
              ? 'text-purple-600 dark:text-purple-400'
              : 'text-muted-foreground'
          )}
        />
      </div>

      {/* Category Path */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <span className="truncate text-sm font-medium">{category.name}</span>
        {depth > 0 && (
          <span className="truncate text-xs text-muted-foreground">
            {fullPath}
          </span>
        )}
      </div>

      {/* Depth Badge */}
      {depth > 0 && (
        <Badge variant="outline" className="shrink-0 text-[10px] px-1.5">
          المستوى {depth + 1}
        </Badge>
      )}
    </CommandItem>
  )
}

// ============ Main Component ============
export function ParentCategorySelect({
  categories,
  value,
  onChange,
  excludeCategoryId,
  placeholder = 'اختر التصنيف الأب',
  emptyLabel = 'بدون - تصنيف رئيسي',
  disabled = false,
  className,
  grouped = true,
}: ParentCategorySelectProps) {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Filter out excluded category and its descendants
  const availableCategories = useMemo(() => {
    return getAvailableParents(categories, excludeCategoryId)
  }, [categories, excludeCategoryId])

  // Sort by path for consistent display
  const sortedCategories = useMemo(() => {
    return sortByPath(availableCategories)
  }, [availableCategories])

  // Group by root category
  const groupedCategories = useMemo(() => {
    if (!grouped) return null
    return groupByRoot(sortedCategories)
  }, [sortedCategories, grouped])

  // Find selected category
  const selectedCategory = useMemo(() => {
    if (!value) return null
    return categories.find((c) => c._id === value) || null
  }, [categories, value])

  // Get display text for selected value
  const displayText = useMemo(() => {
    if (!selectedCategory) return null
    return buildFullPath(selectedCategory)
  }, [selectedCategory])

  // Filter categories based on search
  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return sortedCategories

    const query = searchQuery.toLowerCase().trim()
    return sortedCategories.filter((category) => {
      const fullPath = buildFullPath(category).toLowerCase()
      const name = category.name.toLowerCase()
      return name.includes(query) || fullPath.includes(query)
    })
  }, [sortedCategories, searchQuery])

  // Filter grouped categories based on search
  const filteredGroups = useMemo(() => {
    if (!grouped || !groupedCategories) return null
    if (!searchQuery.trim()) return groupedCategories

    const query = searchQuery.toLowerCase().trim()
    const filtered = new Map<string, FlatCategory[]>()

    groupedCategories.forEach((cats, rootName) => {
      const matchingCats = cats.filter((category) => {
        const fullPath = buildFullPath(category).toLowerCase()
        const name = category.name.toLowerCase()
        return name.includes(query) || fullPath.includes(query)
      })
      if (matchingCats.length > 0) {
        filtered.set(rootName, matchingCats)
      }
    })

    return filtered
  }, [groupedCategories, searchQuery, grouped])

  // Handle selection
  const handleSelect = (categoryId: string | null) => {
    onChange(categoryId)
    setOpen(false)
    setSearchQuery('')
  }

  // Handle clear
  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange(null)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            'w-full justify-between font-normal',
            !value && 'text-muted-foreground',
            className
          )}
        >
          <div className="flex items-center gap-2 overflow-hidden">
            {selectedCategory ? (
              <>
                <FolderOpen className="h-4 w-4 shrink-0 text-primary" />
                <span className="truncate">{displayText}</span>
              </>
            ) : (
              <>
                <Folder className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span>{placeholder}</span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {value && (
              <span
                role="button"
                tabIndex={0}
                onClick={handleClear}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    handleClear(e as unknown as React.MouseEvent)
                  }
                }}
                className="rounded-full p-0.5 hover:bg-muted cursor-pointer"
              >
                <X className="h-3.5 w-3.5 text-muted-foreground" />
              </span>
            )}
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-100 p-0" align="start">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder="ابحث عن تصنيف..."
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
          <CommandList>
            <CommandEmpty>لا توجد نتائج</CommandEmpty>

            {/* Root Option (No Parent) */}
            <CommandGroup>
              <CommandItem
                value="__root__"
                onSelect={() => handleSelect(null)}
                className="flex items-center gap-2 py-2"
              >
                <Check
                  className={cn(
                    'h-4 w-4 shrink-0',
                    !value ? 'opacity-100' : 'opacity-0'
                  )}
                />
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-green-50 dark:bg-green-900/20">
                  <Folder className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                </div>
                <span className="font-medium">{emptyLabel}</span>
                <Badge variant="secondary" className="mr-auto text-[10px]">
                  جذر
                </Badge>
              </CommandItem>
            </CommandGroup>

            <CommandSeparator />

            {/* Categories - Grouped or Flat */}
            {grouped && filteredGroups ? (
              // Grouped View
              Array.from(filteredGroups.entries()).map(([rootName, cats]) => (
                <CommandGroup key={rootName} heading={rootName}>
                  {cats.map((category) => (
                    <CategoryItem
                      key={category._id}
                      category={category}
                      isSelected={value === category._id}
                      onSelect={() => handleSelect(category._id)}
                    />
                  ))}
                </CommandGroup>
              ))
            ) : (
              // Flat View
              <CommandGroup heading="التصنيفات">
                {filteredCategories.map((category) => (
                  <CategoryItem
                    key={category._id}
                    category={category}
                    isSelected={value === category._id}
                    onSelect={() => handleSelect(category._id)}
                  />
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export default ParentCategorySelect

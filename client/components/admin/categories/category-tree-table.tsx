'use client'

import React, { useState, useMemo, useCallback } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getExpandedRowModel,
  flexRender,
  type ColumnDef,
  type Row,
  type ExpandedState,
} from '@tanstack/react-table'
import {
  ChevronDown,
  ChevronRight,
  Folder,
  FolderOpen,
  Package,
  Edit,
  Trash2,
  Plus,
  MoreHorizontal,
  Expand,
  Shrink,
  PackagePlus,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import {
  buildTree,
  getExpandableIds,
  type FlatCategory,
  type CategoryTreeNode,
} from '@/lib/utils/category-tree'

// ============ Types ============
interface CategoryTreeTableProps {
  categories: FlatCategory[]
  isLoading?: boolean
  onEdit?: (category: FlatCategory) => void
  onDelete?: (category: FlatCategory) => void
  onAddSubcategory?: (parentCategory: FlatCategory) => void
  onAddProducts?: (category: FlatCategory) => void
  onToggleActive?: (category: FlatCategory) => void
}

// ============ Status Badge Component ============
function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge
      variant={isActive ? 'default' : 'secondary'}
      className={cn(
        'text-xs',
        isActive
          ? 'bg-green-100 text-green-700 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-400'
      )}
    >
      {isActive ? 'نشط' : 'غير نشط'}
    </Badge>
  )
}

// ============ Expanding Cell Component ============
interface ExpandingCellProps {
  row: Row<CategoryTreeNode>
}

function ExpandingCell({ row }: ExpandingCellProps) {
  const category = row.original
  const hasChildren = row.subRows && row.subRows.length > 0
  const isExpanded = row.getIsExpanded()
  // نحسب العمق بناءً على مستوى الصف في الجدول
  const depth = row.depth

  return (
    <div
      className="flex items-center gap-2"
      // الإزاحة بناءً على العمق لإنشاء الشكل الشجري
      style={{ paddingRight: `${depth * 28}px` }} 
    >
      {/* Expand/Collapse Button */}
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "h-6 w-6 p-0 hover:bg-muted shrink-0", 
          !hasChildren && "invisible" // إخفاء الزر ولكن حفظ المساحة
        )}
        onClick={(e) => {
          e.stopPropagation()
          row.toggleExpanded()
        }}
      >
        {isExpanded ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        )}
      </Button>

      {/* Folder Icon */}
      <div
        className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors',
          depth === 0 ? 'bg-primary/10' : 'bg-muted/50'
        )}
      >
        {isExpanded && hasChildren ? (
          <FolderOpen
            className={cn(
              'h-4 w-4',
              depth === 0 ? 'text-primary' : 'text-muted-foreground'
            )}
          />
        ) : (
          <Folder
            className={cn(
              'h-4 w-4',
              depth === 0 ? 'text-primary' : 'text-muted-foreground'
            )}
          />
        )}
      </div>

      {/* Category Name & Info */}
      <div className="flex flex-col min-w-0">
        <span className={cn('font-medium truncate', depth > 0 && 'text-sm')}>
          {category.name}
        </span>
        {hasChildren && (
          <span className="text-[10px] text-muted-foreground">
            {row.subRows.length} فرعي
          </span>
        )}
      </div>
    </div>
  )
}

// ============ Actions Cell Component ============
function ActionsCell({
  category,
  onEdit,
  onDelete,
  onAddSubcategory,
  onAddProducts,
}: any) {
  return (
    <div className="flex items-center justify-end gap-1">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-primary"
              onClick={() => onAddSubcategory?.(category)}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>إضافة فرعي</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={() => onEdit?.(category)}>
            <Edit className="ml-2 h-4 w-4" />
            تعديل
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onAddSubcategory?.(category)}>
            <Plus className="ml-2 h-4 w-4" />
            إضافة تصنيف فرعي
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onAddProducts?.(category)}>
            <PackagePlus className="ml-2 h-4 w-4" />
            إضافة منتجات
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive focus:text-destructive"
            onClick={() => onDelete?.(category)}
          >
            <Trash2 className="ml-2 h-4 w-4" />
            حذف
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

// ============ Main Component ============
export function CategoryTreeTable({
  categories,
  isLoading = false,
  onEdit,
  onDelete,
  onAddSubcategory,
  onAddProducts,
}: CategoryTreeTableProps) {
  const [expanded, setExpanded] = useState<ExpandedState>({})

  // 1. تحويل البيانات المسطحة إلى شجرة داخل useMemo لعدم التكرار
  const treeData = useMemo(() => {
    return buildTree(categories)
  }, [categories])

  // 2. حساب المعرفات القابلة للتوسيع
  const expandableIds = useMemo(() => {
    return getExpandableIds(treeData)
  }, [treeData])

  // Handlers
  const handleExpandAll = useCallback(() => {
    setExpanded(true) // TanStack table shortcut for "expand all"
  }, [])

  const handleCollapseAll = useCallback(() => {
    setExpanded({})
  }, [])

  // Columns Configuration
  const columns = useMemo<ColumnDef<CategoryTreeNode>[]>(
    () => [
      {
        id: 'name',
        header: 'التصنيف',
        cell: ({ row }) => <ExpandingCell row={row} />,
        size: 350,
      },
      {
        id: 'path',
        header: 'المسار الكامل', // تم تغيير الاسم ليكون أوضح
        accessorFn: (row) => row.ancestors?.map((a: any) => a.name).join(' > ') || '-',
        cell: ({ getValue }) => (
          <span className="text-xs text-muted-foreground truncate block max-w-[200px]" title={getValue() as string}>
            {getValue() as string}
          </span>
        ),
        size: 200,
      },
      {
        id: 'products',
        header: 'المنتجات',
        accessorFn: (row) => row.productsCount || row.productCount || 0,
        cell: ({ getValue }) => (
          <div className="flex items-center gap-1.5">
            <Package className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-sm font-mono">{getValue() as number}</span>
          </div>
        ),
        size: 100,
      },
      {
        id: 'status',
        header: 'الحالة',
        cell: ({ row }) => <StatusBadge isActive={row.original.isActive} />,
        size: 100,
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <ActionsCell
            category={row.original}
            onEdit={onEdit}
            onDelete={onDelete}
            onAddSubcategory={onAddSubcategory}
            onAddProducts={onAddProducts}
          />
        ),
        size: 80,
      },
    ],
    [onEdit, onDelete, onAddSubcategory, onAddProducts]
  )

  // Table Instance
  const table = useReactTable({
    data: treeData,
    columns,
    state: {
      expanded,
    },
    onExpandedChange: setExpanded,
    // هذه الدالة مهمة جداً ليفهم الجدول الهيكلية
    getSubRows: (row) => row.subRows,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getRowId: (row) => row._id,
    // منع إعادة تعيين التوسيع عند تحديث البيانات (هذا يحل مشكلة الإغلاق المفاجئ)
    autoResetExpanded: false, 
  })

  if (isLoading) {
    return <TableSkeleton />
  }

  if (categories.length === 0) {
    return <EmptyState />
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between bg-muted/20 p-2 rounded-lg border">
        <div className="text-sm text-muted-foreground px-2">
          <strong>{categories.length}</strong> تصنيف إجمالي
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={Object.keys(expanded).length > 0 ? handleCollapseAll : handleExpandAll}
            className="h-8 text-xs"
          >
            {Object.keys(expanded).length > 0 ? (
              <>
                <Shrink className="ml-2 h-3.5 w-3.5" />
                طي الكل
              </>
            ) : (
              <>
                <Expand className="ml-2 h-3.5 w-3.5" />
                توسيع الكل
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="bg-muted/50 hover:bg-muted/50">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    style={{ width: header.getSize() }}
                    className="font-bold text-foreground"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  className={cn(
                    'transition-colors',
                    // تلوين خفيف للصفوف الفرعية للتمييز البصري
                    row.depth === 0 ? '' : 'bg-muted/5', 
                    row.getIsSelected() && 'bg-muted'
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="py-2.5">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-32 text-center text-muted-foreground"
                >
                  لا توجد تصنيفات مطابقة
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

function TableSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex justify-end"><Skeleton className="h-8 w-24" /></div>
      <div className="rounded-lg border">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center p-4 border-b last:border-0 gap-4">
            <Skeleton className="h-6 w-6 rounded" />
            <Skeleton className="h-4 w-48" />
            <div className="flex-1" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-8 w-8" />
          </div>
        ))}
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center border rounded-lg border-dashed">
      <div className="mb-4 rounded-full bg-primary/10 p-4">
        <Folder className="h-10 w-10 text-primary" />
      </div>
      <h3 className="mb-2 text-lg font-semibold">لا توجد تصنيفات</h3>
      <p className="text-sm text-muted-foreground max-w-sm mx-auto">
        قائمة التصنيفات فارغة حالياً. قم بإضافة تصنيفات جديدة لتنظيم منتجاتك.
      </p>
    </div>
  )
}

export default CategoryTreeTable
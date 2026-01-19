// components/admin/categories/CategoryTreeTable.tsx
'use client'

import { useMemo, useState } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getExpandedRowModel,
  flexRender,
  ColumnDef,
  Row,
  ExpandedState,
} from '@tanstack/react-table'
import { Category } from '@/types/category'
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
  ChevronRight, 
  ChevronDown, 
  FolderOpen, 
  Folder, 
  Edit, 
  Trash2, 
  Plus 
} from 'lucide-react'
import { useCategoryTree, useCategoryMutations } from '@/lib/hooks/use-categories'
import { CategoryFormDialog } from './CategoryFormDialog' // سننشئه بالأسفل
import { DeleteConfirm } from '@/components/admin/shared' // افترض وجوده من الكود السابق

export function CategoryTreeTable() {
  const { data: categories = [], isLoading } = useCategoryTree()
  const [expanded, setExpanded] = useState<ExpandedState>({}) // الكل مطوي افتراضياً
  
  // State for Edit/Create Dialog
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [preselectedParentId, setPreselectedParentId] = useState<string | null>(null)

  const { deleteCategory } = useCategoryMutations()

  const columns = useMemo<ColumnDef<Category>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'اسم التصنيف',
        cell: ({ row }) => {
          return (
            <div 
              className="flex items-center gap-2"
              style={{ paddingRight: `${row.depth * 20}px` }} // Indentation Magic ✨
            >
              {row.getCanExpand() ? (
                <button
                  onClick={row.getToggleExpandedHandler()}
                  className="p-1 hover:bg-muted rounded"
                >
                  {row.getIsExpanded() ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                  )}
                </button>
              ) : (
                <span className="w-6" /> // Spacer
              )}
              
              {row.getIsExpanded() ? (
                <FolderOpen className="h-4 w-4 text-primary" />
              ) : (
                <Folder className="h-4 w-4 text-muted-foreground" />
              )}
              
              <span className="font-medium">{row.original.name}</span>
            </div>
          )
        },
      },
      {
        accessorKey: 'slug',
        header: 'الرابط (Slug)',
        cell: ({ row }) => <code className="text-xs bg-muted px-2 py-1 rounded">{row.original.slug}</code>
      },
      {
        accessorKey: 'isActive',
        header: 'الحالة',
        cell: ({ row }) => (
          <Badge variant={row.original.isActive ? 'default' : 'secondary'}>
            {row.original.isActive ? 'نشط' : 'غير نشط'}
          </Badge>
        ),
      },
      {
        id: 'actions',
        header: '',
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-2">
             {/* زر إضافة ابن مباشر لهذا التصنيف */}
            <Button
              variant="ghost"
              size="icon"
              title="إضافة تصنيف فرعي"
              onClick={() => {
                setSelectedCategory(null) // Create Mode
                setPreselectedParentId(row.original._id)
                setDialogOpen(true)
              }}
            >
              <Plus className="h-4 w-4 text-green-600" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setSelectedCategory(row.original) // Edit Mode
                setPreselectedParentId(null)
                setDialogOpen(true)
              }}
            >
              <Edit className="h-4 w-4 text-blue-600" />
            </Button>

            <DeleteConfirm
              itemName={row.original.name}
              onConfirm={() => deleteCategory.mutateAsync(row.original._id)}
            />
          </div>
        ),
      },
    ],
    []
  )

  const table = useReactTable({
    data: categories,
    columns,
    state: { expanded },
    onExpandedChange: setExpanded,
    getSubRows: (row) => row.children, // 🔥 The Secret Sauce: إخبار الجدول بمكان الأبناء
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(), // لتفعيل التوسع
    getRowId: (row) => row._id,
  })

  if (isLoading) return <div>جاري التحميل...</div>

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold tracking-tight">التصنيفات</h2>
        <Button onClick={() => {
          setSelectedCategory(null)
          setPreselectedParentId(null)
          setDialogOpen(true)
        }}>
          <Plus className="mr-2 h-4 w-4" /> إضافة تصنيف جديد
        </Button>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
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
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="group"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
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
                  className="h-24 text-center"
                >
                  لا توجد تصنيفات.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* نموذج الإضافة/التعديل */}
      <CategoryFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        categoryToEdit={selectedCategory}
        defaultParentId={preselectedParentId}
      />
    </div>
  )
}
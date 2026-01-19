// components/admin/categories/CategoryFormDialog.tsx
'use client'

import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { ParentCategorySelect } from './ParentCategorySelect'
import { useCategoryMutations } from '@/lib/hooks/use-categories'
import { Category } from '@/types/category'

const formSchema = z.object({
  name: z.string().min(2, 'الاسم يجب أن يكون حرفين على الأقل'),
  description: z.string().optional(),
  parent: z.string().nullable(), // Nullable for Root
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().default(0),
})

interface CategoryFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  categoryToEdit?: Category | null
  defaultParentId?: string | null
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  categoryToEdit,
  defaultParentId,
}: CategoryFormDialogProps) {
  const { createCategory, updateCategory } = useCategoryMutations()
  const isEditing = !!categoryToEdit

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      description: '',
      parent: null,
      isActive: true,
      sortOrder: 0,
    },
  })

  // Hydrate Form on Edit or Reset on Create
  useEffect(() => {
    if (open) {
      if (categoryToEdit) {
        form.reset({
          name: categoryToEdit.name,
          description: categoryToEdit.description || '',
          parent: categoryToEdit.parent?._id || null, // لاحظ أننا نأخذ الـ _id
          isActive: categoryToEdit.isActive,
          sortOrder: categoryToEdit.sortOrder,
        })
      } else {
        form.reset({
          name: '',
          description: '',
          parent: defaultParentId || null, // Pre-select parent if clicking "+"
          isActive: true,
          sortOrder: 0,
        })
      }
    }
  }, [open, categoryToEdit, defaultParentId, form])

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      if (isEditing) {
        await updateCategory.mutateAsync({
          id: categoryToEdit._id,
          data: values,
        })
      } else {
        await createCategory.mutateAsync(values)
      }
      onOpenChange(false)
    } catch (error) {
      // Error is handled in hook toast
    }
  }

  const isLoading = createCategory.isPending || updateCategory.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'تعديل التصنيف' : 'إضافة تصنيف جديد'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>اسم التصنيف</FormLabel>
                  <FormControl>
                    <Input placeholder="مثال: ملابس رجالي" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="parent"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>التصنيف الأب</FormLabel>
                  <FormControl>
                    <ParentCategorySelect
                      value={field.value || undefined}
                      onChange={field.onChange}
                      currentCategoryId={categoryToEdit?._id}
                    />
                  </FormControl>
                  <FormDescription>
                    اتركه فارغاً لإنشاء تصنيف رئيسي (Root)
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="sortOrder"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>الترتيب</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel>تفعيل التصنيف</FormLabel>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                إلغاء
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'جاري الحفظ...' : 'حفظ'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

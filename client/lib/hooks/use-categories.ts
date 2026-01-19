// lib/hooks/use-categories.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios' // أو استخدم instance الخاص بك
import { Category } from '@/types/category'
import { toast } from 'sonner'

// 1. Fetch Tree (للجدول)
export const useCategoryTree = () => {
  return useQuery({
    queryKey: ['categories-tree'],
    queryFn: async () => {
      const { data } = await axios.get('/api/categories/tree')
      return data.data.categories as Category[]
    },
  })
}

// 2. Fetch Flat List (للـ Select Box)
export const useCategoryFlatList = () => {
  return useQuery({
    queryKey: ['categories-flat'],
    queryFn: async () => {
      // نطلب limit=1000 لجلب الكل لأننا نحتاجهم في الـ Select
      const { data } = await axios.get('/api/categories?limit=1000') 
      return data.data.categories as Category[]
    },
  })
}

// 3. Mutations (Create, Update, Delete)
export const useCategoryMutations = () => {
  const queryClient = useQueryClient()

  const createCategory = useMutation({
    mutationFn: (data: Partial<Category>) => axios.post('/api/categories', data),
    onSuccess: () => {
      toast.success('تم إنشاء التصنيف بنجاح')
      queryClient.invalidateQueries({ queryKey: ['categories-tree'] })
      queryClient.invalidateQueries({ queryKey: ['categories-flat'] })
    },
  })

  const updateCategory = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Category> }) => 
      axios.patch(`/api/categories/${id}`, data),
    onSuccess: () => {
      toast.success('تم تحديث التصنيف بنجاح')
      queryClient.invalidateQueries({ queryKey: ['categories-tree'] })
      queryClient.invalidateQueries({ queryKey: ['categories-flat'] })
    },
  })

  const deleteCategory = useMutation({
    mutationFn: (id: string) => axios.delete(`/api/categories/${id}`),
    onSuccess: () => {
      toast.success('تم حذف التصنيف بنجاح')
      queryClient.invalidateQueries({ queryKey: ['categories-tree'] })
      queryClient.invalidateQueries({ queryKey: ['categories-flat'] })
    },
  })

  return { createCategory, updateCategory, deleteCategory }
}
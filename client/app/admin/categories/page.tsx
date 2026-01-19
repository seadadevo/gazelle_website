import { Metadata } from 'next'
import { CategoryTreeTable } from '@/components/admin/categories/CategoryTreeTable'

export const metadata: Metadata = {
  title: 'إدارة التصنيفات | لوحة التحكم',
  description: 'عرض وإدارة شجرة التصنيفات',
}

export default function CategoriesPage() {
  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      {/* الكومبوننت ده (CategoryTreeTable) 
        يحتوي بالفعل على العنوان (Page Header) وزر الإضافة والجدول 
      */}
      <CategoryTreeTable />
    </div>
  )
}
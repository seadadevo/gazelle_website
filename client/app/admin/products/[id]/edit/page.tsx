'use client'

import { use } from 'react'
import { useQuery } from '@tanstack/react-query'
import { productsApi } from '@/lib/api/dashboard'
import { ProductForm } from '@/components/admin/product-form'
import { Loader2 } from 'lucide-react'

interface EditProductPageProps {
    params: Promise<{ id: string }>
}

export default function EditProductPage({ params }: EditProductPageProps) {
    // Next.js 15: params is a Promise, unwrap it
    const { id } = use(params)
    
    const { data: product, isLoading, error } = useQuery({
        queryKey: ['product', id],
        queryFn: () => productsApi.getById(id),
        enabled: !!id,
    })

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    if (error || !product) {
        return (
            <div className="p-8 text-center text-destructive">
                عذراً، لم يتم العثور على المنتج أو حدث خطأ في التحميل.
            </div>
        )
    }

    return <ProductForm initialData={product} isEditing />
}

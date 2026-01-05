'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useAuthStore } from '@/store/auth-store'
import { authApi } from '@/lib/api/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { User, Mail, Shield, Calendar, Lock, Loader2, Check } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

const passwordSchema = z
    .object({
        currentPassword: z.string().min(1, 'كلمة المرور الحالية مطلوبة'),
        newPassword: z.string().min(8, 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'),
        confirmPassword: z.string(),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
        message: 'كلمتا المرور غير متطابقتين',
        path: ['confirmPassword'],
    })

type PasswordFormData = z.infer<typeof passwordSchema>

export default function ProfilePage() {
    const router = useRouter()
    const { user } = useAuthStore()
    const [successMessage, setSuccessMessage] = useState('')
    const [errorMessage, setErrorMessage] = useState('')

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<PasswordFormData>({
        resolver: zodResolver(passwordSchema),
    })

    const passwordMutation = useMutation({
        mutationFn: authApi.updatePassword,
        onSuccess: () => {
            setSuccessMessage('تم تحديث كلمة المرور بنجاح')
            setErrorMessage('')
            reset()
            setTimeout(() => setSuccessMessage(''), 3000)
        },
        onError: (error: any) => {
            setErrorMessage(error.response?.data?.message || 'حدث خطأ أثناء تحديث كلمة المرور')
            setSuccessMessage('')
        },
    })

    const onSubmit = (data: PasswordFormData) => {
        passwordMutation.mutate(data)
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('ar-SA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        })
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">الملف الشخصي</h1>
                <p className="text-muted-foreground">إدارة معلومات حسابك</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* User Info Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5 text-primary" />
                            معلومات الحساب
                        </CardTitle>
                        <CardDescription>معلوماتك الشخصية في النظام</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Avatar */}
                        <div className="flex items-center gap-4">
                            <div className="h-20 w-20 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-2xl font-bold text-primary-foreground">
                                {user?.name?.charAt(0) || 'A'}
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold">{user?.name || 'مستخدم'}</h3>
                                <Badge variant={user?.role === 'admin' ? 'default' : 'secondary'}>
                                    {user?.role === 'admin' ? 'مدير' : 'مستخدم'}
                                </Badge>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                                <Mail className="h-5 w-5 text-muted-foreground" />
                                <div>
                                    <p className="text-sm text-muted-foreground">البريد الإلكتروني</p>
                                    <p className="font-medium" dir="ltr">{user?.email}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                                <Shield className="h-5 w-5 text-muted-foreground" />
                                <div>
                                    <p className="text-sm text-muted-foreground">الصلاحية</p>
                                    <p className="font-medium">
                                        {user?.role === 'admin' ? 'مدير النظام' : 'مستخدم عادي'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                                <Calendar className="h-5 w-5 text-muted-foreground" />
                                <div>
                                    <p className="text-sm text-muted-foreground">تاريخ الانضمام</p>
                                    <p className="font-medium">
                                        {user?.createdAt ? formatDate(user.createdAt) : 'غير متوفر'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Password Change Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Lock className="h-5 w-5 text-primary" />
                            تغيير كلمة المرور
                        </CardTitle>
                        <CardDescription>حافظ على أمان حسابك</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            {successMessage && (
                                <div className="p-3 text-sm text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400 rounded-md border border-green-200 dark:border-green-800 flex items-center gap-2">
                                    <Check className="h-4 w-4" />
                                    {successMessage}
                                </div>
                            )}

                            {errorMessage && (
                                <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md border border-destructive/20">
                                    {errorMessage}
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="currentPassword">كلمة المرور الحالية</Label>
                                <Input
                                    id="currentPassword"
                                    type="password"
                                    placeholder="••••••••"
                                    {...register('currentPassword')}
                                />
                                {errors.currentPassword && (
                                    <p className="text-sm text-destructive">
                                        {errors.currentPassword.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="newPassword">كلمة المرور الجديدة</Label>
                                <Input
                                    id="newPassword"
                                    type="password"
                                    placeholder="••••••••"
                                    {...register('newPassword')}
                                />
                                {errors.newPassword && (
                                    <p className="text-sm text-destructive">
                                        {errors.newPassword.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">تأكيد كلمة المرور</Label>
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    placeholder="••••••••"
                                    {...register('confirmPassword')}
                                />
                                {errors.confirmPassword && (
                                    <p className="text-sm text-destructive">
                                        {errors.confirmPassword.message}
                                    </p>
                                )}
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={passwordMutation.isPending}
                            >
                                {passwordMutation.isPending ? (
                                    <>
                                        <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                                        جاري الحفظ...
                                    </>
                                ) : (
                                    'تحديث كلمة المرور'
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}

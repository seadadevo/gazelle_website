'use client'

import { cn } from '@/lib/utils'

interface SkeletonProps {
    className?: string
}

export function Skeleton({ className }: SkeletonProps) {
    return (
        <div
            className={cn(
                'animate-pulse rounded-md bg-muted',
                className
            )}
        />
    )
}

// Pre-built skeleton variants for common use cases
export function SkeletonText({ className }: SkeletonProps) {
    return <Skeleton className={cn('h-4 w-full', className)} />
}

export function SkeletonTitle({ className }: SkeletonProps) {
    return <Skeleton className={cn('h-8 w-48', className)} />
}

export function SkeletonAvatar({ className }: SkeletonProps) {
    return <Skeleton className={cn('h-10 w-10 rounded-full', className)} />
}

export function SkeletonButton({ className }: SkeletonProps) {
    return <Skeleton className={cn('h-10 w-24 rounded-lg', className)} />
}

export function SkeletonCard({ className }: SkeletonProps) {
    return (
        <div className={cn('rounded-xl border bg-card p-6 space-y-4', className)}>
            <div className="flex items-center justify-between">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-5 w-5 rounded" />
            </div>
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-4 w-40" />
        </div>
    )
}

export function SkeletonTableRow({ className }: SkeletonProps) {
    return (
        <div className={cn('flex items-center gap-4 p-4 border-b', className)}>
            <Skeleton className="h-12 w-12 rounded-lg shrink-0" />
            <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-20" />
            </div>
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-8 w-20 rounded" />
        </div>
    )
}

// Admin Dashboard Loading Skeleton
export function AdminDashboardSkeleton() {
    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="space-y-2">
                <Skeleton className="h-9 w-40" />
                <Skeleton className="h-5 w-64" />
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {[...Array(4)].map((_, i) => (
                    <SkeletonCard key={i} />
                ))}
            </div>

            {/* Charts */}
            <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border bg-card p-6 space-y-4">
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-[300px] w-full rounded-lg" />
                </div>
                <div className="rounded-xl border bg-card p-6 space-y-4">
                    <Skeleton className="h-6 w-40" />
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-[300px] w-full rounded-lg" />
                </div>
            </div>
        </div>
    )
}

// Admin Layout Loading Skeleton
export function AdminLayoutSkeleton() {
    return (
        <div className="min-h-screen bg-background flex">
            {/* Sidebar Skeleton */}
            <aside className="fixed right-0 top-0 z-40 h-screen w-64 border-l bg-card">
                <div className="flex h-full flex-col">
                    {/* Logo */}
                    <div className="flex h-16 items-center justify-between border-b px-4">
                        <Skeleton className="h-7 w-16" />
                        <Skeleton className="h-8 w-8 rounded-lg" />
                    </div>

                    {/* Menu Items */}
                    <div className="flex-1 p-4 space-y-2">
                        {[...Array(8)].map((_, i) => (
                            <Skeleton key={i} className="h-10 w-full rounded-lg" />
                        ))}
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 mr-64">
                {/* Navbar Skeleton */}
                <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
                    <div className="flex h-16 items-center gap-4 px-6">
                        <div className="flex-1 space-y-1">
                            <Skeleton className="h-5 w-32" />
                            <Skeleton className="h-3 w-20" />
                        </div>
                        <div className="flex items-center gap-2">
                            <Skeleton className="h-9 w-9 rounded-lg" />
                            <Skeleton className="h-9 w-9 rounded-lg" />
                            <Skeleton className="h-8 w-px bg-border" />
                            <Skeleton className="h-9 w-9 rounded-lg" />
                            <Skeleton className="h-9 w-9 rounded-lg" />
                        </div>
                    </div>
                </header>

                {/* Content Skeleton */}
                <main className="p-6">
                    <AdminDashboardSkeleton />
                </main>
            </div>
        </div>
    )
}

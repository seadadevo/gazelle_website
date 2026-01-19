import { Suspense } from 'react'
import { getUsers, getUsersStats } from '@/lib/api/server'
import { DataCard, TableSkeleton } from '@/components/admin/shared'
import {
  UsersTable,
  UsersFilters,
  UsersHeader,
  UsersStats,
} from '@/components/admin/users/users-table'

interface PageProps {
  searchParams: Promise<{ page?: string; search?: string }>
}

export default async function UsersPage({ searchParams }: PageProps) {
  const params = await searchParams
  const page = Number(params.page) || 1
  const search = params.search || ''

  // Server-side data fetching
  let usersData
  let statsData
  try {
    ;[usersData, statsData] = await Promise.all([
      getUsers({ page, limit: 10, search: search || undefined }),
      getUsersStats(),
    ])
  } catch (error) {
    usersData = { data: { users: [] }, results: 0, pagination: null }
    statsData = { data: { total: 0, active: 0, inactive: 0 } }
  }

  const users = usersData?.data?.users || []
  const pagination = usersData?.pagination
  const stats = statsData?.data || { total: 0, active: 0, inactive: 0 }

  return (
    <div className="space-y-6">
      <UsersHeader />

      <UsersStats
        total={stats.total}
        active={stats.active}
        inactive={stats.inactive}
      />

      <DataCard
        title="قائمة المستخدمين"
        description={`${usersData?.results || 0} مستخدم`}
      >
        <div className="space-y-4">
          <UsersFilters searchValue={search} />

          <Suspense fallback={<TableSkeleton rows={5} />}>
            <UsersTable
              users={users}
              pagination={pagination ? {
                currentPage: pagination.currentPage,
                totalPages: pagination.totalPages,
                totalResults: pagination.totalResults || usersData?.results || 0,
              } : undefined}
            />
          </Suspense>
        </div>
      </DataCard>
    </div>
  )
}

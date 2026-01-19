'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { usersApi, User } from '@/lib/api/dashboard'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  PageHeader,
  DataTable,
  StatsGrid,
  StatCard,
  URLPagination,
  SearchInput,
  FiltersBar,
  DeleteConfirm,
  RowActions,
  ActiveBadge,
  RoleBadge,
  type Column,
} from '@/components/admin/shared'
import { revalidateUsers } from '@/lib/actions/revalidate'
import { Users, UserCheck, UserX, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react'

// ============ Users Stats ============
interface UsersStatsProps {
  total: number
  active: number
  inactive: number
}

export function UsersStats({ total, active, inactive }: UsersStatsProps) {
  return (
    <StatsGrid columns={3}>
      <StatCard
        title="إجمالي المستخدمين"
        value={total}
        icon={Users}
        color="primary"
      />
      <StatCard
        title="المستخدمين النشطين"
        value={active}
        icon={UserCheck}
        color="green"
      />
      <StatCard
        title="المستخدمين المعطلين"
        value={inactive}
        icon={UserX}
        color="red"
      />
    </StatsGrid>
  )
}

// ============ Users Table ============
interface UsersTableProps {
  users: User[]
  pagination?: {
    currentPage: number
    totalPages: number
    totalResults: number
  }
}

export function UsersTable({ users, pagination }: UsersTableProps) {
  const queryClient = useQueryClient()

  const deleteMutation = useMutation({
    mutationFn: usersApi.delete,
    onSuccess: async () => {
      await revalidateUsers()
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })

  const toggleActiveMutation = useMutation({
    mutationFn: usersApi.toggleActive,
    onSuccess: async () => {
      await revalidateUsers()
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const columns: Column<User>[] = [
    {
      key: 'user',
      header: 'المستخدم',
      render: (user) => (
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">{user.name}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: 'الدور',
      render: (user) => <RoleBadge role={user.role} />,
    },
    {
      key: 'status',
      header: 'الحالة',
      render: (user) => <ActiveBadge isActive={user.isActive} />,
    },
    {
      key: 'phone',
      header: 'الهاتف',
      render: (user) => (
        <span className="text-sm text-muted-foreground">{user.phone || '-'}</span>
      ),
    },
    {
      key: 'createdAt',
      header: 'تاريخ التسجيل',
      render: (user) => (
        <span className="text-sm text-muted-foreground">{formatDate(user.createdAt)}</span>
      ),
    },
    {
      key: 'actions',
      header: 'الإجراءات',
      className: 'text-center',
      render: (user) => (
        <RowActions
          actions={[
            {
              label: user.isActive ? 'تعطيل' : 'تفعيل',
              icon: user.isActive ? <ToggleLeft className="h-4 w-4" /> : <ToggleRight className="h-4 w-4" />,
              onClick: () => toggleActiveMutation.mutate(user._id),
            },
            {
              label: 'حذف',
              icon: <Trash2 className="h-4 w-4" />,
              onClick: () => deleteMutation.mutate(user._id),
              variant: 'destructive',
              separator: true,
            },
          ]}
        />
      ),
    },
  ]

  return (
    <>
      <DataTable
        columns={columns}
        data={users}
        keyField="_id"
        emptyIcon={<Users className="h-12 w-12 text-muted-foreground" />}
        emptyTitle="لا يوجد مستخدمين"
        emptyDescription="لم يتم العثور على مستخدمين"
      />

      {pagination && pagination.totalPages > 1 && (
        <URLPagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalResults={pagination.totalResults}
        />
      )}
    </>
  )
}

// ============ Users Filters ============
interface UsersFiltersProps {
  searchValue?: string
}

export function UsersFilters({ searchValue }: UsersFiltersProps) {
  return (
    <FiltersBar>
      <SearchInput
        placeholder="ابحث عن مستخدم..."
        defaultValue={searchValue}
        className="flex-1"
      />
    </FiltersBar>
  )
}

// ============ Users Header ============
export function UsersHeader() {
  return (
    <PageHeader
      title="المستخدمين"
      description="إدارة مستخدمي النظام وصلاحياتهم"
      icon={Users}
    />
  )
}

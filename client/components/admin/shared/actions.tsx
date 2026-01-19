'use client'

import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Loader2, MoreHorizontal, Edit, Trash2, Eye, ToggleLeft, ToggleRight } from 'lucide-react'

// ============ Action Button ============
interface ActionButtonProps {
  icon: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  loading?: boolean
  variant?: 'ghost' | 'outline' | 'default' | 'destructive'
  size?: 'default' | 'sm' | 'icon'
  title?: string
  className?: string
}

export function ActionButton({
  icon,
  onClick,
  disabled,
  loading,
  variant = 'ghost',
  size = 'icon',
  title,
  className,
}: ActionButtonProps) {
  return (
    <Button
      variant={variant}
      size={size}
      onClick={onClick}
      disabled={disabled || loading}
      title={title}
      className={className}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
    </Button>
  )
}

// ============ Delete Confirm Dialog ============
interface DeleteConfirmProps {
  title?: string
  description?: string
  itemName?: string
  onConfirm: () => void | Promise<void>
  loading?: boolean
  trigger?: React.ReactNode
}

export function DeleteConfirm({
  title = 'هل أنت متأكد من الحذف؟',
  description,
  itemName,
  onConfirm,
  loading,
  trigger,
}: DeleteConfirmProps) {
  const [open, setOpen] = useState(false)

  const handleConfirm = async () => {
    await onConfirm()
    setOpen(false)
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="icon">
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        )}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>
            {description || (itemName ? `سيتم حذف "${itemName}" بشكل نهائي.` : 'هذا الإجراء لا يمكن التراجع عنه.')}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>إلغاء</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin ml-2" /> : null}
            حذف
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

// ============ Row Actions Dropdown ============
interface RowAction {
  label: string
  icon?: React.ReactNode
  onClick: () => void
  variant?: 'default' | 'destructive'
  disabled?: boolean
  separator?: boolean
}

interface RowActionsProps {
  actions: RowAction[]
}

export function RowActions({ actions }: RowActionsProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {actions.map((action, index) => (
          <div key={index}>
            {action.separator && index > 0 && <DropdownMenuSeparator />}
            <DropdownMenuItem
              onClick={action.onClick}
              disabled={action.disabled}
              className={action.variant === 'destructive' ? 'text-destructive' : ''}
            >
              {action.icon && <span className="ml-2">{action.icon}</span>}
              {action.label}
            </DropdownMenuItem>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// ============ Common Icons for Actions ============
export const ActionIcons = {
  edit: <Edit className="h-4 w-4" />,
  delete: <Trash2 className="h-4 w-4" />,
  view: <Eye className="h-4 w-4" />,
  toggleOn: <ToggleRight className="h-4 w-4" />,
  toggleOff: <ToggleLeft className="h-4 w-4" />,
}

// ============ Toggle Active Hook ============
export function useToggleActive<T extends { _id: string; isActive: boolean }>(
  mutationFn: (id: string) => Promise<T>,
  queryKey: string[]
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })
}

// ============ Delete Hook ============
export function useDelete(
  mutationFn: (id: string) => Promise<void>,
  queryKey: string[]
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
    },
  })
}

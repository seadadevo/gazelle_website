'use client'

import { Badge } from '@/components/ui/badge'
import { Package } from 'lucide-react'

// ============ Status Badge ============
interface StatusBadgeProps {
  status: 'active' | 'inactive' | 'success' | 'warning' | 'error' | 'pending'
  label: string
  size?: 'default' | 'sm'
}

const statusStyles = {
  active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  inactive: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
  success: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  warning: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  error: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  pending: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
}

export function StatusBadge({ status, label, size = 'default' }: StatusBadgeProps) {
  return (
    <Badge className={`${statusStyles[status]} ${size === 'sm' ? 'text-xs' : ''}`}>
      {label}
    </Badge>
  )
}

// ============ Stock Badge ============
interface StockBadgeProps {
  quantity: number
  lowThreshold?: number
}

export function StockBadge({ quantity, lowThreshold = 5 }: StockBadgeProps) {
  if (quantity <= 0) {
    return <StatusBadge status="error" label="نفد المخزون" />
  }
  if (quantity <= lowThreshold) {
    return <StatusBadge status="warning" label={`${quantity} متبقي`} />
  }
  return <StatusBadge status="success" label={`${quantity}`} />
}

// ============ Active Badge ============
interface ActiveBadgeProps {
  isActive: boolean
}

export function ActiveBadge({ isActive }: ActiveBadgeProps) {
  return (
    <StatusBadge
      status={isActive ? 'active' : 'inactive'}
      label={isActive ? 'نشط' : 'غير نشط'}
    />
  )
}

// ============ Role Badge ============
interface RoleBadgeProps {
  role: 'admin' | 'user'
}

export function RoleBadge({ role }: RoleBadgeProps) {
  return (
    <Badge
      variant={role === 'admin' ? 'default' : 'secondary'}
      className={role === 'admin' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' : ''}
    >
      {role === 'admin' ? 'مدير' : 'مستخدم'}
    </Badge>
  )
}

// ============ Product Image ============
interface ProductImageProps {
  src?: string
  alt?: string
  size?: 'sm' | 'md' | 'lg'
}

const imageSizes = {
  sm: 'h-8 w-8',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
}

export function ProductImage({ src, alt = 'Product', size = 'md' }: ProductImageProps) {
  return (
    <div className={`${imageSizes[size]} rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0`}>
      {src ? (
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <Package className="h-1/2 w-1/2 text-muted-foreground" />
      )}
    </div>
  )
}

// ============ Color Swatch ============
interface ColorSwatchProps {
  color: string
  colorCode: string
  stock?: number
  size?: 'sm' | 'md'
}

export function ColorSwatch({ color, colorCode, stock, size = 'md' }: ColorSwatchProps) {
  const sizeClass = size === 'sm' ? 'h-5 w-5' : 'h-6 w-6'
  
  return (
    <div
      className={`${sizeClass} rounded-full border-2 border-background shadow-sm`}
      style={{ backgroundColor: colorCode }}
      title={stock !== undefined ? `${color}: ${stock}` : color}
    />
  )
}

// ============ Size Badge ============
interface SizeBadgeProps {
  size: string
  stock?: number
}

export function SizeBadge({ size, stock }: SizeBadgeProps) {
  return (
    <Badge variant="secondary" className="text-xs">
      {size}{stock !== undefined ? `: ${stock}` : ''}
    </Badge>
  )
}

// ============ Price Display ============
interface PriceDisplayProps {
  price: number
  comparePrice?: number
  currency?: string
}

export function PriceDisplay({ price, comparePrice, currency = 'جنيه' }: PriceDisplayProps) {
  return (
    <div>
      <p className="font-medium">
        {price.toLocaleString('ar-EG')} {currency}
      </p>
      {comparePrice && comparePrice > price && (
        <p className="text-sm text-muted-foreground line-through">
          {comparePrice.toLocaleString('ar-EG')} {currency}
        </p>
      )}
    </div>
  )
}

// ============ Order Status Badge ============
interface OrderStatusBadgeProps {
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
}

const orderStatusConfig = {
  pending: { label: 'قيد الانتظار', status: 'pending' as const },
  processing: { label: 'قيد المعالجة', status: 'pending' as const },
  shipped: { label: 'تم الشحن', status: 'success' as const },
  delivered: { label: 'تم التسليم', status: 'success' as const },
  cancelled: { label: 'ملغي', status: 'error' as const },
}

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const config = orderStatusConfig[status]
  return <StatusBadge status={config.status} label={config.label} />
}

// ============ Payment Status Badge ============
interface PaymentStatusBadgeProps {
  status: 'pending' | 'paid' | 'failed' | 'refunded'
}

const paymentStatusConfig = {
  pending: { label: 'قيد الانتظار', status: 'pending' as const },
  paid: { label: 'مدفوع', status: 'success' as const },
  failed: { label: 'فشل', status: 'error' as const },
  refunded: { label: 'مسترد', status: 'warning' as const },
}

export function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
  const config = paymentStatusConfig[status]
  return <StatusBadge status={config.status} label={config.label} />
}

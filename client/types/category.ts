// types/category.ts

export interface Ancestor {
  _id: string
  name: string
  slug: string
}

export interface Category {
  _id: string
  name: string
  slug: string
  description?: string
  image?: string
  parent?: {
    _id: string
    name: string
    slug: string
  } | null // يمكن أن يكون null للروت
  ancestors: Ancestor[]
  depth: number
  isActive: boolean
  sortOrder: number
  children?: Category[] // هذا يأتي من endpoint الـ /tree
  productCount?: number
  createdAt: string
  updatedAt: string
}
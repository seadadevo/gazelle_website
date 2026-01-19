// Category Management Components
export { CategoryTreeTable } from './category-tree-table'
export { ParentCategorySelect } from './parent-category-select'
export { CategoriesClient, CategoriesHeader, CategoryFormDialog, BulkProductsDialog } from './categories-client'

// Re-export types and utilities
export type {
  FlatCategory,
  CategoryTreeNode,
  FlattenedTreeCategory,
  CategoryAncestor,
} from '@/lib/utils/category-tree'

export {
  buildTree,
  buildFullPath,
  flattenTreeForTable,
  searchCategories,
  getAvailableParents,
  sortByPath,
  groupByRoot,
  getCategoryDepth,
  isDescendantOf,
  getAllCategoryIds,
  getExpandableIds,
} from '@/lib/utils/category-tree'

import { Category } from '@/lib/api/server'

// نوع البيانات الموسع للجدول (يحتوي على subRows)
export type CategoryTreeNode = Category & {
  subRows?: CategoryTreeNode[]
  depth?: number
}

// نوع البيانات المسطحة القادمة من الـ API
export type FlatCategory = Category

/**
 * دالة قوية لتحويل القائمة المسطحة إلى شجرة
 * تعالج مشاكل الترتيب وأنواع الـ Parent المختلفة
 */
export function buildTree(categories: FlatCategory[]): CategoryTreeNode[] {
  if (!categories || categories.length === 0) return []

  // 1. إنشاء خريطة (Map) لكل العناصر لسهولة الوصول
  // نستخدم any هنا مؤقتاً لتسهيل التعامل مع subRows قبل تكوينها
  const categoryMap = new Map<string, any>()

  categories.forEach((cat) => {
    // ننسخ الكائن لنضيف عليه subRows دون تعديل الأصل
    categoryMap.set(cat._id, { ...cat, subRows: [] })
  })

  const rootNodes: CategoryTreeNode[] = []

  // 2. الربط بين الآباء والأبناء
  categories.forEach((cat) => {
    const node = categoryMap.get(cat._id)
    
    // استخراج معرف الأب بدقة (سواء كان كائناً أو نصاً)
    let parentId: string | null = null
    if (cat.parent) {
      parentId = typeof cat.parent === 'string' 
        ? cat.parent 
        : (cat.parent as any)._id
    }

    if (parentId && categoryMap.has(parentId)) {
      // إذا كان له أب موجود في القائمة، أضفه لقائمة أبناء الأب
      const parent = categoryMap.get(parentId)
      parent.subRows.push(node)
    } else {
      // إذا لم يكن له أب (أو الأب غير موجود في القائمة)، فهو جذر
      rootNodes.push(node)
    }
  })

  // 3. (اختياري) ترتيب العناصر داخل كل مستوى
  // مثلاً: الأحدث يظهر في الأسفل أو حسب sortOrder
  const sortNodes = (nodes: CategoryTreeNode[]) => {
    nodes.sort((a, b) => {
      // الأولوية للـ SortOrder إذا وجد
      if ((a as any).sortOrder !== (b as any).sortOrder) {
        return ((a as any).sortOrder || 0) - ((b as any).sortOrder || 0)
      }
      // ثم حسب تاريخ الإنشاء (الأقدم فوق)
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    })

    // ترتيب الأبناء بازدياد العمق (Recursive)
    nodes.forEach(node => {
      if (node.subRows && node.subRows.length > 0) {
        sortNodes(node.subRows)
      }
    })
  }

  sortNodes(rootNodes)

  return rootNodes
}

/**
 * دالة مساعدة للحصول على معرفات كل الآباء
 * مفيدة لزر "توسيع الكل"
 */
export function getExpandableIds(nodes: CategoryTreeNode[]): Record<string, boolean> {
  let expanded: Record<string, boolean> = {}
  
  nodes.forEach(node => {
    if (node.subRows && node.subRows.length > 0) {
      expanded[node._id] = true
      expanded = { ...expanded, ...getExpandableIds(node.subRows) }
    }
  })
  
  return expanded
}

// دالة مساعدة لبناء المسار الكامل كنص (للبحث والـ Combobox)
export function buildFullPath(category: FlatCategory, separator = ' > '): string {
  if (!category.ancestors || category.ancestors.length === 0) {
    return category.name
  }
  
  const ancestorNames = category.ancestors.map((a: any) => a.name)
  return [...ancestorNames, category.name].join(separator)
}

// حساب العمق يدوياً إذا لم يأتِ من الباك اند
export function getCategoryDepth(category: FlatCategory): number {
  return category.ancestors?.length || 0
}

// تصفية الآباء المتاحين (لمنع اختيار التصنيف نفسه أو أبنائه كأب)
export function getAvailableParents(categories: FlatCategory[], excludeId?: string): FlatCategory[] {
  if (!excludeId) return categories
  
  // استبعاد التصنيف نفسه وأي تصنيف يحتوي عليه في الـ ancestors (أبناؤه)
  return categories.filter(c => {
    if (c._id === excludeId) return false
    const isDescendant = c.ancestors?.some((a: any) => a._id === excludeId)
    return !isDescendant
  })
}

// ترتيب المسارات أبجدياً للـ Combobox
export function sortByPath(categories: FlatCategory[]): FlatCategory[] {
  return [...categories].sort((a, b) => {
    const pathA = buildFullPath(a)
    const pathB = buildFullPath(b)
    return pathA.localeCompare(pathB, 'ar')
  })
}

// تجميع حسب الجذر للـ Combobox
export function groupByRoot(categories: FlatCategory[]): Map<string, FlatCategory[]> {
  const groups = new Map<string, FlatCategory[]>()
  
  categories.forEach(cat => {
    let rootName = 'تصنيفات رئيسية'
    if (cat.ancestors && cat.ancestors.length > 0) {
      rootName = cat.ancestors[0].name
    } else {
      // هذا تصنيف رئيسي نفسه
      rootName = cat.name
    }
    
    if (!groups.has(rootName)) {
      groups.set(rootName, [])
    }
    groups.get(rootName)?.push(cat)
  })
  
  return groups
}
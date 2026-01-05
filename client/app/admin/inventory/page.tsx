import { getInventory, type InventoryProduct, type InventoryStats } from '@/lib/api/server'
import { InventoryClient } from '@/components/admin/inventory/inventory-client'

export const dynamic = 'force-dynamic'

export default async function InventoryPage() {
  // Server-side data fetching
  const inventoryData = await getInventory()
  
  const products: InventoryProduct[] = inventoryData?.data?.products || []
  const stats: InventoryStats = inventoryData?.data?.stats || { totalProducts: 0, totalStock: 0, outOfStock: 0, lowStock: 0 }
  const categories = inventoryData?.data?.categories || []

  return (
    <InventoryClient
      initialProducts={products}
      initialStats={stats}
      initialCategories={categories}
    />
  )
}


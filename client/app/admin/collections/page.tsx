import { getCollections } from '@/lib/api/server'
import { CollectionsClient } from '@/components/admin/collections/collections-client'

export const dynamic = 'force-dynamic'

export default async function CollectionsPage() {
  // Server-side data fetching
  const collectionsData = await getCollections()
  const collections = collectionsData?.data?.collections || []

  return <CollectionsClient initialCollections={collections} />
}

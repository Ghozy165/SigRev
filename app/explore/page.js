import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import ExploreClient from '@/components/ExploreClient'

export default async function ExplorePage() {
  const { data: titles } = await supabase
    .from('titles')
    .select(`
      *,
      formats (
        id, type, rating_admin, rating_user_avg,
        rating_user_count, comment_count, published
      )
    `)
    .order('created_at', { ascending: false })

  return <ExploreClient titles={titles || []} />
}
import { supabase } from '@/lib/supabase'
import RankingClient from '@/components/RankingClient'

export default async function RankingPage() {
  // Ambil semua titles beserta formats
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

  return <RankingClient titles={titles || []} />
}
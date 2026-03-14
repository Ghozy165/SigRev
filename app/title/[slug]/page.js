import { supabase } from '@/lib/supabase'
import { notFound } from 'next/navigation'
import TitleDetail from '@/components/TitleDetail'

export default async function TitlePage({ params }) {
  const { slug } = await params

  const { data: title } = await supabase
    .from('titles')
    .select(`
      *,
      formats (
        id, type, review_body, rating_admin,
        rating_user_avg, rating_user_count,
        comment_count, published, created_at,
        anilist_id, anilist_score, status,
        episodes, chapters, author, studio, year
      )
    `)
    .eq('slug', slug)
    .single()

  if (!title) notFound()

    // Deduplikasi format berdasarkan type
  const seen = new Set()
  const uniqueFormats = (title.formats || []).filter(f => {
    if (seen.has(f.type)) return false
    seen.add(f.type)
    return true
  })

  const publishedFormats = title.formats
    ?.filter(f => f.published)
    .sort((a, b) => {
      const order = ['novel', 'manhwa', 'manhua', 'manga', 'anime']
      return order.indexOf(a.type) - order.indexOf(b.type)
    })

  return <TitleDetail title={title} formats={publishedFormats || []} />
}
import { supabase } from '@/lib/supabase'
import ReviewCard from '@/components/ReviewCard'

export default async function NovelPage() {
  const { data: reviews } = await supabase
    .from('reviews')
    .select('*')
    .eq('type', 'novel')
    .eq('published', true)
    .order('rating', { ascending: false })

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-4xl font-bold mb-2">Novel</h1>
      <p className="text-gray-400 mb-8">{reviews?.length || 0} review tersedia</p>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reviews?.length === 0 && (
          <p className="text-gray-400">Belum ada review novel.</p>
        )}
        {reviews?.map(review => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </main>
  )
}
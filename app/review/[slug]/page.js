import { supabase } from '@/lib/supabase'
import { notFound } from 'next/navigation'
import Comments from '@/components/Comments'
import Link from 'next/link'

export default async function ReviewPage({ params }) {
  const { slug } = await params
  const { data: review } = await supabase
    .from('reviews')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!review) notFound()

  const stars = '★'.repeat(Math.round(review.rating)) +
                '☆'.repeat(5 - Math.round(review.rating))

  return (
    <main style={{ maxWidth: '780px', margin: '0 auto', padding: '3rem 2rem' }}>

      {/* Back */}
      <Link href="/" style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        color: '#6b7280', fontSize: '0.82rem', textDecoration: 'none',
        marginBottom: '2rem', fontFamily: 'JetBrains Mono, monospace',
      }}>
        ← Kembali
      </Link>

      {/* Badge */}
      <div style={{ marginBottom: '1rem' }}>
        <span style={{
          padding: '4px 12px', borderRadius: '100px',
          fontFamily: 'JetBrains Mono, monospace', fontSize: '0.7rem',
          background: review.type === 'novel' ? 'rgba(99,102,241,0.15)' : 'rgba(16,185,129,0.15)',
          color: review.type === 'novel' ? '#a5b4fc' : '#6ee7b7',
          border: review.type === 'novel' ? '1px solid rgba(99,102,241,0.3)' : '1px solid rgba(16,185,129,0.3)',
        }}>
          {review.type === 'novel' ? 'Novel' : 'Komik'} · {review.genre}
        </span>
      </div>

      {/* Title */}
      <h1 style={{
        fontFamily: 'Syne, sans-serif', fontWeight: 800,
        fontSize: '3rem', lineHeight: 1.05,
        letterSpacing: '-1px', marginBottom: '0.5rem',
      }}>
        {review.title}
      </h1>
      <p style={{ color: '#6b7280', fontSize: '1rem', marginBottom: '1.2rem' }}>
        {review.author}
      </p>

      {/* Rating */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2.5rem' }}>
        <span style={{ color: '#f59e0b', fontSize: '1.4rem' }}>{stars}</span>
        <span style={{
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '1rem', color: '#6b7280',
        }}>
          {review.rating} / 5.0
        </span>
      </div>

      {/* Synopsis */}
      {review.synopsis && (
        <div style={{
          background: '#0f1420', border: '1px solid rgba(255,255,255,0.06)',
          borderLeft: '3px solid #6366f1',
          borderRadius: '0 12px 12px 0', padding: '1.2rem 1.5rem',
          marginBottom: '2rem',
        }}>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace', fontSize: '0.65rem',
            color: '#6366f1', letterSpacing: '1px', textTransform: 'uppercase',
            marginBottom: '0.6rem',
          }}>
            Sinopsis
          </div>
          <p style={{ color: '#9ca3af', lineHeight: 1.7, fontSize: '0.95rem' }}>
            {review.synopsis}
          </p>
        </div>
      )}

      {/* Review Body */}
      <div style={{
        color: '#d1d5db', lineHeight: 1.85,
        fontSize: '1.05rem', marginBottom: '1rem',
      }}>
        {review.review_body}
      </div>

      {/* Comments */}
      <Comments reviewId={review.id} />

    </main>
  )
}

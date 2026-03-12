import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import RankingList from '@/components/RankingList'

const coverColors = [
  'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
  'linear-gradient(135deg, #0f1f0f 0%, #14532d 100%)',
  'linear-gradient(135deg, #1f0f0f 0%, #7f1d1d 100%)',
  'linear-gradient(135deg, #0f0f1f 0%, #2e1065 100%)',
  'linear-gradient(135deg, #1a0f2e 0%, #4c1d95 100%)',
  'linear-gradient(135deg, #0f1f1f 0%, #134e4a 100%)',
]

const medalColors = ['#f59e0b', '#9ca3af', '#b45309']

export default async function RankingPage() {
  const { data: novels } = await supabase
    .from('reviews')
    .select('*')
    .eq('type', 'novel')
    .eq('published', true)
    .order('rating', { ascending: false })
    .limit(10)

  const { data: comics } = await supabase
    .from('reviews')
    .select('*')
    .eq('type', 'comic')
    .eq('published', true)
    .order('rating', { ascending: false })
    .limit(10)

  const { data: all } = await supabase
    .from('reviews')
    .select('*')
    .eq('published', true)
    .order('rating', { ascending: false })
    .limit(3)

  return (
    <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 2.5rem' }}>

      {/* Header */}
      <div style={{ marginBottom: '3rem' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: 'rgba(99,102,241,0.1)',
          border: '1px solid rgba(99,102,241,0.25)',
          borderRadius: '100px', padding: '5px 14px',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '0.7rem', color: '#818cf8',
          marginBottom: '1.2rem',
        }}>
          🏆 Diperbarui setiap saat
        </div>
        <h1 style={{
          fontFamily: 'Syne, sans-serif', fontWeight: 800,
          fontSize: '3rem', letterSpacing: '-1.5px',
          lineHeight: 1.1, marginBottom: '0.8rem',
        }}>
          Peringkat{' '}
          <span style={{
            background: 'linear-gradient(135deg, #6366f1, #a78bfa)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            Terbaik
          </span>
        </h1>
        <p style={{ color: '#6b7280', fontSize: '1rem', lineHeight: 1.6 }}>
          Review dengan rating tertinggi dari semua kategori
        </p>
      </div>

      {/* TOP 3 PODIUM */}
      {all && all.length > 0 && (
        <div style={{ marginBottom: '4rem' }}>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace', fontSize: '0.7rem',
            color: '#6b7280', letterSpacing: '0.5px',
            textTransform: 'uppercase', marginBottom: '1.2rem',
          }}>
            ✦ Top 3 Semua Kategori
          </div>
          <div style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${all.length}, 1fr)`,
            gap: '1rem',
          }}>
            {all.map((review, i) => {
              const stars = '★'.repeat(Math.round(review.rating)) +
                            '☆'.repeat(5 - Math.round(review.rating))
              const isNovel = review.type === 'novel'
              return (
                <Link key={review.id} href={`/review/${review.slug}`} style={{ textDecoration: 'none' }}>
                  <div style={{
                    background: i === 0
                      ? 'linear-gradient(135deg, rgba(245,158,11,0.1), rgba(245,158,11,0.05))'
                      : '#0f1420',
                    border: `1px solid ${i === 0 ? 'rgba(245,158,11,0.3)' : 'rgba(255,255,255,0.06)'}`,
                    borderRadius: '16px', overflow: 'hidden',
                    position: 'relative',
                  }}>

                    {/* Rank Badge */}
                    <div style={{
                      position: 'absolute', top: '12px', left: '12px', zIndex: 2,
                      width: '32px', height: '32px', borderRadius: '50%',
                      background: medalColors[i] || '#374151',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'Syne, sans-serif', fontWeight: 800,
                      fontSize: '0.9rem', color: 'white',
                      boxShadow: `0 0 15px ${medalColors[i] || '#374151'}66`,
                    }}>
                      {i + 1}
                    </div>

                    {/* Cover */}
                    <div style={{
                      height: '160px',
                      background: coverColors[i % coverColors.length],
                      display: 'flex', alignItems: 'flex-end',
                      justifyContent: 'flex-end', padding: '0.8rem',
                      position: 'relative',
                    }}>
                      <div style={{
                        position: 'absolute', inset: 0,
                        background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 60%)',
                      }} />
                      <span style={{
                        position: 'relative', zIndex: 1,
                        padding: '3px 8px', borderRadius: '6px',
                        fontFamily: 'JetBrains Mono, monospace', fontSize: '0.62rem',
                        background: isNovel ? 'rgba(99,102,241,0.25)' : 'rgba(16,185,129,0.2)',
                        color: isNovel ? '#a5b4fc' : '#6ee7b7',
                        border: isNovel
                          ? '1px solid rgba(99,102,241,0.3)'
                          : '1px solid rgba(16,185,129,0.25)',
                      }}>
                        {isNovel ? 'Novel' : 'Komik'}
                      </span>
                    </div>

                    {/* Body */}
                    <div style={{ padding: '1rem 1.2rem' }}>
                      <div style={{
                        fontFamily: 'JetBrains Mono, monospace', fontSize: '0.65rem',
                        color: '#6b7280', marginBottom: '0.4rem', textTransform: 'uppercase',
                      }}>
                        {review.genre}
                      </div>
                      <div style={{
                        fontFamily: 'Syne, sans-serif', fontWeight: 700,
                        fontSize: '1rem', color: '#e8eaf0',
                        marginBottom: '0.2rem', lineHeight: 1.3,
                      }}>
                        {review.title}
                      </div>
                      <div style={{
                        fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.8rem',
                      }}>
                        {review.author}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ color: '#f59e0b', fontSize: '0.8rem' }}>{stars}</span>
                        <span style={{
                          fontFamily: 'JetBrains Mono, monospace',
                          fontSize: '0.8rem', color: '#f59e0b', fontWeight: 600,
                        }}>
                          {review.rating}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* NOVEL & KOMIK SIDE BY SIDE */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <RankingList title="📖 Novel" items={novels} />
        <RankingList title="🎨 Komik" items={comics} />
      </div>

    </main>
  )
}
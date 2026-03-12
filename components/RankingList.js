'use client'
import Link from 'next/link'

const coverColors = [
  'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
  'linear-gradient(135deg, #0f1f0f 0%, #14532d 100%)',
  'linear-gradient(135deg, #1f0f0f 0%, #7f1d1d 100%)',
  'linear-gradient(135deg, #0f0f1f 0%, #2e1065 100%)',
  'linear-gradient(135deg, #1a0f2e 0%, #4c1d95 100%)',
  'linear-gradient(135deg, #0f1f1f 0%, #134e4a 100%)',
]

export default function RankingList({ title, items }) {
  if (!items || items.length === 0) {
    return (
      <div style={{
        background: '#0f1420', border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '16px', padding: '2rem', textAlign: 'center',
        color: '#6b7280', fontSize: '0.9rem',
      }}>
        Belum ada review.
      </div>
    )
  }

  return (
    <div style={{
      background: '#0f1420',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: '16px', overflow: 'hidden',
    }}>
      <div style={{
        padding: '1.2rem 1.5rem',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '1rem',
      }}>
        {title}
      </div>

      {items.map((review, i) => {
        const stars = '★'.repeat(Math.round(review.rating)) +
                      '☆'.repeat(5 - Math.round(review.rating))
        const rankColor = i === 0 ? '#f59e0b' : i === 1 ? '#9ca3af' : i === 2 ? '#b45309' : '#374151'

        return (
          <Link key={review.id} href={`/review/${review.slug}`} style={{ textDecoration: 'none' }}>
            <div
              style={{
                display: 'flex', alignItems: 'center', gap: '1rem',
                padding: '1rem 1.5rem',
                borderBottom: i < items.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div style={{
                fontFamily: 'Syne, sans-serif', fontWeight: 800,
                fontSize: '1.3rem', minWidth: '28px',
                color: rankColor, textAlign: 'center',
              }}>
                {i + 1}
              </div>

              <div style={{
                width: '42px', height: '56px', borderRadius: '6px', flexShrink: 0,
                background: coverColors[i % coverColors.length],
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <span style={{ fontSize: '0.55rem', color: 'rgba(255,255,255,0.4)', textAlign: 'center', padding: '0 3px', lineHeight: 1.3 }}>
                  {review.title}
                </span>
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{
                  fontFamily: 'Syne, sans-serif', fontWeight: 700,
                  fontSize: '0.88rem', color: '#e8eaf0', marginBottom: '2px',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {review.title}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#6b7280', marginBottom: '4px' }}>
                  {review.author}
                </div>
                <div style={{
                  fontFamily: 'JetBrains Mono, monospace', fontSize: '0.62rem',
                  color: '#4b5563', textTransform: 'uppercase',
                }}>
                  {review.genre}
                </div>
              </div>

              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '0.88rem', color: '#f59e0b',
                  fontWeight: 600, marginBottom: '2px',
                }}>
                  {review.rating}
                </div>
                <div style={{ color: '#f59e0b', fontSize: '0.6rem', letterSpacing: '1px' }}>
                  {stars}
                </div>
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
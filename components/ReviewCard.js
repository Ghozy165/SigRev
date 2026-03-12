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

export default function ReviewCard({ review, index = 0 }) {
  const stars = '★'.repeat(Math.round(review.rating)) +
                '☆'.repeat(5 - Math.round(review.rating))
  const color = coverColors[index % coverColors.length]
  const isNovel = review.type === 'novel'

  return (
    <Link href={`/review/${review.slug}`} style={{ textDecoration: 'none' }}>
      <div style={{
        background: '#0f1420',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '14px', overflow: 'hidden',
        cursor: 'pointer', transition: 'all 0.25s',
      }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'translateY(-3px)'
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'
          e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.4)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'translateY(0)'
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
          e.currentTarget.style.boxShadow = 'none'
        }}
      >
        {/* Cover */}
        <div style={{
          height: '140px', background: color,
          display: 'flex', alignItems: 'flex-end',
          justifyContent: 'space-between', padding: '0.8rem',
          position: 'relative',
        }}>
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 60%)',
          }} />
          <span style={{
            fontFamily: 'Syne, sans-serif', fontWeight: 700,
            fontSize: '0.82rem', color: 'rgba(255,255,255,0.9)',
            lineHeight: 1.3, position: 'relative', zIndex: 1,
          }}>
            {review.title}
          </span>
          <span style={{
            position: 'relative', zIndex: 1,
            padding: '3px 8px', borderRadius: '6px',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '0.62rem', fontWeight: 500,
            background: isNovel ? 'rgba(99,102,241,0.25)' : 'rgba(16,185,129,0.2)',
            color: isNovel ? '#a5b4fc' : '#6ee7b7',
            border: isNovel ? '1px solid rgba(99,102,241,0.3)' : '1px solid rgba(16,185,129,0.25)',
          }}>
            {isNovel ? 'Novel' : 'Komik'}
          </span>
        </div>

        {/* Body */}
        <div style={{ padding: '1rem' }}>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '0.65rem', color: '#6b7280',
            letterSpacing: '0.5px', textTransform: 'uppercase',
            marginBottom: '0.4rem',
          }}>
            {review.genre}
          </div>
          <div style={{
            fontFamily: 'Syne, sans-serif', fontWeight: 700,
            fontSize: '0.95rem', lineHeight: 1.3,
            marginBottom: '0.3rem', color: '#e8eaf0',
          }}>
            {review.title}
          </div>
          <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.8rem' }}>
            {review.author}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ color: '#f59e0b', fontSize: '0.72rem' }}>{stars}</span>
              <span style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.72rem', color: '#6b7280',
              }}>
                {review.rating}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#6b7280', fontSize: '0.72rem' }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              {review.comment_count || 0}
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
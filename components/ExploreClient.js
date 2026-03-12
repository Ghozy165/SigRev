'use client'
import { useState } from 'react'
import Link from 'next/link'

const FORMAT_LABELS = {
  novel: 'Novel',
  manhwa: 'Manhwa',
  manhua: 'Manhua',
  manga: 'Manga',
  anime: 'Anime',
}

const FORMAT_COLORS = {
  novel: { bg: 'rgba(99,102,241,0.2)', color: '#a5b4fc', border: 'rgba(99,102,241,0.3)' },
  manhwa: { bg: 'rgba(16,185,129,0.2)', color: '#6ee7b7', border: 'rgba(16,185,129,0.3)' },
  manhua: { bg: 'rgba(245,158,11,0.2)', color: '#fcd34d', border: 'rgba(245,158,11,0.3)' },
  manga: { bg: 'rgba(239,68,68,0.2)', color: '#fca5a5', border: 'rgba(239,68,68,0.3)' },
  anime: { bg: 'rgba(139,92,246,0.2)', color: '#c4b5fd', border: 'rgba(139,92,246,0.3)' },
}

const coverColors = [
  'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
  'linear-gradient(135deg, #0f1f0f 0%, #14532d 100%)',
  'linear-gradient(135deg, #1f0f0f 0%, #7f1d1d 100%)',
  'linear-gradient(135deg, #0f0f1f 0%, #2e1065 100%)',
  'linear-gradient(135deg, #1a0f2e 0%, #4c1d95 100%)',
  'linear-gradient(135deg, #0f1f1f 0%, #134e4a 100%)',
]

export default function ExploreClient({ titles }) {
  const [activeType, setActiveType] = useState('all')
  const [sortBy, setSortBy] = useState('latest')

  const types = ['all', 'novel', 'manhwa', 'manhua', 'manga', 'anime']

  // Filter berdasarkan tipe
  const filtered = titles.filter(title => {
    if (activeType === 'all') return true
    return title.formats?.some(f => f.type === activeType && f.published)
  })

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'latest') {
      return new Date(b.created_at) - new Date(a.created_at)
    }
    if (sortBy === 'rating') {
      const ratingA = a.formats?.[0]?.rating_admin || 0
      const ratingB = b.formats?.[0]?.rating_admin || 0
      return ratingB - ratingA
    }
    if (sortBy === 'comments') {
      const commA = a.formats?.reduce((sum, f) => sum + (f.comment_count || 0), 0) || 0
      const commB = b.formats?.reduce((sum, f) => sum + (f.comment_count || 0), 0) || 0
      return commB - commA
    }
    return 0
  })

  return (
    <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 2.5rem' }}>

      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: 'rgba(99,102,241,0.1)',
          border: '1px solid rgba(99,102,241,0.25)',
          borderRadius: '100px', padding: '5px 14px',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '0.7rem', color: '#818cf8',
          marginBottom: '1.2rem',
        }}>
          🔍 Jelajahi semua judul
        </div>
        <h1 style={{
          fontFamily: 'Syne, sans-serif', fontWeight: 800,
          fontSize: '2.8rem', letterSpacing: '-1.5px',
          lineHeight: 1.1, marginBottom: '0.5rem',
        }}>
          Explore{' '}
          <span style={{
            background: 'linear-gradient(135deg, #6366f1, #a78bfa)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            Review
          </span>
        </h1>
        <p style={{ color: '#6b7280', fontSize: '0.95rem' }}>
          {sorted.length} judul tersedia
        </p>
      </div>

      {/* Filter Bar */}
      <div style={{
        display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', flexWrap: 'wrap',
        gap: '1rem', marginBottom: '2rem',
      }}>

        {/* Type Filter */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {types.map(type => (
            <button
              key={type}
              onClick={() => setActiveType(type)}
              style={{
                padding: '6px 16px', borderRadius: '100px',
                border: `1px solid ${activeType === type ? '#6366f1' : 'rgba(255,255,255,0.1)'}`,
                background: activeType === type ? '#6366f1' : 'transparent',
                color: activeType === type ? 'white' : '#6b7280',
                fontFamily: 'Outfit, sans-serif', fontSize: '0.82rem',
                fontWeight: 500, cursor: 'pointer', transition: 'all 0.15s',
                boxShadow: activeType === type ? '0 0 15px rgba(99,102,241,0.3)' : 'none',
              }}
            >
              {type === 'all' ? 'Semua' : FORMAT_LABELS[type]}
            </button>
          ))}
        </div>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
          style={{
            background: '#0f1420',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '8px', padding: '7px 14px',
            color: '#e8eaf0', fontFamily: 'Outfit, sans-serif',
            fontSize: '0.82rem', outline: 'none', cursor: 'pointer',
          }}
        >
          <option value="latest">Terbaru</option>
          <option value="rating">Rating Tertinggi</option>
          <option value="comments">Terbanyak Dikomentari</option>
        </select>
      </div>

      {/* Grid */}
      {sorted.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '4rem 2rem',
          color: '#6b7280', fontSize: '0.9rem',
        }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📭</div>
          Belum ada judul.{' '}
          <Link href="/admin" style={{ color: '#6366f1' }}>Tambah sekarang!</Link>
        </div>
      ) : (
        <div className="cards-grid">
          {sorted.map((title, i) => (
            <TitleCard key={title.id} title={title} index={i} />
          ))}
        </div>
      )}
    </main>
  )
}

function TitleCard({ title, index }) {
  const color = coverColors[index % coverColors.length]
  const publishedFormats = title.formats?.filter(f => f.published) || []

  // Ambil rating admin tertinggi dari semua format
  const bestFormat = publishedFormats.reduce((best, f) =>
    (f.rating_admin || 0) > (best?.rating_admin || 0) ? f : best, null)

  const stars = bestFormat
    ? '★'.repeat(Math.round(bestFormat.rating_admin)) +
      '☆'.repeat(5 - Math.round(bestFormat.rating_admin))
    : '☆☆☆☆☆'

  const totalComments = publishedFormats.reduce((sum, f) => sum + (f.comment_count || 0), 0)

  return (
    <Link href={`/title/${title.slug}`} style={{ textDecoration: 'none' }}>
      <div
        style={{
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
          height: '150px', background: color,
          display: 'flex', alignItems: 'flex-end',
          padding: '0.8rem', position: 'relative',
        }}>
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 60%)',
          }} />

          {/* Format badges */}
          <div style={{
            position: 'relative', zIndex: 1,
            display: 'flex', gap: '4px', flexWrap: 'wrap',
          }}>
            {publishedFormats.map(f => {
              const c = FORMAT_COLORS[f.type]
              return (
                <span key={f.type} style={{
                  padding: '2px 7px', borderRadius: '5px',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '0.58rem', fontWeight: 500,
                  background: c.bg, color: c.color, border: `1px solid ${c.border}`,
                }}>
                  {FORMAT_LABELS[f.type]}
                </span>
              )
            })}
          </div>

          {/* Best rating badge */}
          {bestFormat && (
            <div style={{
              position: 'absolute', top: '10px', right: '10px', zIndex: 1,
              background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '7px', padding: '3px 9px',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.7rem', color: '#f59e0b',
            }}>
              ★ {bestFormat.rating_admin}
            </div>
          )}
        </div>

        {/* Body */}
        <div style={{ padding: '1rem' }}>

          {/* Genre tags */}
          {title.genres?.length > 0 && (
            <div style={{ marginBottom: '0.5rem', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
              {title.genres.slice(0, 2).map(g => (
                <span key={g} style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '0.6rem', color: '#4b5563',
                  textTransform: 'uppercase', letterSpacing: '0.5px',
                }}>
                  {g}{title.genres.indexOf(g) < Math.min(title.genres.length, 2) - 1 ? ' ·' : ''}
                </span>
              ))}
            </div>
          )}

          <div style={{
            fontFamily: 'Syne, sans-serif', fontWeight: 700,
            fontSize: '1rem', lineHeight: 1.3,
            marginBottom: '0.8rem', color: '#e8eaf0',
          }}>
            {title.title}
          </div>

          {/* Footer */}
          <div style={{
            display: 'flex', alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            {/* Rating per format */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              {publishedFormats.slice(0, 2).map(f => (
                <div key={f.type} style={{
                  display: 'flex', alignItems: 'center', gap: '5px',
                }}>
                  <span style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.6rem',
                    color: FORMAT_COLORS[f.type].color,
                  }}>
                    {FORMAT_LABELS[f.type]}
                  </span>
                  <span style={{ color: '#f59e0b', fontSize: '0.65rem' }}>
                    {'★'.repeat(Math.round(f.rating_admin || 0))}{'☆'.repeat(5 - Math.round(f.rating_admin || 0))}
                  </span>
                  <span style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.65rem', color: '#6b7280',
                  }}>
                    {f.rating_admin || '-'}
                  </span>
                </div>
              ))}
              {publishedFormats.length > 2 && (
                <span style={{ fontSize: '0.6rem', color: '#4b5563' }}>
                  +{publishedFormats.length - 2} format lainnya
                </span>
              )}
            </div>

            {/* Comment count */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '4px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '6px', padding: '4px 8px',
            }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
              <span style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.7rem', color: '#6b7280',
              }}>
                {totalComments}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
}
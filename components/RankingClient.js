'use client'
import { useState } from 'react'
import Link from 'next/link'

const FORMAT_LABELS = {
  novel: 'Novel', manhwa: 'Manhwa',
  manhua: 'Manhua', manga: 'Manga', anime: 'Anime',
}

const FORMAT_COLORS = {
  novel: { color: '#a5b4fc', bg: 'rgba(99,102,241,0.15)', border: 'rgba(99,102,241,0.3)' },
  manhwa: { color: '#6ee7b7', bg: 'rgba(16,185,129,0.15)', border: 'rgba(16,185,129,0.3)' },
  manhua: { color: '#fcd34d', bg: 'rgba(245,158,11,0.15)', border: 'rgba(245,158,11,0.3)' },
  manga: { color: '#fca5a5', bg: 'rgba(239,68,68,0.15)', border: 'rgba(239,68,68,0.3)' },
  anime: { color: '#c4b5fd', bg: 'rgba(139,92,246,0.15)', border: 'rgba(139,92,246,0.3)' },
}

const MEDAL = ['🥇', '🥈', '🥉']

export default function RankingClient({ titles }) {
  const [activeType, setActiveType] = useState('all')

  const types = ['all', 'novel', 'manhwa', 'manhua', 'manga', 'anime']

  // Flatten semua format jadi list ranking
  const allFormats = titles.flatMap(title =>
    (title.formats || [])
      .filter(f => f.published && f.rating_admin)
      .map(f => ({ ...f, title: title.title, slug: title.slug, genres: title.genres }))
  )

  // Filter by type
  const filtered = activeType === 'all'
    ? allFormats
    : allFormats.filter(f => f.type === activeType)

  // Sort by rating admin tertinggi
  const ranked = [...filtered].sort((a, b) => b.rating_admin - a.rating_admin)

  // Top 3 untuk podium
  const top3 = ranked.slice(0, 3)
  const rest = ranked.slice(3)

  return (
    <main style={{ maxWidth: '900px', margin: '0 auto', padding: '3rem 2.5rem' }}>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: 'rgba(99,102,241,0.1)',
          border: '1px solid rgba(99,102,241,0.25)',
          borderRadius: '100px', padding: '5px 14px',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '0.7rem', color: '#818cf8',
          marginBottom: '1rem',
        }}>
          🏆 Diperbarui setiap saat
        </div>
        <h1 style={{
          fontFamily: 'Syne, sans-serif', fontWeight: 800,
          fontSize: '2.8rem', letterSpacing: '-1.5px',
          lineHeight: 1.1, marginBottom: '0.5rem',
        }}>
          Peringkat{' '}
          <span style={{
            background: 'linear-gradient(135deg, #f59e0b, #fcd34d)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            Terbaik
          </span>
        </h1>
        <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>
          Rating tertinggi dari semua format
        </p>
      </div>

      {/* Filter Tabs */}
      <div style={{
        display: 'flex', gap: '0.5rem', flexWrap: 'wrap',
        justifyContent: 'center', marginBottom: '2.5rem',
      }}>
        {types.map(type => (
          <button
            key={type}
            onClick={() => setActiveType(type)}
            style={{
              padding: '6px 18px', borderRadius: '100px', cursor: 'pointer',
              border: `1px solid ${activeType === type
                ? (type === 'all' ? '#6366f1' : FORMAT_COLORS[type]?.border)
                : 'rgba(255,255,255,0.1)'}`,
              background: activeType === type
                ? (type === 'all' ? '#6366f1' : FORMAT_COLORS[type]?.bg)
                : 'transparent',
              color: activeType === type
                ? (type === 'all' ? 'white' : FORMAT_COLORS[type]?.color)
                : '#6b7280',
              fontFamily: 'Outfit, sans-serif', fontSize: '0.82rem',
              fontWeight: 500, transition: 'all 0.15s',
            }}
          >
            {type === 'all' ? 'Semua' : FORMAT_LABELS[type]}
          </button>
        ))}
      </div>

      {ranked.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#6b7280' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📭</div>
          Belum ada data ranking untuk kategori ini.
        </div>
      ) : (
        <>
          {/* Podium Top 3 */}
          {top3.length > 0 && (
            <div style={{ marginBottom: '2.5rem' }}>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.65rem', color: '#6b7280',
                textTransform: 'uppercase', letterSpacing: '1px',
                textAlign: 'center', marginBottom: '1.2rem',
              }}>
                ✦ Top {top3.length}
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${top3.length}, 1fr)`,
                gap: '1rem',
              }}>
                {top3.map((item, i) => {
                  const c = FORMAT_COLORS[item.type]
                  const podiumHeight = i === 0 ? '100%' : i === 1 ? '90%' : '80%'
                  return (
                    <Link key={`${item.slug}-${item.type}`}
                      href={`/title/${item.slug}`}
                      style={{ textDecoration: 'none' }}>
                      <div style={{
                        background: i === 0
                          ? 'linear-gradient(135deg, rgba(245,158,11,0.15), rgba(252,211,77,0.08))'
                          : '#0f1420',
                        border: `1px solid ${i === 0
                          ? 'rgba(245,158,11,0.35)'
                          : 'rgba(255,255,255,0.06)'}`,
                        borderRadius: '16px', padding: '1.5rem 1.2rem',
                        textAlign: 'center', transition: 'all 0.2s',
                        marginTop: i === 0 ? '0' : i === 1 ? '1rem' : '2rem',
                      }}
                        onMouseEnter={e => {
                          e.currentTarget.style.transform = 'translateY(-3px)'
                          e.currentTarget.style.boxShadow = '0 12px 30px rgba(0,0,0,0.4)'
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.transform = 'translateY(0)'
                          e.currentTarget.style.boxShadow = 'none'
                        }}
                      >
                        {/* Medal */}
                        <div style={{ fontSize: '2rem', marginBottom: '0.8rem' }}>
                          {MEDAL[i] || `#${i + 1}`}
                        </div>

                        {/* Format badge */}
                        <span style={{
                          padding: '3px 10px', borderRadius: '100px',
                          fontFamily: 'JetBrains Mono, monospace',
                          fontSize: '0.62rem', fontWeight: 500,
                          background: c.bg, color: c.color, border: `1px solid ${c.border}`,
                          display: 'inline-block', marginBottom: '0.8rem',
                        }}>
                          {FORMAT_LABELS[item.type]}
                        </span>

                        {/* Title */}
                        <div style={{
                          fontFamily: 'Syne, sans-serif', fontWeight: 700,
                          fontSize: '1rem', lineHeight: 1.3,
                          color: '#e8eaf0', marginBottom: '0.4rem',
                        }}>
                          {item.title}
                        </div>

                        {/* Genre */}
                        {item.genres?.length > 0 && (
                          <div style={{
                            fontSize: '0.7rem', color: '#4b5563',
                            marginBottom: '1rem',
                          }}>
                            {item.genres.slice(0, 2).join(' · ')}
                          </div>
                        )}

                        {/* Rating */}
                        <div style={{
                          display: 'flex', flexDirection: 'column',
                          alignItems: 'center', gap: '4px',
                        }}>
                          <div style={{
                            fontFamily: 'Syne, sans-serif', fontWeight: 800,
                            fontSize: '2rem',
                            color: i === 0 ? '#f59e0b' : '#e8eaf0',
                          }}>
                            {item.rating_admin}
                          </div>
                          <div style={{ color: '#f59e0b', fontSize: '0.9rem' }}>
                            {'★'.repeat(Math.round(item.rating_admin))}
                            {'☆'.repeat(5 - Math.round(item.rating_admin))}
                          </div>
                          {item.rating_user_count > 0 && (
                            <div style={{
                              fontFamily: 'JetBrains Mono, monospace',
                              fontSize: '0.65rem', color: '#6b7280',
                            }}>
                              👥 {Number(item.rating_user_avg).toFixed(1)} ({item.rating_user_count} user)
                            </div>
                          )}
                        </div>

                        {/* Comment count */}
                        <div style={{
                          marginTop: '0.8rem',
                          display: 'flex', alignItems: 'center',
                          justifyContent: 'center', gap: '4px',
                        }}>
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                            stroke="#6b7280" strokeWidth="2">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                          </svg>
                          <span style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            fontSize: '0.65rem', color: '#6b7280',
                          }}>
                            {item.comment_count} komentar
                          </span>
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}

          {/* List #4 dst */}
          {rest.length > 0 && (
            <div style={{
              background: '#0f1420',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '16px', overflow: 'hidden',
            }}>
              <div style={{
                padding: '1rem 1.5rem',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.65rem', color: '#6b7280',
                textTransform: 'uppercase', letterSpacing: '1px',
              }}>
                Peringkat Selanjutnya
              </div>
              {rest.map((item, i) => {
                const c = FORMAT_COLORS[item.type]
                return (
                  <Link key={`${item.slug}-${item.type}`}
                    href={`/title/${item.slug}`}
                    style={{ textDecoration: 'none' }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '1rem',
                      padding: '1rem 1.5rem',
                      borderBottom: i < rest.length - 1
                        ? '1px solid rgba(255,255,255,0.04)' : 'none',
                      transition: 'background 0.15s',
                    }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      {/* Rank number */}
                      <div style={{
                        fontFamily: 'Syne, sans-serif', fontWeight: 800,
                        fontSize: '1.1rem', minWidth: '32px',
                        color: '#374151', textAlign: 'center',
                      }}>
                        #{i + 4}
                      </div>

                      {/* Info */}
                      <div style={{ flex: 1 }}>
                        <div style={{
                          fontFamily: 'Syne, sans-serif', fontWeight: 700,
                          fontSize: '0.95rem', color: '#e8eaf0',
                          marginBottom: '3px',
                        }}>
                          {item.title}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{
                            padding: '2px 8px', borderRadius: '5px',
                            fontFamily: 'JetBrains Mono, monospace',
                            fontSize: '0.6rem',
                            background: c.bg, color: c.color, border: `1px solid ${c.border}`,
                          }}>
                            {FORMAT_LABELS[item.type]}
                          </span>
                          {item.genres?.length > 0 && (
                            <span style={{ fontSize: '0.7rem', color: '#4b5563' }}>
                              {item.genres.slice(0, 2).join(' · ')}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Rating */}
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ color: '#f59e0b', fontSize: '0.75rem' }}>
                            {'★'.repeat(Math.round(item.rating_admin))}
                            {'☆'.repeat(5 - Math.round(item.rating_admin))}
                          </span>
                          <span style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            fontWeight: 700, fontSize: '0.9rem', color: '#f59e0b',
                          }}>
                            {item.rating_admin}
                          </span>
                        </div>
                        {item.rating_user_count > 0 && (
                          <div style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            fontSize: '0.62rem', color: '#6b7280', marginTop: '2px',
                          }}>
                            👥 {Number(item.rating_user_avg).toFixed(1)} ({item.rating_user_count})
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </>
      )}
    </main>
  )
}
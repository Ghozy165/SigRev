'use client'
import { useState } from 'react'
import Comments from '@/components/Comments'
import UserRating from '@/components/UserRating'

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

const STATUS_LABELS = {
  FINISHED: 'Selesai', RELEASING: 'Berlangsung',
  NOT_YET_RELEASED: 'Belum Rilis', CANCELLED: 'Dibatalkan',
  HIATUS: 'Hiatus',
}

export default function TitleDetail({ title, formats }) {
  const [activeTab, setActiveTab] = useState(formats[0]?.type || '')
  const activeFormat = formats.find(f => f.type === activeTab)
  const c = FORMAT_COLORS[activeTab] || FORMAT_COLORS.manga

  console.log('formats:', formats.map(f => ({ id: f.id, type: f.type })))

  return (
    <main style={{ maxWidth: '860px', margin: '0 auto', padding: '3rem 2.5rem' }}>

      {/* Back */}
      <a href="/explore" style={{
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        color: '#6b7280', fontSize: '0.82rem', textDecoration: 'none',
        marginBottom: '2rem', fontFamily: 'JetBrains Mono, monospace',
      }}>
        ← Kembali ke Explore
      </a>

      {/* Hero */}
      <div style={{
        display: 'flex', gap: '1.5rem',
        alignItems: 'flex-start', marginBottom: '2.5rem',
        flexWrap: 'wrap',
      }}>
        {/* Cover */}
        <div style={{
          width: '150px', minWidth: '150px', height: '215px',
          borderRadius: '12px', overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          flexShrink: 0,
        }}>
          {title.cover_url ? (
            <img src={title.cover_url} alt={title.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{
              width: '100%', height: '100%',
              background: 'linear-gradient(160deg, #1a1040, #4a2c8a)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem',
              fontFamily: 'JetBrains Mono, monospace',
            }}>
              no cover
            </div>
          )}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: '200px' }}>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '0.65rem', color: '#6b7280',
            textTransform: 'uppercase', letterSpacing: '0.5px',
            marginBottom: '8px',
          }}>
            {title.year && `${title.year} · `}
            {formats.map(f => FORMAT_LABELS[f.type]).join(' · ')}
          </div>

          <h1 style={{
            fontFamily: 'Syne, sans-serif', fontWeight: 800,
            fontSize: '2.2rem', lineHeight: 1.1,
            marginBottom: '6px', letterSpacing: '-0.5px',
          }}>
            {title.title}
          </h1>

          {title.native_title && (
            <div style={{
              fontSize: '0.9rem', color: '#6b7280',
              marginBottom: '12px', fontStyle: 'italic',
            }}>
              {title.native_title}
            </div>
          )}

          {title.genres?.length > 0 && (
            <div style={{
              display: 'flex', gap: '6px',
              flexWrap: 'wrap', marginBottom: '14px',
            }}>
              {title.genres.map(g => (
                <span key={g} style={{
                  padding: '3px 10px', borderRadius: '100px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  fontSize: '0.72rem', color: '#9ca3af',
                  fontFamily: 'JetBrains Mono, monospace',
                }}>
                  {g}
                </span>
              ))}
            </div>
          )}

          {title.synopsis && (
            <div style={{
              background: '#0f1420',
              border: '1px solid rgba(255,255,255,0.06)',
              borderLeft: '3px solid #6366f1',
              borderRadius: '0 10px 10px 0',
              padding: '10px 14px',
            }}>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.6rem', color: '#6366f1',
                textTransform: 'uppercase', letterSpacing: '1px',
                marginBottom: '5px',
              }}>
                Sinopsis
              </div>
              <p style={{
                color: '#9ca3af', lineHeight: 1.7,
                fontSize: '0.85rem',
              }}>
                {title.synopsis}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Format Tabs */}
      <div style={{
        display: 'flex', gap: '6px', flexWrap: 'wrap',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        paddingBottom: '12px', marginBottom: '1.5rem',
      }}>
        {formats.map(f => {
          const fc = FORMAT_COLORS[f.type]
          const isActive = activeTab === f.type
          return (
            <button key={f.type} onClick={() => setActiveTab(f.type)} style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '7px 16px', borderRadius: '10px', cursor: 'pointer',
              border: isActive ? `1px solid ${fc.border}` : '1px solid rgba(255,255,255,0.08)',
              background: isActive ? fc.bg : 'transparent',
              color: isActive ? fc.color : '#6b7280',
              fontFamily: 'Outfit, sans-serif', fontSize: '0.85rem',
              fontWeight: 600, transition: 'all 0.15s',
            }}>
              {FORMAT_LABELS[f.type]}
              {f.rating_admin && (
                <span style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '0.68rem',
                  color: isActive ? fc.color : '#4b5563',
                }}>
                  ★ {f.rating_admin}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Tab Content */}
      {activeFormat && (
        <div>
          {/* Info spesifik format dari AniList */}
          <FormatInfo format={activeFormat} />

          {/* Rating Row */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '10px', marginBottom: '1.5rem',
          }}>
            {/* Admin Rating */}
            <div style={{
              background: '#0f1420',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '12px', padding: '12px 14px',
            }}>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.62rem', color: '#6b7280',
                textTransform: 'uppercase', letterSpacing: '0.5px',
                marginBottom: '6px',
              }}>
                Rating Admin
              </div>
              {activeFormat.rating_admin ? (
                <>
                  <div style={{
                    fontFamily: 'Syne, sans-serif', fontWeight: 800,
                    fontSize: '2rem', color: '#f59e0b', lineHeight: 1,
                    marginBottom: '3px',
                  }}>
                    {activeFormat.rating_admin}
                  </div>
                  <div style={{ color: '#f59e0b', fontSize: '0.75rem', marginBottom: '3px' }}>
                    {'★'.repeat(Math.round(activeFormat.rating_admin))}
                    {'☆'.repeat(5 - Math.round(activeFormat.rating_admin))}
                  </div>
                  <div style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.62rem', color: '#6b7280',
                  }}>
                    dari 5.0
                  </div>
                </>
              ) : (
                <div style={{ fontSize: '0.82rem', color: '#374151' }}>Belum dirating</div>
              )}
            </div>

            {/* User Rating */}
            <div style={{
              background: '#0f1420',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '12px', padding: '12px 14px',
            }}>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.62rem', color: '#6b7280',
                textTransform: 'uppercase', letterSpacing: '0.5px',
                marginBottom: '6px',
              }}>
                Rating User
              </div>
              {activeFormat.rating_user_count > 0 ? (
                <>
                  <div style={{
                    fontFamily: 'Syne, sans-serif', fontWeight: 800,
                    fontSize: '2rem', color: '#a5b4fc', lineHeight: 1,
                    marginBottom: '3px',
                  }}>
                    {Number(activeFormat.rating_user_avg).toFixed(1)}
                  </div>
                  <div style={{ color: '#a5b4fc', fontSize: '0.75rem', marginBottom: '3px' }}>
                    {'★'.repeat(Math.round(activeFormat.rating_user_avg))}
                    {'☆'.repeat(5 - Math.round(activeFormat.rating_user_avg))}
                  </div>
                  <div style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.62rem', color: '#6b7280',
                  }}>
                    {activeFormat.rating_user_count} user
                  </div>
                </>
              ) : (
                <div style={{ fontSize: '0.82rem', color: '#374151' }}>Belum ada rating</div>
              )}
            </div>

            {/* AniList Score */}
            <div style={{
              background: '#0f1420',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '12px', padding: '12px 14px',
            }}>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.62rem', color: '#6b7280',
                textTransform: 'uppercase', letterSpacing: '0.5px',
                marginBottom: '6px',
              }}>
                Skor AniList
              </div>
              {activeFormat.anilist_score ? (
                <>
                  <div style={{
                    fontFamily: 'Syne, sans-serif', fontWeight: 800,
                    fontSize: '2rem', color: '#6ee7b7', lineHeight: 1,
                    marginBottom: '3px',
                  }}>
                    {activeFormat.anilist_score}
                  </div>
                  <div style={{ color: '#6ee7b7', fontSize: '0.75rem', marginBottom: '3px' }}>
                    {'★'.repeat(Math.round(activeFormat.anilist_score))}
                    {'☆'.repeat(5 - Math.round(activeFormat.anilist_score))}
                  </div>
                  <div style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.62rem', color: '#6b7280',
                  }}>
                    dari AniList
                  </div>
                </>
              ) : (
                <div style={{ fontSize: '0.82rem', color: '#374151' }}>Tidak tersedia</div>
              )}
            </div>
          </div>

          {/* User Rating Input */}
          {/* <UserRating key={activeFormat.id} formatId={activeFormat.id} /> */}
          <UserRating key={`rating-${activeFormat.id}`} formatId={activeFormat.id} />

          {/* Review Body */}
          {activeFormat.review_body && (
            <>
              <div style={{
                fontFamily: 'Syne, sans-serif', fontWeight: 700,
                fontSize: '1rem', marginBottom: '0.8rem',
              }}>
                Ulasan
              </div>
              <div style={{
                color: '#d1d5db', lineHeight: 1.85,
                fontSize: '1rem', marginBottom: '2rem',
                borderLeft: '2px solid rgba(255,255,255,0.08)',
                paddingLeft: '1rem',
              }}>
                {activeFormat.review_body}
              </div>
            </>
          )}

          {/* Divider */}
          <div style={{
            height: '1px', background: 'rgba(255,255,255,0.06)',
            marginBottom: '1.5rem',
          }} />

          {/* Comments */}
          {/* <Comments key={activeFormat.id} formatId={activeFormat.id} /> */}
<Comments key={`comments-${activeFormat.id}`} formatId={activeFormat.id} />

        </div>
      )}

      {formats.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
          Belum ada review untuk judul ini.
        </div>
      )}
    </main>
  )
}

// Komponen info spesifik per format
function FormatInfo({ format }) {
  const STATUS_LABELS = {
    FINISHED: 'Selesai', RELEASING: 'Berlangsung',
    NOT_YET_RELEASED: 'Belum Rilis', CANCELLED: 'Dibatalkan',
    HIATUS: 'Hiatus',
  }

  const isAnime = format.type === 'anime'

  const items = [
    format.status && {
      label: 'Status',
      value: STATUS_LABELS[format.status] || format.status,
    },
    isAnime && format.episodes && {
      label: 'Episodes',
      value: `${format.episodes} ep`,
    },
    !isAnime && format.chapters && {
      label: 'Chapters',
      value: `${format.chapters} ch`,
    },
    isAnime && format.studio && {
      label: 'Studio',
      value: format.studio,
    },
    !isAnime && format.author && {
      label: 'Author',
      value: format.author,
    },
    format.year && {
      label: 'Tahun',
      value: format.year,
    },
  ].filter(Boolean)

  if (items.length === 0) return null

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(${Math.min(items.length, 4)}, 1fr)`,
      gap: '8px', marginBottom: '1.5rem',
    }}>
      {items.map(item => (
        <div key={item.label} style={{
          background: '#0f1420',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '10px', padding: '8px 12px',
        }}>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '0.6rem', color: '#6b7280',
            textTransform: 'uppercase', letterSpacing: '0.3px',
            marginBottom: '4px',
          }}>
            {item.label}
          </div>
          <div style={{
            fontSize: '0.85rem', fontWeight: 600,
            color: '#e8eaf0',
          }}>
            {item.value}
          </div>
        </div>
      ))}
    </div>
  )
}
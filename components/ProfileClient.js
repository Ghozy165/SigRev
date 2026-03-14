'use client'
import { useState } from 'react'
import Link from 'next/link'

const FORMAT_LABELS = {
  novel: 'Novel', manhwa: 'Manhwa',
  manhua: 'Manhua', manga: 'Manga', anime: 'Anime',
}

const FORMAT_COLORS = {
  novel: { bg: 'rgba(99,102,241,0.2)', color: '#a5b4fc', border: 'rgba(99,102,241,0.3)' },
  manhwa: { bg: 'rgba(16,185,129,0.2)', color: '#6ee7b7', border: 'rgba(16,185,129,0.3)' },
  manhua: { bg: 'rgba(245,158,11,0.2)', color: '#fcd34d', border: 'rgba(245,158,11,0.3)' },
  manga: { bg: 'rgba(239,68,68,0.2)', color: '#fca5a5', border: 'rgba(239,68,68,0.3)' },
  anime: { bg: 'rgba(139,92,246,0.2)', color: '#c4b5fd', border: 'rgba(139,92,246,0.3)' },
}

export default function ProfileClient({ user, ratings, comments }) {
  const [activeTab, setActiveTab] = useState('ratings')

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric'
  })

  const joinDate = new Date(user.createdAt).toLocaleDateString('id-ID', {
    month: 'long', year: 'numeric'
  })

  // Hitung rata-rata rating yang diberikan
  const avgRating = ratings.length > 0
    ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
    : null

  return (
    <main style={{ maxWidth: '860px', margin: '0 auto', padding: '3rem 2.5rem' }}>

      {/* Profile Header */}
      <div style={{
        display: 'flex', gap: '1.5rem', alignItems: 'center',
        marginBottom: '2.5rem', flexWrap: 'wrap',
      }}>
        {/* Avatar */}
        {user.imageUrl ? (
          <img src={user.imageUrl} alt={user.name}
            style={{
              width: '80px', height: '80px', borderRadius: '50%',
              border: '2px solid rgba(99,102,241,0.3)',
              boxShadow: '0 0 20px rgba(99,102,241,0.2)',
            }} />
        ) : (
          <div style={{
            width: '80px', height: '80px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2rem', fontWeight: 700, color: 'white',
          }}>
            {(user.name || 'U')[0].toUpperCase()}
          </div>
        )}

        {/* Info */}
        <div>
          <h1 style={{
            fontFamily: 'Syne, sans-serif', fontWeight: 800,
            fontSize: '1.8rem', marginBottom: '4px',
          }}>
            {user.name}
          </h1>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '0.7rem', color: '#6b7280', marginBottom: '8px',
          }}>
            {user.email}
          </div>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '0.65rem', color: '#4b5563',
          }}>
            Bergabung {joinDate}
          </div>
        </div>

        {/* Stats */}
        <div style={{
          marginLeft: 'auto', display: 'flex', gap: '1rem', flexWrap: 'wrap',
        }}>
          {[
            { label: 'Rating diberikan', value: ratings.length },
            { label: 'Rata-rata rating', value: avgRating ? `★ ${avgRating}` : '—' },
            { label: 'Komentar', value: comments.length },
          ].map(stat => (
            <div key={stat.label} style={{
              background: '#0f1420',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '12px', padding: '0.8rem 1.2rem',
              textAlign: 'center', minWidth: '90px',
            }}>
              <div style={{
                fontFamily: 'Syne, sans-serif', fontWeight: 800,
                fontSize: '1.4rem', color: '#e8eaf0', marginBottom: '2px',
              }}>
                {stat.value}
              </div>
              <div style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.6rem', color: '#6b7280',
              }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: '6px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        paddingBottom: '12px', marginBottom: '1.5rem',
      }}>
        {[
          { key: 'ratings', label: `Rating (${ratings.length})` },
          { key: 'comments', label: `Komentar (${comments.length})` },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
            padding: '7px 18px', borderRadius: '10px', cursor: 'pointer',
            border: activeTab === tab.key
              ? '1px solid rgba(99,102,241,0.4)'
              : '1px solid rgba(255,255,255,0.08)',
            background: activeTab === tab.key ? 'rgba(99,102,241,0.15)' : 'transparent',
            color: activeTab === tab.key ? '#a5b4fc' : '#6b7280',
            fontFamily: 'Outfit, sans-serif', fontSize: '0.85rem',
            fontWeight: 600, transition: 'all 0.15s',
          }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content — Rating */}
      {activeTab === 'ratings' && (
        <div>
          {ratings.length === 0 ? (
            <EmptyState
              icon="⭐"
              title="Belum ada rating"
              desc="Mulai beri rating pada judul yang sudah kamu baca atau tonton"
              linkHref="/explore"
              linkLabel="Jelajahi judul"
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {ratings.map(r => {
                const format = r.formats
                const title = format?.titles
                const c = FORMAT_COLORS[format?.type] || FORMAT_COLORS.manga

                return (
                  <Link key={r.id} href={`/title/${title?.slug}`}
                    style={{ textDecoration: 'none' }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '1rem',
                      background: '#0f1420',
                      border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: '12px', padding: '0.9rem 1.2rem',
                      transition: 'all 0.2s',
                    }}
                      onMouseEnter={e => {
                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'
                        e.currentTarget.style.transform = 'translateX(4px)'
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
                        e.currentTarget.style.transform = 'translateX(0)'
                      }}
                    >
                      {/* Cover mini */}
                      {title?.cover_url ? (
                        <img src={title.cover_url} alt={title.title}
                          style={{
                            width: '36px', height: '50px',
                            objectFit: 'cover', borderRadius: '6px',
                            border: '1px solid rgba(255,255,255,0.08)',
                            flexShrink: 0,
                          }} />
                      ) : (
                        <div style={{
                          width: '36px', height: '50px', borderRadius: '6px',
                          background: 'rgba(99,102,241,0.15)', flexShrink: 0,
                        }} />
                      )}

                      {/* Info */}
                      <div style={{ flex: 1 }}>
                        <div style={{
                          fontFamily: 'Syne, sans-serif', fontWeight: 700,
                          fontSize: '0.95rem', color: '#e8eaf0', marginBottom: '4px',
                        }}>
                          {title?.title || 'Judul tidak ditemukan'}
                        </div>
                        <span style={{
                          padding: '2px 8px', borderRadius: '5px',
                          fontFamily: 'JetBrains Mono, monospace',
                          fontSize: '0.6rem', fontWeight: 500,
                          background: c.bg, color: c.color, border: `1px solid ${c.border}`,
                        }}>
                          {FORMAT_LABELS[format?.type] || format?.type}
                        </span>
                      </div>

                      {/* Rating + tanggal */}
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ display: 'flex', gap: '2px', justifyContent: 'flex-end', marginBottom: '4px' }}>
                          {[1,2,3,4,5].map(s => (
                            <svg key={s} width="14" height="14" viewBox="0 0 24 24"
                              fill={s <= r.rating ? '#f59e0b' : 'none'}
                              stroke="#f59e0b" strokeWidth="2">
                              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                            </svg>
                          ))}
                        </div>
                        <div style={{
                          fontFamily: 'JetBrains Mono, monospace',
                          fontSize: '0.62rem', color: '#4b5563',
                        }}>
                          {formatDate(r.created_at)}
                        </div>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab Content — Komentar */}
      {activeTab === 'comments' && (
        <div>
          {comments.length === 0 ? (
            <EmptyState
              icon="💬"
              title="Belum ada komentar"
              desc="Mulai berkomentar pada judul yang sudah kamu baca atau tonton"
              linkHref="/explore"
              linkLabel="Jelajahi judul"
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {comments.map(c => {
                const format = c.formats
                const title = format?.titles
                const fc = FORMAT_COLORS[format?.type] || FORMAT_COLORS.manga

                return (
                  <Link key={c.id} href={`/title/${title?.slug}`}
                    style={{ textDecoration: 'none' }}>
                    <div style={{
                      background: '#0f1420',
                      border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: '12px', padding: '1rem 1.2rem',
                      transition: 'all 0.2s',
                    }}
                      onMouseEnter={e => {
                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'
                        e.currentTarget.style.transform = 'translateX(4px)'
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
                        e.currentTarget.style.transform = 'translateX(0)'
                      }}
                    >
                      {/* Header */}
                      <div style={{
                        display: 'flex', justifyContent: 'space-between',
                        alignItems: 'center', marginBottom: '0.6rem',
                        flexWrap: 'wrap', gap: '0.4rem',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {title?.cover_url && (
                            <img src={title.cover_url} alt={title.title}
                              style={{
                                width: '24px', height: '34px',
                                objectFit: 'cover', borderRadius: '4px',
                                border: '1px solid rgba(255,255,255,0.08)',
                              }} />
                          )}
                          <div>
                            <div style={{
                              fontFamily: 'Syne, sans-serif', fontWeight: 700,
                              fontSize: '0.85rem', color: '#e8eaf0',
                            }}>
                              {title?.title || 'Judul tidak ditemukan'}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                              <span style={{
                                padding: '1px 7px', borderRadius: '4px',
                                fontFamily: 'JetBrains Mono, monospace',
                                fontSize: '0.58rem',
                                background: fc.bg, color: fc.color,
                                border: `1px solid ${fc.border}`,
                              }}>
                                {FORMAT_LABELS[format?.type] || format?.type}
                              </span>
                              {c.parent_id && (
                                <span style={{
                                  fontFamily: 'JetBrains Mono, monospace',
                                  fontSize: '0.58rem', color: '#4b5563',
                                }}>
                                  reply
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            fontSize: '0.62rem', color: '#4b5563',
                          }}>
                            {formatDate(c.created_at)}
                          </div>
                          {c.updated_at && c.updated_at !== c.created_at && (
                            <div style={{
                              fontFamily: 'JetBrains Mono, monospace',
                              fontSize: '0.58rem', color: '#374151',
                            }}>
                              (diedit)
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Isi komentar */}
                      <p style={{
                        fontSize: '0.88rem', color: '#9ca3af',
                        lineHeight: 1.6,
                        borderLeft: '2px solid rgba(255,255,255,0.06)',
                        paddingLeft: '10px',
                      }}>
                        {c.content}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      )}
    </main>
  )
}

function EmptyState({ icon, title, desc, linkHref, linkLabel }) {
  return (
    <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
      <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{icon}</div>
      <div style={{
        fontFamily: 'Syne, sans-serif', fontWeight: 700,
        fontSize: '1rem', color: '#e8eaf0', marginBottom: '0.5rem',
      }}>
        {title}
      </div>
      <p style={{ fontSize: '0.85rem', marginBottom: '1.2rem' }}>{desc}</p>
      <Link href={linkHref} style={{
        padding: '8px 20px', background: 'rgba(99,102,241,0.15)',
        border: '1px solid rgba(99,102,241,0.3)',
        borderRadius: '8px', color: '#a5b4fc',
        textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600,
        fontFamily: 'Outfit, sans-serif',
      }}>
        {linkLabel}
      </Link>
    </div>
  )
}
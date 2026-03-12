'use client'
import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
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

const coverColors = [
  'linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)',
  'linear-gradient(135deg, #0f1f0f 0%, #14532d 100%)',
  'linear-gradient(135deg, #1f0f0f 0%, #7f1d1d 100%)',
  'linear-gradient(135deg, #0f0f1f 0%, #2e1065 100%)',
  'linear-gradient(135deg, #1a0f2e 0%, #4c1d95 100%)',
  'linear-gradient(135deg, #0f1f1f 0%, #134e4a 100%)',
]

const RATING_OPTIONS = [
  { label: 'Semua Rating', value: 0 },
  { label: '4.5 ke atas', value: 4.5 },
  { label: '4.0 ke atas', value: 4.0 },
  { label: '3.5 ke atas', value: 3.5 },
  { label: '3.0 ke atas', value: 3.0 },
]

const COMMENT_OPTIONS = [
  { label: 'Semua', value: 0 },
  { label: '10+ komentar', value: 10 },
  { label: '5+ komentar', value: 5 },
  { label: '1+ komentar', value: 1 },
]

const SORT_OPTIONS = [
  { label: 'Terbaru', value: 'latest' },
  { label: 'Rating Tertinggi', value: 'rating' },
  { label: 'Terbanyak Komentar', value: 'comments' },
]

const selectStyle = {
  background: '#0f1420',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '8px', padding: '7px 12px',
  color: '#e8eaf0', fontFamily: 'Outfit, sans-serif',
  fontSize: '0.78rem', outline: 'none', cursor: 'pointer',
}

export default function SearchClient() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const initialQuery = searchParams.get('q') || ''
  const [query, setQuery] = useState(initialQuery)
  const [activeType, setActiveType] = useState('all')
  const [activeGenre, setActiveGenre] = useState('all')
  const [minRating, setMinRating] = useState(0)
  const [minComments, setMinComments] = useState(0)
  const [sortBy, setSortBy] = useState('latest')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [showFilters, setShowFilters] = useState(false)

  const types = ['all', 'novel', 'manhwa', 'manhua', 'manga', 'anime']

  const doSearch = useCallback(async (q) => {
    if (!q.trim()) {
      setResults([])
      setSearched(false)
      return
    }
    setLoading(true)
    setSearched(true)

    const { data } = await supabase
      .from('titles')
      .select(`
        *,
        formats (
          id, type, rating_admin, rating_user_avg,
          rating_user_count, comment_count, published
        )
      `)
      .or(`title.ilike.%${q}%,synopsis.ilike.%${q}%`)
      .order('created_at', { ascending: false })

    setResults(data || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    if (initialQuery) doSearch(initialQuery)
  }, [initialQuery])

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`)
      doSearch(query.trim())
    }
  }

  // Kumpulkan semua genre unik dari hasil
  const allGenres = ['all', ...new Set(
    results.flatMap(t => t.genres || [])
  )]

  // Apply semua filter
  const filtered = results
    .filter(title => {
      // Filter by format
      if (activeType !== 'all') {
        if (!title.formats?.some(f => f.type === activeType && f.published)) return false
      }
      // Filter by genre
      if (activeGenre !== 'all') {
        if (!title.genres?.includes(activeGenre)) return false
      }
      // Filter by rating
      if (minRating > 0) {
        const publishedFormats = title.formats?.filter(f => f.published) || []
        const bestRating = Math.max(...publishedFormats.map(f => f.rating_admin || 0))
        if (bestRating < minRating) return false
      }
      // Filter by comments
      if (minComments > 0) {
        const totalComments = title.formats?.reduce((sum, f) =>
          sum + (f.comment_count || 0), 0) || 0
        if (totalComments < minComments) return false
      }
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'latest') {
        return new Date(b.created_at) - new Date(a.created_at)
      }
      if (sortBy === 'rating') {
        const ratingA = Math.max(...(a.formats?.map(f => f.rating_admin || 0) || [0]))
        const ratingB = Math.max(...(b.formats?.map(f => f.rating_admin || 0) || [0]))
        return ratingB - ratingA
      }
      if (sortBy === 'comments') {
        const commA = a.formats?.reduce((sum, f) => sum + (f.comment_count || 0), 0) || 0
        const commB = b.formats?.reduce((sum, f) => sum + (f.comment_count || 0), 0) || 0
        return commB - commA
      }
      return 0
    })

  // Hitung active filter count
  const activeFilterCount = [
    activeType !== 'all',
    activeGenre !== 'all',
    minRating > 0,
    minComments > 0,
    sortBy !== 'latest',
  ].filter(Boolean).length

  const resetFilters = () => {
    setActiveType('all')
    setActiveGenre('all')
    setMinRating(0)
    setMinComments(0)
    setSortBy('latest')
  }

  return (
    <main style={{ maxWidth: '900px', margin: '0 auto', padding: '3rem 2.5rem' }}>

      {/* Search Bar */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{
          fontFamily: 'Syne, sans-serif', fontWeight: 800,
          fontSize: '2rem', marginBottom: '1.2rem',
        }}>
          Cari{' '}
          <span style={{
            background: 'linear-gradient(135deg, #6366f1, #a78bfa)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            Review
          </span>
        </h1>

        <form onSubmit={handleSearch}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            background: '#0f1420',
            border: `1px solid ${query ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.1)'}`,
            borderRadius: '14px', padding: '14px 18px',
            transition: 'border-color 0.2s',
            boxShadow: query ? '0 0 20px rgba(99,102,241,0.1)' : 'none',
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Cari judul, sinopsis..."
              autoFocus
              style={{
                flex: 1, background: 'transparent',
                border: 'none', outline: 'none',
                color: '#e8eaf0', fontFamily: 'Outfit, sans-serif',
                fontSize: '1rem',
              }}
            />
            {query && (
              <button type="button"
                onClick={() => { setQuery(''); setResults([]); setSearched(false) }}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#6b7280', fontSize: '1.2rem', lineHeight: 1,
                }}>
                ×
              </button>
            )}
            <button type="submit" style={{
              background: '#6366f1', color: 'white',
              border: 'none', borderRadius: '8px',
              padding: '7px 16px', cursor: 'pointer',
              fontFamily: 'Outfit, sans-serif',
              fontSize: '0.85rem', fontWeight: 600,
            }}>
              Cari
            </button>
          </div>
        </form>
      </div>

      {/* Filter Section — muncul setelah ada hasil */}
      {searched && !loading && results.length > 0 && (
        <div style={{
          background: '#0f1420',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '14px', marginBottom: '1.5rem',
          overflow: 'hidden',
        }}>
          {/* Filter Header */}
          <div style={{
            display: 'flex', alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.9rem 1.2rem',
            borderBottom: showFilters ? '1px solid rgba(255,255,255,0.06)' : 'none',
            cursor: 'pointer',
          }} onClick={() => setShowFilters(!showFilters)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="#9ca3af" strokeWidth="2">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
              </svg>
              <span style={{
                fontFamily: 'Outfit, sans-serif', fontSize: '0.85rem',
                fontWeight: 600, color: '#e8eaf0',
              }}>
                Filter & Urutkan
              </span>
              {activeFilterCount > 0 && (
                <span style={{
                  background: '#6366f1', color: 'white',
                  borderRadius: '100px', padding: '1px 7px',
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '0.65rem', fontWeight: 600,
                }}>
                  {activeFilterCount}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              {activeFilterCount > 0 && (
                <button onClick={(e) => { e.stopPropagation(); resetFilters() }} style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontFamily: 'Outfit, sans-serif', fontSize: '0.75rem',
                  color: '#6366f1',
                }}>
                  Reset
                </button>
              )}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                stroke="#6b7280" strokeWidth="2"
                style={{ transform: showFilters ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </div>
          </div>

          {/* Filter Body */}
          {showFilters && (
            <div style={{ padding: '1.2rem' }}>

              {/* Row 1 — Format */}
              <div style={{ marginBottom: '1rem' }}>
                <div style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '0.62rem', color: '#6b7280',
                  textTransform: 'uppercase', letterSpacing: '0.5px',
                  marginBottom: '0.6rem',
                }}>
                  Format
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {types.map(type => {
                    const count = type === 'all'
                      ? results.length
                      : results.filter(t =>
                          t.formats?.some(f => f.type === type && f.published)
                        ).length
                    if (count === 0 && type !== 'all') return null
                    return (
                      <button key={type} onClick={() => setActiveType(type)} style={{
                        padding: '4px 12px', borderRadius: '100px', cursor: 'pointer',
                        border: `1px solid ${activeType === type
                          ? (type === 'all' ? '#6366f1' : FORMAT_COLORS[type]?.border)
                          : 'rgba(255,255,255,0.08)'}`,
                        background: activeType === type
                          ? (type === 'all' ? '#6366f1' : FORMAT_COLORS[type]?.bg)
                          : 'transparent',
                        color: activeType === type
                          ? (type === 'all' ? 'white' : FORMAT_COLORS[type]?.color)
                          : '#6b7280',
                        fontFamily: 'Outfit, sans-serif',
                        fontSize: '0.75rem', fontWeight: 500,
                        transition: 'all 0.15s',
                        display: 'flex', alignItems: 'center', gap: '4px',
                      }}>
                        {type === 'all' ? 'Semua' : FORMAT_LABELS[type]}
                        <span style={{
                          fontFamily: 'JetBrains Mono, monospace',
                          fontSize: '0.6rem', opacity: 0.7,
                        }}>
                          {count}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Row 2 — Genre */}
              {allGenres.length > 1 && (
                <div style={{ marginBottom: '1rem' }}>
                  <div style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.62rem', color: '#6b7280',
                    textTransform: 'uppercase', letterSpacing: '0.5px',
                    marginBottom: '0.6rem',
                  }}>
                    Genre
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {allGenres.map(genre => (
                      <button key={genre} onClick={() => setActiveGenre(genre)} style={{
                        padding: '4px 12px', borderRadius: '100px', cursor: 'pointer',
                        border: `1px solid ${activeGenre === genre
                          ? 'rgba(99,102,241,0.4)' : 'rgba(255,255,255,0.08)'}`,
                        background: activeGenre === genre
                          ? 'rgba(99,102,241,0.15)' : 'transparent',
                        color: activeGenre === genre ? '#a5b4fc' : '#6b7280',
                        fontFamily: 'Outfit, sans-serif',
                        fontSize: '0.75rem', fontWeight: 500,
                        transition: 'all 0.15s',
                      }}>
                        {genre === 'all' ? 'Semua Genre' : genre}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Row 3 — Rating, Komentar, Sort */}
              <div style={{
                display: 'flex', gap: '0.8rem', flexWrap: 'wrap',
                paddingTop: '0.8rem',
                borderTop: '1px solid rgba(255,255,255,0.06)',
              }}>
                <div>
                  <div style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.62rem', color: '#6b7280',
                    textTransform: 'uppercase', letterSpacing: '0.5px',
                    marginBottom: '0.4rem',
                  }}>
                    Min. Rating
                  </div>
                  <select value={minRating}
                    onChange={e => setMinRating(parseFloat(e.target.value))}
                    style={selectStyle}>
                    {RATING_OPTIONS.map(o => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <div style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.62rem', color: '#6b7280',
                    textTransform: 'uppercase', letterSpacing: '0.5px',
                    marginBottom: '0.4rem',
                  }}>
                    Komentar
                  </div>
                  <select value={minComments}
                    onChange={e => setMinComments(parseInt(e.target.value))}
                    style={selectStyle}>
                    {COMMENT_OPTIONS.map(o => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <div style={{
                    fontFamily: 'JetBrains Mono, monospace',
                    fontSize: '0.62rem', color: '#6b7280',
                    textTransform: 'uppercase', letterSpacing: '0.5px',
                    marginBottom: '0.4rem',
                  }}>
                    Urutkan
                  </div>
                  <select value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                    style={selectStyle}>
                    {SORT_OPTIONS.map(o => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🔍</div>
          Mencari...
        </div>
      )}

      {/* Tidak ada hasil */}
      {searched && !loading && filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>😕</div>
          <div style={{
            fontFamily: 'Syne, sans-serif', fontWeight: 700,
            fontSize: '1.1rem', marginBottom: '0.5rem',
          }}>
            Tidak ditemukan
          </div>
          <p style={{ color: '#6b7280', fontSize: '0.88rem', marginBottom: '1rem' }}>
            Coba ubah filter atau gunakan kata kunci lain
          </p>
          {activeFilterCount > 0 && (
            <button onClick={resetFilters} style={{
              padding: '8px 20px', background: 'rgba(99,102,241,0.15)',
              border: '1px solid rgba(99,102,241,0.3)',
              borderRadius: '8px', color: '#a5b4fc',
              cursor: 'pointer', fontFamily: 'Outfit, sans-serif',
              fontSize: '0.82rem', fontWeight: 600,
            }}>
              Reset Semua Filter
            </button>
          )}
        </div>
      )}

      {/* Hasil */}
      {!loading && filtered.length > 0 && (
        <>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', marginBottom: '1rem',
          }}>
            <div style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.7rem', color: '#6b7280',
            }}>
              <span style={{ color: '#a5b4fc' }}>{filtered.length}</span>
              {' '}hasil untuk{' '}
              <span style={{ color: '#a5b4fc' }}>"{initialQuery}"</span>
              {activeFilterCount > 0 && (
                <span> · {activeFilterCount} filter aktif</span>
              )}
            </div>
          </div>

          <div className="cards-grid">
            {filtered.map((title, i) => {
              const color = coverColors[i % coverColors.length]
              const publishedFormats = title.formats?.filter(f => f.published) || []
              const bestFormat = publishedFormats.reduce((best, f) =>
                (f.rating_admin || 0) > (best?.rating_admin || 0) ? f : best, null)
              const totalComments = publishedFormats.reduce((sum, f) =>
                sum + (f.comment_count || 0), 0)

              return (
                <Link key={title.id} href={`/title/${title.slug}`}
                  style={{ textDecoration: 'none' }}>
                  <div
                    style={{
                      background: '#0f1420',
                      border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: '14px', overflow: 'hidden',
                      transition: 'all 0.25s', cursor: 'pointer',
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
                    <div style={{
                      height: '130px', background: color,
                      display: 'flex', alignItems: 'flex-end',
                      padding: '0.8rem', position: 'relative',
                    }}>
                      <div style={{
                        position: 'absolute', inset: 0,
                        background: 'linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 60%)',
                      }} />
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
                              background: c.bg, color: c.color,
                              border: `1px solid ${c.border}`,
                            }}>
                              {FORMAT_LABELS[f.type]}
                            </span>
                          )
                        })}
                      </div>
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

                    <div style={{ padding: '1rem' }}>
                      {title.genres?.length > 0 && (
                        <div style={{ marginBottom: '0.4rem' }}>
                          <span style={{
                            fontFamily: 'JetBrains Mono, monospace',
                            fontSize: '0.6rem', color: '#4b5563',
                            textTransform: 'uppercase',
                          }}>
                            {title.genres.slice(0, 2).join(' · ')}
                          </span>
                        </div>
                      )}
                      <div style={{
                        fontFamily: 'Syne, sans-serif', fontWeight: 700,
                        fontSize: '1rem', lineHeight: 1.3,
                        color: '#e8eaf0', marginBottom: '0.8rem',
                      }}>
                        {title.title}
                      </div>
                      <div style={{
                        display: 'flex', alignItems: 'center',
                        justifyContent: 'space-between',
                      }}>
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
                                {'★'.repeat(Math.round(f.rating_admin || 0))}
                                {'☆'.repeat(5 - Math.round(f.rating_admin || 0))}
                              </span>
                              <span style={{
                                fontFamily: 'JetBrains Mono, monospace',
                                fontSize: '0.65rem', color: '#6b7280',
                              }}>
                                {f.rating_admin || '-'}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div style={{
                          display: 'flex', alignItems: 'center', gap: '4px',
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,255,255,0.06)',
                          borderRadius: '6px', padding: '4px 8px',
                        }}>
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                            stroke="#6b7280" strokeWidth="2">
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
            })}
          </div>
        </>
      )}

      {/* State awal */}
      {!searched && !loading && (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🔍</div>
          <p style={{ fontSize: '0.9rem', marginBottom: '1.2rem' }}>
            Ketik judul, genre, atau kata kunci untuk mencari
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {['Action', 'Fantasy', 'Romance', 'Horror', 'Comedy', 'Historical'].map(g => (
              <button key={g} onClick={() => {
                setQuery(g)
                router.push(`/search?q=${g}`)
                doSearch(g)
              }} style={{
                padding: '5px 14px', borderRadius: '100px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
                color: '#9ca3af', cursor: 'pointer',
                fontFamily: 'Outfit, sans-serif', fontSize: '0.78rem',
                transition: 'all 0.15s',
              }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(99,102,241,0.15)'
                  e.currentTarget.style.color = '#a5b4fc'
                  e.currentTarget.style.borderColor = 'rgba(99,102,241,0.3)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
                  e.currentTarget.style.color = '#9ca3af'
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
                }}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      )}
    </main>
  )
}
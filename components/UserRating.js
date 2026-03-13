'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useUser, SignInButton } from '@clerk/nextjs'
import { Show } from '@clerk/nextjs'

export default function UserRating({ formatId }) {
  const { user } = useUser()
  const [userRating, setUserRating] = useState(0)
  const [hovered, setHovered] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState({ avg: 0, count: 0 })

  useEffect(() => {
    fetchStats()
    if (user) fetchUserRating()
  }, [formatId, user])

  const fetchStats = async () => {
    const { data } = await supabase
      .from('formats')
      .select('rating_user_avg, rating_user_count')
      .eq('id', formatId)
      .single()
    if (data) setStats({
      avg: data.rating_user_avg || 0,
      count: data.rating_user_count || 0,
    })
  }

  const fetchUserRating = async () => {
    const { data } = await supabase
      .from('user_ratings')
      .select('rating')
      .eq('format_id', formatId)
      .eq('user_id', user.id)
      .single()
    if (data) {
      setUserRating(data.rating)
      setSubmitted(true)
    }
  }

  const handleRate = async (rating) => {
    if (!user || loading) return
    setLoading(true)

    // Upsert — kalau sudah pernah rating, update
    const { error } = await supabase
      .from('user_ratings')
      .upsert({
        format_id: formatId,
        user_id: user.id,
        rating,
      }, { onConflict: 'format_id,user_id' })

    if (!error) {
      setUserRating(rating)
      setSubmitted(true)
      fetchStats()
    }
    setLoading(false)
  }

  const handleChangeRating = () => {
    setSubmitted(false)
    setHovered(0)
  }

  return (
    <div style={{
      background: '#0a0e1a',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: '14px', padding: '1.4rem 1.5rem',
      marginBottom: '2rem',
    }}>
      <div style={{
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: '0.65rem', color: '#6b7280',
        textTransform: 'uppercase', letterSpacing: '1px',
        marginBottom: '1rem',
      }}>
        ⭐ Rating User
      </div>

      {/* Statistik rating */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '1.5rem',
        marginBottom: '1.2rem', flexWrap: 'wrap',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            fontFamily: 'Syne, sans-serif', fontWeight: 800,
            fontSize: '2.5rem', lineHeight: 1,
            background: 'linear-gradient(135deg, #f59e0b, #fcd34d)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            {stats.count > 0 ? Number(stats.avg).toFixed(1) : '-'}
          </div>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '0.62rem', color: '#6b7280', marginTop: '2px',
          }}>
            dari 5
          </div>
        </div>

        <div>
          {/* Bintang rata-rata */}
          <div style={{ display: 'flex', gap: '2px', marginBottom: '4px' }}>
            {[1, 2, 3, 4, 5].map(s => (
              <svg key={s} width="16" height="16" viewBox="0 0 24 24"
                fill={s <= Math.round(stats.avg) ? '#f59e0b' : 'none'}
                stroke="#f59e0b" strokeWidth="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
            ))}
          </div>
          <div style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '0.65rem', color: '#6b7280',
          }}>
            {stats.count > 0
              ? `${stats.count} user telah rating`
              : 'Belum ada rating'}
          </div>
        </div>

        {/* Bar distribusi mini */}
        {stats.count > 0 && (
          <RatingBars formatId={formatId} total={stats.count} />
        )}
      </div>

      {/* Divider */}
      <div style={{
        height: '1px', background: 'rgba(255,255,255,0.06)',
        marginBottom: '1.2rem',
      }} />

      {/* Input rating user */}
      <Show when="signed-out">
        <div style={{
          display: 'flex', alignItems: 'center',
          justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.8rem',
        }}>
          <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>
            Login untuk memberikan rating
          </span>
          <SignInButton mode="modal">
            <button style={{
              padding: '7px 16px', background: '#6366f1', color: 'white',
              border: 'none', borderRadius: '8px', cursor: 'pointer',
              fontFamily: 'Outfit, sans-serif',
              fontSize: '0.82rem', fontWeight: 600,
            }}>
              Masuk
            </button>
          </SignInButton>
        </div>
      </Show>

      <Show when="signed-in">
        {submitted ? (
          <div style={{
            display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.8rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              <span style={{ fontSize: '0.85rem', color: '#9ca3af' }}>
                Rating kamu:
              </span>
              <div style={{ display: 'flex', gap: '2px' }}>
                {[1, 2, 3, 4, 5].map(s => (
                  <svg key={s} width="18" height="18" viewBox="0 0 24 24"
                    fill={s <= userRating ? '#f59e0b' : 'none'}
                    stroke="#f59e0b" strokeWidth="2">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                ))}
              </div>
              <span style={{
                fontFamily: 'Syne, sans-serif', fontWeight: 700,
                fontSize: '1rem', color: '#f59e0b',
              }}>
                {userRating}/5
              </span>
            </div>
            <button onClick={handleChangeRating} style={{
              background: 'none',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '7px', padding: '5px 12px',
              color: '#6b7280', cursor: 'pointer',
              fontFamily: 'Outfit, sans-serif', fontSize: '0.75rem',
            }}>
              Ubah Rating
            </button>
          </div>
        ) : (
          <div>
            <div style={{
              fontSize: '0.85rem', color: '#9ca3af', marginBottom: '0.8rem',
            }}>
              {userRating > 0 ? 'Pilih rating baru:' : 'Berikan rating kamu:'}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', flexWrap: 'wrap' }}>
              {/* Bintang interaktif */}
              <div style={{ display: 'flex', gap: '4px' }}>
                {[1, 2, 3, 4, 5].map(s => (
                  <button
                    key={s}
                    onClick={() => handleRate(s)}
                    onMouseEnter={() => setHovered(s)}
                    onMouseLeave={() => setHovered(0)}
                    disabled={loading}
                    style={{
                      background: 'none', border: 'none',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      padding: '2px', transition: 'transform 0.1s',
                      transform: hovered >= s ? 'scale(1.2)' : 'scale(1)',
                    }}
                  >
                    <svg width="28" height="28" viewBox="0 0 24 24"
                      fill={s <= (hovered || userRating) ? '#f59e0b' : 'none'}
                      stroke={s <= (hovered || userRating) ? '#f59e0b' : '#4b5563'}
                      strokeWidth="2"
                      style={{ transition: 'all 0.1s' }}
                    >
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                    </svg>
                  </button>
                ))}
              </div>

              {/* Label rating */}
              <span style={{
                fontFamily: 'Outfit, sans-serif', fontSize: '0.85rem',
                color: hovered || userRating ? '#f59e0b' : '#4b5563',
                minWidth: '80px', transition: 'color 0.1s',
              }}>
                {getRatingLabel(hovered || userRating)}
              </span>
            </div>
          </div>
        )}
      </Show>
    </div>
  )
}

// Label deskriptif per bintang
function getRatingLabel(rating) {
  const labels = {
    0: 'Pilih bintang',
    1: '😞 Buruk',
    2: '😐 Kurang',
    3: '🙂 Cukup',
    4: '😊 Bagus',
    5: '🤩 Luar biasa!',
  }
  return labels[rating] || ''
}

// Komponen bar distribusi rating
function RatingBars({ formatId, total }) {
  const [dist, setDist] = useState({})

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from('user_ratings')
        .select('rating')
        .eq('format_id', formatId)

      if (data) {
        const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
        data.forEach(r => { counts[r.rating] = (counts[r.rating] || 0) + 1 })
        setDist(counts)
      }
    }
    fetch()
  }, [formatId])

  return (
    <div style={{ flex: 1, minWidth: '120px' }}>
      {[5, 4, 3, 2, 1].map(s => {
        const count = dist[s] || 0
        const pct = total > 0 ? (count / total) * 100 : 0
        return (
          <div key={s} style={{
            display: 'flex', alignItems: 'center',
            gap: '6px', marginBottom: '3px',
          }}>
            <span style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.6rem', color: '#6b7280',
              minWidth: '8px', textAlign: 'right',
            }}>
              {s}
            </span>
            <svg width="8" height="8" viewBox="0 0 24 24"
              fill="#6b7280" stroke="none">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
            <div style={{
              flex: 1, height: '4px',
              background: 'rgba(255,255,255,0.06)',
              borderRadius: '100px', overflow: 'hidden',
            }}>
              <div style={{
                height: '100%', borderRadius: '100px',
                background: pct > 0
                  ? 'linear-gradient(90deg, #f59e0b, #fcd34d)'
                  : 'transparent',
                width: `${pct}%`,
                transition: 'width 0.5s ease',
              }} />
            </div>
            <span style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.58rem', color: '#4b5563',
              minWidth: '14px',
            }}>
              {count}
            </span>
          </div>
        )
      })}
    </div>
  )
}
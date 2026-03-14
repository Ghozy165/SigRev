'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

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

export default function ManageClient({ titles }) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState(null)
  const [confirmId, setConfirmId] = useState(null)

  const filtered = titles.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async (id, slug) => {
    if (confirmId !== id) {
      setConfirmId(id)
      return
    }
    setDeleting(id)
    const { error } = await supabase
      .from('titles')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Error: ' + error.message)
    } else {
      router.refresh()
    }
    setDeleting(null)
    setConfirmId(null)
  }

  return (
    <main style={{ maxWidth: '900px', margin: '0 auto', padding: '3rem 2.5rem' }}>

      {/* Header */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem',
      }}>
        <div>
          <h1 style={{
            fontFamily: 'Syne, sans-serif', fontWeight: 800,
            fontSize: '2rem', marginBottom: '0.3rem',
          }}>
            Kelola Judul
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>
            {titles.length} judul terdaftar
          </p>
        </div>
        <Link href="/admin" style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          background: '#6366f1', color: 'white',
          padding: '9px 18px', borderRadius: '8px',
          fontSize: '0.85rem', fontWeight: 600, textDecoration: 'none',
        }}>
          + Tambah Judul
        </Link>
      </div>

      {/* Search */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '10px',
        background: '#0f1420',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: '10px', padding: '10px 16px',
        marginBottom: '1.5rem',
      }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.5">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Cari judul..."
          style={{
            background: 'transparent', border: 'none', outline: 'none',
            color: '#e8eaf0', fontFamily: 'Outfit, sans-serif',
            fontSize: '0.9rem', width: '100%',
          }}
        />
      </div>

      {/* Table */}
      <div style={{
        background: '#0f1420',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '14px', overflow: 'hidden',
      }}>
        {/* Table Header */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr 1fr auto',
          padding: '0.8rem 1.2rem',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '0.62rem', color: '#6b7280',
          textTransform: 'uppercase', letterSpacing: '0.5px',
        }}>
          <div>Judul</div>
          <div>Format</div>
          <div>Rating</div>
          <div>Aksi</div>
        </div>

        {/* Rows */}
        {filtered.length === 0 ? (
          <div style={{
            padding: '3rem', textAlign: 'center',
            color: '#6b7280', fontSize: '0.88rem',
          }}>
            Tidak ada judul ditemukan
          </div>
        ) : (
          filtered.map((title, i) => {
            const bestRating = title.formats
              ?.reduce((best, f) =>
                (f.rating_admin || 0) > (best || 0) ? f.rating_admin : best, null)

            return (
              <div key={title.id} style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1fr 1fr auto',
                padding: '1rem 1.2rem',
                borderBottom: i < filtered.length - 1
                  ? '1px solid rgba(255,255,255,0.04)' : 'none',
                alignItems: 'center', gap: '0.5rem',
                transition: 'background 0.15s',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {/* Judul */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {title.cover_url ? (
                    <img src={title.cover_url} alt={title.title}
                      style={{
                        width: '32px', height: '45px',
                        objectFit: 'cover', borderRadius: '4px',
                        border: '1px solid rgba(255,255,255,0.08)',
                        flexShrink: 0,
                      }} />
                  ) : (
                    <div style={{
                      width: '32px', height: '45px', borderRadius: '4px',
                      background: 'rgba(99,102,241,0.15)',
                      flexShrink: 0,
                    }} />
                  )}
                  <div>
                    <div style={{
                      fontFamily: 'Syne, sans-serif', fontWeight: 700,
                      fontSize: '0.9rem', color: '#e8eaf0', marginBottom: '2px',
                    }}>
                      {title.title}
                    </div>
                    <div style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: '0.62rem', color: '#4b5563',
                    }}>
                      /{title.slug}
                    </div>
                  </div>
                </div>

                {/* Format badges */}
                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                  {title.formats?.map(f => {
                    const c = FORMAT_COLORS[f.type]
                    return (
                      <span key={f.id} style={{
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

                {/* Rating */}
                <div style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '0.78rem',
                  color: bestRating ? '#f59e0b' : '#4b5563',
                }}>
                  {bestRating ? `★ ${bestRating}` : '—'}
                </div>

                {/* Aksi */}
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <Link href={`/admin/edit/${title.slug}`} style={{
                    padding: '5px 12px', borderRadius: '6px',
                    background: 'rgba(99,102,241,0.15)',
                    border: '1px solid rgba(99,102,241,0.25)',
                    color: '#a5b4fc', fontSize: '0.75rem',
                    fontWeight: 600, textDecoration: 'none',
                    fontFamily: 'Outfit, sans-serif',
                    whiteSpace: 'nowrap',
                  }}>
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(title.id, title.slug)}
                    disabled={deleting === title.id}
                    style={{
                      padding: '5px 12px', borderRadius: '6px',
                      background: confirmId === title.id
                        ? 'rgba(239,68,68,0.2)' : 'transparent',
                      border: `1px solid ${confirmId === title.id
                        ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.08)'}`,
                      color: confirmId === title.id ? '#fca5a5' : '#6b7280',
                      fontSize: '0.75rem', fontWeight: 600,
                      cursor: 'pointer', fontFamily: 'Outfit, sans-serif',
                      whiteSpace: 'nowrap', transition: 'all 0.15s',
                    }}
                  >
                    {deleting === title.id ? '...' :
                      confirmId === title.id ? 'Yakin?' : 'Hapus'}
                  </button>
                  {confirmId === title.id && (
                    <button
                      onClick={() => setConfirmId(null)}
                      style={{
                        padding: '5px 8px', borderRadius: '6px',
                        background: 'transparent',
                        border: '1px solid rgba(255,255,255,0.08)',
                        color: '#6b7280', fontSize: '0.75rem',
                        cursor: 'pointer', fontFamily: 'Outfit, sans-serif',
                      }}
                    >
                      Batal
                    </button>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </main>
  )
}
'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

const FORMAT_OPTIONS = ['novel', 'manhwa', 'manhua', 'manga', 'anime']
const FORMAT_LABELS = {
  novel: 'Novel', manhwa: 'Manhwa',
  manhua: 'Manhua', manga: 'Manga', anime: 'Anime',
}

const inputStyle = {
  width: '100%', background: '#0f1420',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '10px', padding: '10px 14px',
  color: '#e8eaf0', fontFamily: 'Outfit, sans-serif',
  fontSize: '0.9rem', outline: 'none',
}

const labelStyle = {
  display: 'block', fontSize: '0.82rem',
  color: '#9ca3af', marginBottom: '6px',
  fontFamily: 'JetBrains Mono, monospace',
}

export default function EditClient({ title }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [deletingFormat, setDeletingFormat] = useState(null)
  const [success, setSuccess] = useState(false)
  const [genreInput, setGenreInput] = useState('')

  const [titleData, setTitleData] = useState({
    title: title.title || '',
    slug: title.slug || '',
    synopsis: title.synopsis || '',
    genres: title.genres || [],
    cover_url: title.cover_url || '',
    native_title: title.native_title || '',
  })

  const [formats, setFormats] = useState(
    title.formats?.map(f => ({ ...f, enabled: true })) || []
  )

  const handleTitleChange = (e) => {
    const { name, value } = e.target
    setTitleData(prev => ({ ...prev, [name]: value }))
  }

  const addGenre = () => {
    if (genreInput.trim() && !titleData.genres.includes(genreInput.trim())) {
      setTitleData(prev => ({ ...prev, genres: [...prev.genres, genreInput.trim()] }))
      setGenreInput('')
    }
  }

  const removeGenre = (g) => {
    setTitleData(prev => ({ ...prev, genres: prev.genres.filter(x => x !== g) }))
  }

  const updateFormat = (id, field, value) => {
    setFormats(prev => prev.map(f => f.id === id ? { ...f, [field]: value } : f))
  }

  const handleDeleteFormat = async (formatId, formatType) => {
    if (!confirm(`Hapus format ${FORMAT_LABELS[formatType]}? Semua komentar dan rating di format ini akan ikut terhapus.`)) return
    setDeletingFormat(formatId)
    const { error } = await supabase
      .from('formats').delete().eq('id', formatId)
    if (error) {
      alert('Error: ' + error.message)
    } else {
      setFormats(prev => prev.filter(f => f.id !== formatId))
    }
    setDeletingFormat(null)
  }

  const handleSave = async () => {
    setLoading(true)

    // Update titles
    const { error: titleError } = await supabase
      .from('titles')
      .update({
        title: titleData.title,
        slug: titleData.slug,
        synopsis: titleData.synopsis,
        genres: titleData.genres,
        cover_url: titleData.cover_url,
        native_title: titleData.native_title,
      })
      .eq('id', title.id)

    if (titleError) {
      alert('Error update judul: ' + titleError.message)
      setLoading(false)
      return
    }

    // Update setiap format
    for (const f of formats) {
      const { error } = await supabase
        .from('formats')
        .update({
          review_body: f.review_body,
          rating_admin: parseFloat(f.rating_admin) || null,
          published: f.published,
          status: f.status || null,
          episodes: f.episodes || null,
          chapters: f.chapters || null,
          author: f.author || null,
          studio: f.studio || null,
          anilist_score: f.anilist_score || null,
          year: f.year || null,
        })
        .eq('id', f.id)

      if (error) {
        alert('Error update format: ' + error.message)
        setLoading(false)
        return
      }
    }

    setLoading(false)
    setSuccess(true)
    setTimeout(() => router.push('/admin/manage'), 1500)
  }

  if (success) {
    return (
      <main style={{ maxWidth: '600px', margin: '0 auto', padding: '4rem 2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
        <h2 style={{
          fontFamily: 'Syne, sans-serif', fontWeight: 800,
          fontSize: '1.5rem', marginBottom: '0.5rem',
        }}>
          Berhasil Disimpan!
        </h2>
        <p style={{ color: '#6b7280' }}>Kembali ke halaman kelola...</p>
      </main>
    )
  }

  return (
    <main style={{ maxWidth: '700px', margin: '0 auto', padding: '3rem 2rem' }}>

      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center',
        gap: '1rem', marginBottom: '2rem',
      }}>
        <a href="/admin/manage" style={{
          color: '#6b7280', textDecoration: 'none',
          fontFamily: 'JetBrains Mono, monospace', fontSize: '0.75rem',
        }}>
          ← Kembali
        </a>
        <h1 style={{
          fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.8rem',
        }}>
          Edit Judul
        </h1>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

        {/* Cover Preview */}
        {titleData.cover_url && (
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
            <img src={titleData.cover_url} alt="cover" style={{
              width: '80px', height: '110px', objectFit: 'cover',
              borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)',
            }} />
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Cover URL</label>
              <input name="cover_url" value={titleData.cover_url}
                onChange={handleTitleChange} style={inputStyle} />
            </div>
          </div>
        )}

        {!titleData.cover_url && (
          <div>
            <label style={labelStyle}>Cover URL</label>
            <input name="cover_url" value={titleData.cover_url}
              onChange={handleTitleChange}
              placeholder="https://..."
              style={inputStyle} />
          </div>
        )}

        {/* Judul */}
        <div>
          <label style={labelStyle}>Judul *</label>
          <input name="title" value={titleData.title}
            onChange={handleTitleChange} style={inputStyle} />
        </div>

        {/* Judul Native */}
        <div>
          <label style={labelStyle}>Judul Native (opsional)</label>
          <input name="native_title" value={titleData.native_title}
            onChange={handleTitleChange}
            placeholder="contoh: 나 혼자만 레벨업"
            style={inputStyle} />
        </div>

        {/* Slug */}
        <div>
          <label style={labelStyle}>Slug *</label>
          <input name="slug" value={titleData.slug}
            onChange={handleTitleChange}
            style={{ ...inputStyle, fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }} />
        </div>

        {/* Genre */}
        <div>
          <label style={labelStyle}>Genre</label>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
            {titleData.genres.map(g => (
              <span key={g} style={{
                display: 'inline-flex', alignItems: 'center', gap: '5px',
                padding: '4px 10px', borderRadius: '100px',
                background: 'rgba(99,102,241,0.15)',
                border: '1px solid rgba(99,102,241,0.25)',
                color: '#a5b4fc', fontSize: '0.78rem',
              }}>
                {g}
                <button onClick={() => removeGenre(g)} style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: '#6b7280', fontSize: '0.8rem', lineHeight: 1, padding: 0,
                }}>×</button>
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input value={genreInput}
              onChange={e => setGenreInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addGenre()}
              placeholder="Tambah genre, lalu Enter"
              style={{ ...inputStyle, flex: 1 }} />
            <button onClick={addGenre} style={{
              padding: '10px 16px', background: '#161c2e',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '10px', color: '#a5b4fc',
              cursor: 'pointer', fontSize: '0.82rem', whiteSpace: 'nowrap',
            }}>
              + Tambah
            </button>
          </div>
        </div>

        {/* Synopsis */}
        <div>
          <label style={labelStyle}>Sinopsis</label>
          <textarea name="synopsis" value={titleData.synopsis}
            onChange={handleTitleChange} rows={4}
            style={{ ...inputStyle, resize: 'none' }} />
        </div>

        {/* Divider */}
        <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)' }} />

        {/* Format editor */}
        <div>
          <label style={labelStyle}>Format & Review</label>
          {formats.map(f => (
            <div key={f.id} style={{
              background: '#0f1420',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '12px', padding: '1.2rem',
              marginBottom: '1rem',
            }}>
              {/* Format header */}
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'center', marginBottom: '1rem',
              }}>
                <div style={{
                  fontFamily: 'Syne, sans-serif', fontWeight: 700,
                  fontSize: '0.9rem', color: '#e8eaf0',
                }}>
                  {FORMAT_LABELS[f.type]}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  {/* Toggle published */}
                  <button onClick={() => updateFormat(f.id, 'published', !f.published)} style={{
                    padding: '4px 10px', borderRadius: '6px', cursor: 'pointer',
                    background: f.published ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${f.published ? 'rgba(16,185,129,0.3)' : 'rgba(255,255,255,0.08)'}`,
                    color: f.published ? '#6ee7b7' : '#6b7280',
                    fontSize: '0.72rem', fontWeight: 600,
                    fontFamily: 'JetBrains Mono, monospace',
                  }}>
                    {f.published ? '● Published' : '○ Draft'}
                  </button>
                  {/* Hapus format */}
                  <button
                    onClick={() => handleDeleteFormat(f.id, f.type)}
                    disabled={deletingFormat === f.id}
                    style={{
                      padding: '4px 10px', borderRadius: '6px', cursor: 'pointer',
                      background: 'rgba(239,68,68,0.1)',
                      border: '1px solid rgba(239,68,68,0.25)',
                      color: '#fca5a5', fontSize: '0.72rem', fontWeight: 600,
                      fontFamily: 'JetBrains Mono, monospace',
                    }}
                  >
                    {deletingFormat === f.id ? '...' : 'Hapus Format'}
                  </button>
                </div>
              </div>

              {/* Info AniList */}
              <div style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr',
                gap: '0.8rem', marginBottom: '0.8rem',
              }}>
                <div>
                  <label style={labelStyle}>Rating Admin</label>
                  <input type="number" min="1" max="5" step="0.1"
                    value={f.rating_admin || ''}
                    onChange={e => updateFormat(f.id, 'rating_admin', e.target.value)}
                    placeholder="1.0 – 5.0"
                    style={{ ...inputStyle, width: '100%' }} />
                </div>
                <div>
                  <label style={labelStyle}>Skor AniList</label>
                  <input type="number" min="0" max="5" step="0.1"
                    value={f.anilist_score || ''}
                    onChange={e => updateFormat(f.id, 'anilist_score', e.target.value)}
                    placeholder="0.0 – 5.0"
                    style={{ ...inputStyle, width: '100%' }} />
                </div>
                <div>
                  <label style={labelStyle}>Status</label>
                  <select value={f.status || ''}
                    onChange={e => updateFormat(f.id, 'status', e.target.value)}
                    style={{ ...inputStyle }}>
                    <option value="">— Pilih Status —</option>
                    <option value="FINISHED">Selesai</option>
                    <option value="RELEASING">Berlangsung</option>
                    <option value="HIATUS">Hiatus</option>
                    <option value="CANCELLED">Dibatalkan</option>
                    <option value="NOT_YET_RELEASED">Belum Rilis</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>
                    {f.type === 'anime' ? 'Episodes' : 'Chapters'}
                  </label>
                  <input type="number"
                    value={f.type === 'anime' ? (f.episodes || '') : (f.chapters || '')}
                    onChange={e => updateFormat(f.id,
                      f.type === 'anime' ? 'episodes' : 'chapters',
                      e.target.value
                    )}
                    placeholder="contoh: 24"
                    style={{ ...inputStyle, width: '100%' }} />
                </div>
                <div>
                  <label style={labelStyle}>
                    {f.type === 'anime' ? 'Studio' : 'Author'}
                  </label>
                  <input
                    value={f.type === 'anime' ? (f.studio || '') : (f.author || '')}
                    onChange={e => updateFormat(f.id,
                      f.type === 'anime' ? 'studio' : 'author',
                      e.target.value
                    )}
                    placeholder={f.type === 'anime' ? 'contoh: MAPPA' : 'contoh: Chugong'}
                    style={{ ...inputStyle, width: '100%' }} />
                </div>
                <div>
                  <label style={labelStyle}>Tahun</label>
                  <input type="number"
                    value={f.year || ''}
                    onChange={e => updateFormat(f.id, 'year', e.target.value)}
                    placeholder="contoh: 2018"
                    style={{ ...inputStyle, width: '100%' }} />
                </div>
              </div>

              {/* Review body */}
              <div>
                <label style={labelStyle}>Isi Review</label>
                <textarea rows={5}
                  value={f.review_body || ''}
                  onChange={e => updateFormat(f.id, 'review_body', e.target.value)}
                  placeholder={`Tulis review ${FORMAT_LABELS[f.type]}...`}
                  style={{ ...inputStyle, resize: 'none' }} />
              </div>
            </div>
          ))}
        </div>

        {/* Save Button */}
        <button onClick={handleSave} disabled={loading} style={{
          padding: '13px', background: loading ? '#1f2937' : '#6366f1',
          color: loading ? '#4b5563' : 'white',
          border: 'none', borderRadius: '10px', cursor: 'pointer',
          fontFamily: 'Outfit, sans-serif', fontSize: '0.9rem', fontWeight: 600,
        }}>
          {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
      </div>
    </main>
  )
}
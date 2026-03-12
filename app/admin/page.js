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

export default function AdminPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [genreInput, setGenreInput] = useState('')

  const [title, setTitle] = useState({
    title: '', slug: '', synopsis: '', genres: [],
  })

  const [formats, setFormats] = useState([
    { type: 'novel', review_body: '', rating_admin: '', enabled: false }
  ])

  const handleTitleChange = (e) => {
    const { name, value } = e.target
    setTitle(prev => {
      const updated = { ...prev, [name]: value }
      if (name === 'title') {
        updated.slug = value.toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-').trim()
      }
      return updated
    })
  }

  const addGenre = () => {
    if (genreInput.trim() && !title.genres.includes(genreInput.trim())) {
      setTitle(prev => ({ ...prev, genres: [...prev.genres, genreInput.trim()] }))
      setGenreInput('')
    }
  }

  const removeGenre = (g) => {
    setTitle(prev => ({ ...prev, genres: prev.genres.filter(x => x !== g) }))
  }

  const toggleFormat = (type) => {
    setFormats(prev => {
      const exists = prev.find(f => f.type === type)
      if (exists) {
        return prev.map(f => f.type === type ? { ...f, enabled: !f.enabled } : f)
      }
      return [...prev, { type, review_body: '', rating_admin: '', enabled: true }]
    })
  }

  const updateFormat = (type, field, value) => {
    setFormats(prev => prev.map(f => f.type === type ? { ...f, [field]: value } : f))
  }

  const isFormatEnabled = (type) => formats.find(f => f.type === type)?.enabled || false
  const getFormat = (type) => formats.find(f => f.type === type) || {}

  const handleSubmit = async () => {
    const enabledFormats = formats.filter(f => f.enabled)
    if (!title.title || !title.slug) {
      alert('Judul dan slug wajib diisi!')
      return
    }
    if (enabledFormats.length === 0) {
      alert('Pilih minimal satu format!')
      return
    }

    setLoading(true)

    // Insert judul
    const { data: titleData, error: titleError } = await supabase
      .from('titles')
      .insert([{
        title: title.title,
        slug: title.slug,
        synopsis: title.synopsis,
        genres: title.genres,
      }])
      .select()
      .single()

    if (titleError) {
      alert('Error: ' + titleError.message)
      setLoading(false)
      return
    }

    // Insert format-format yang dipilih
    const formatInserts = enabledFormats.map(f => ({
      title_id: titleData.id,
      type: f.type,
      review_body: f.review_body,
      rating_admin: parseFloat(f.rating_admin) || null,
      published: true,
    }))

    const { error: formatError } = await supabase
      .from('formats')
      .insert(formatInserts)

    setLoading(false)

    if (formatError) {
      alert('Error format: ' + formatError.message)
    } else {
      setSuccess(true)
      setTimeout(() => router.push('/explore'), 1500)
    }
  }

  if (success) {
    return (
      <main style={{ maxWidth: '600px', margin: '0 auto', padding: '4rem 2rem', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✅</div>
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.5rem', marginBottom: '0.5rem' }}>
          Berhasil Ditambahkan!
        </h2>
        <p style={{ color: '#6b7280' }}>Mengalihkan ke halaman explore...</p>
      </main>
    )
  }

  return (
    <main style={{ maxWidth: '700px', margin: '0 auto', padding: '3rem 2rem' }}>
      <h1 style={{
        fontFamily: 'Syne, sans-serif', fontWeight: 800,
        fontSize: '2rem', marginBottom: '0.5rem',
      }}>
        Tambah Judul
      </h1>
      <p style={{ color: '#6b7280', marginBottom: '2.5rem', fontSize: '0.9rem' }}>
        Satu judul bisa memiliki beberapa format sekaligus
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

        {/* Judul */}
        <div>
          <label style={labelStyle}>Judul *</label>
          <input name="title" value={title.title}
            onChange={handleTitleChange} placeholder="contoh: Solo Leveling"
            style={inputStyle} />
        </div>

        {/* Slug */}
        <div>
          <label style={labelStyle}>
            Slug * <span style={{ color: '#4b5563' }}>(auto-generated)</span>
          </label>
          <input name="slug" value={title.slug}
            onChange={handleTitleChange}
            style={{ ...inputStyle, fontFamily: 'JetBrains Mono, monospace', fontSize: '0.85rem' }} />
        </div>

        {/* Genre */}
        <div>
          <label style={labelStyle}>Genre</label>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
            {title.genres.map(g => (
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
            <input
              value={genreInput}
              onChange={e => setGenreInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addGenre()}
              placeholder="contoh: Action, lalu Enter"
              style={{ ...inputStyle, flex: 1 }}
            />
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
          <textarea name="synopsis" value={title.synopsis}
            onChange={handleTitleChange} rows={3}
            placeholder="Ringkasan cerita singkat..."
            style={{ ...inputStyle, resize: 'none' }} />
        </div>

        {/* Format Selection */}
        <div>
          <label style={labelStyle}>Format yang Tersedia *</label>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            {FORMAT_OPTIONS.map(type => (
              <button key={type} onClick={() => toggleFormat(type)} style={{
                padding: '7px 16px', borderRadius: '8px', cursor: 'pointer',
                border: isFormatEnabled(type)
                  ? '1px solid rgba(99,102,241,0.4)'
                  : '1px solid rgba(255,255,255,0.08)',
                background: isFormatEnabled(type) ? 'rgba(99,102,241,0.2)' : 'transparent',
                color: isFormatEnabled(type) ? '#a5b4fc' : '#6b7280',
                fontFamily: 'Outfit, sans-serif', fontSize: '0.85rem', fontWeight: 500,
                transition: 'all 0.15s',
              }}>
                {FORMAT_LABELS[type]}
              </button>
            ))}
          </div>

          {/* Form per format yang dipilih */}
          {FORMAT_OPTIONS.filter(isFormatEnabled).map(type => (
            <div key={type} style={{
              background: '#0f1420',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '12px', padding: '1.2rem',
              marginBottom: '1rem',
            }}>
              <div style={{
                fontFamily: 'Syne, sans-serif', fontWeight: 700,
                fontSize: '0.9rem', marginBottom: '1rem',
                color: '#e8eaf0',
              }}>
                {FORMAT_LABELS[type]}
              </div>

              <div style={{ marginBottom: '0.8rem' }}>
                <label style={labelStyle}>Rating Admin (1.0 – 5.0)</label>
                <input
                  type="number" min="1" max="5" step="0.1"
                  value={getFormat(type).rating_admin || ''}
                  onChange={e => updateFormat(type, 'rating_admin', e.target.value)}
                  placeholder="contoh: 4.5"
                  style={{ ...inputStyle, width: '120px' }}
                />
              </div>

              <div>
                <label style={labelStyle}>Isi Review</label>
                <textarea
                  rows={4}
                  value={getFormat(type).review_body || ''}
                  onChange={e => updateFormat(type, 'review_body', e.target.value)}
                  placeholder={`Tulis review ${FORMAT_LABELS[type]} di sini...`}
                  style={{ ...inputStyle, resize: 'none' }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            padding: '13px', background: loading ? '#1f2937' : '#6366f1',
            color: loading ? '#4b5563' : 'white',
            border: 'none', borderRadius: '10px', cursor: 'pointer',
            fontFamily: 'Outfit, sans-serif', fontSize: '0.9rem', fontWeight: 600,
            transition: 'all 0.2s',
          }}
        >
          {loading ? 'Menyimpan...' : 'Simpan Judul & Review'}
        </button>
      </div>
    </main>
  )
}
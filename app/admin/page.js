'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'

export default function AdminPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [form, setForm] = useState({
    title: '',
    author: '',
    type: 'novel',
    genre: '',
    rating: '',
    synopsis: '',
    review_body: '',
    slug: '',
    published: true,
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => {
      const updated = { ...prev, [name]: value }
      // Auto-generate slug dari title
      if (name === 'title') {
        updated.slug = value
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .replace(/\s+/g, '-')
          .trim()
      }
      return updated
    })
  }

  const handleSubmit = async () => {
    if (!form.title || !form.author || !form.genre || !form.rating || !form.slug) {
      alert('Mohon isi semua field yang wajib!')
      return
    }
    setLoading(true)
    const { error } = await supabase
      .from('reviews')
      .insert([{ ...form, rating: parseFloat(form.rating) }])

    setLoading(false)
    if (error) {
      alert('Error: ' + error.message)
    } else {
      setSuccess(true)
      setTimeout(() => {
        router.push('/')
      }, 1500)
    }
  }

  if (success) {
    return (
      <main className="max-w-xl mx-auto px-6 py-20 text-center">
        <div className="text-5xl mb-4">✅</div>
        <h2 className="text-2xl font-bold mb-2">Review Berhasil Ditambah!</h2>
        <p className="text-gray-400">Mengalihkan ke beranda...</p>
      </main>
    )
  }

  return (
    <main className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-bold mb-2">Tambah Review</h1>
      <p className="text-gray-400 mb-8">Isi form di bawah untuk menambah review baru</p>

      <div className="flex flex-col gap-5">

        {/* Title */}
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Judul *</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="contoh: Laut Bercerita"
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Author */}
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Penulis / Mangaka *</label>
          <input
            name="author"
            value={form.author}
            onChange={handleChange}
            placeholder="contoh: Leila S. Chudori"
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Type & Genre */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Tipe *</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="novel">Novel</option>
              <option value="comic">Komik</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Genre *</label>
            <input
              name="genre"
              value={form.genre}
              onChange={handleChange}
              placeholder="contoh: Fiksi Sastra"
              className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Rating */}
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Rating * (1.0 – 5.0)</label>
          <input
            name="rating"
            value={form.rating}
            onChange={handleChange}
            type="number"
            min="1"
            max="5"
            step="0.1"
            placeholder="contoh: 4.5"
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Synopsis */}
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Sinopsis</label>
          <textarea
            name="synopsis"
            value={form.synopsis}
            onChange={handleChange}
            rows={3}
            placeholder="Ringkasan cerita singkat..."
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 resize-none"
          />
        </div>

        {/* Review Body */}
        <div>
          <label className="text-sm text-gray-400 mb-1 block">Isi Review *</label>
          <textarea
            name="review_body"
            value={form.review_body}
            onChange={handleChange}
            rows={6}
            placeholder="Tulis review lengkap kamu di sini..."
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 resize-none"
          />
        </div>

        {/* Slug */}
        <div>
          <label className="text-sm text-gray-400 mb-1 block">
            Slug * <span className="text-gray-600">(auto-generated, bisa diedit)</span>
          </label>
          <input
            name="slug"
            value={form.slug}
            onChange={handleChange}
            placeholder="contoh: laut-bercerita"
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-all"
        >
          {loading ? 'Menyimpan...' : 'Simpan Review'}
        </button>

      </div>
    </main>
  )
}
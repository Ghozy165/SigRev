'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'

export default function Comments({ reviewId }) {
  const [comments, setComments] = useState([])
  const [user, setUser] = useState(null)
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(false)

  // Cek user login & ambil komentar saat halaman dibuka
  useEffect(() => {
    getUser()
    getComments()
  }, [])

  const getUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    setUser(user)
  }

  const getComments = async () => {
    const { data } = await supabase
      .from('comments')
      .select('*')
      .eq('review_id', reviewId)
      .order('created_at', { ascending: false })
    setComments(data || [])
  }

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.href }
    })
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  const handleSubmit = async () => {
    if (!newComment.trim()) return
    setLoading(true)

    const { error } = await supabase
      .from('comments')
      .insert([{
        review_id: reviewId,
        user_id: user.id,
        content: newComment.trim(),
        user_email: user.email,
        user_name: user.user_metadata?.full_name || user.email,
      }])

    setLoading(false)
    if (!error) {
      setNewComment('')
      getComments()
    } else {
      alert('Gagal kirim komentar: ' + error.message)
    }
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric'
    })
  }

  return (
    <div className="mt-12 border-t border-gray-800 pt-10">
      <h2 className="text-xl font-bold mb-6">
        Komentar <span className="text-gray-500 font-normal">({comments.length})</span>
      </h2>

      {/* Form komentar */}
      {user ? (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-gray-400">
              Login sebagai <span className="text-white">{user.user_metadata?.full_name || user.email}</span>
            </span>
            <button
              onClick={handleLogout}
              className="text-xs text-gray-500 hover:text-red-400 transition-colors"
            >
              Logout
            </button>
          </div>
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            rows={3}
            placeholder="Tulis komentarmu..."
            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-indigo-500 resize-none"
          />
          <button
            onClick={handleSubmit}
            disabled={loading || !newComment.trim()}
            className="mt-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-all"
          >
            {loading ? 'Mengirim...' : 'Kirim Komentar'}
          </button>
        </div>
      ) : (
        <div className="mb-8 p-5 bg-gray-900 border border-gray-800 rounded-xl text-center">
          <p className="text-gray-400 mb-3 text-sm">Login untuk meninggalkan komentar</p>
          <button
            onClick={handleLogin}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg transition-all"
          >
            Masuk dengan Google
          </button>
        </div>
      )}

      {/* Daftar komentar */}
      <div className="flex flex-col gap-4">
        {comments.length === 0 && (
          <p className="text-gray-500 text-sm">Belum ada komentar. Jadilah yang pertama!</p>
        )}
        {comments.map(comment => (
          <div key={comment.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold">
                  {(comment.user_name || 'U')[0].toUpperCase()}
                </div>
                <span className="text-sm font-medium">{comment.user_name || 'User'}</span>
              </div>
              <span className="text-xs text-gray-500">{formatDate(comment.created_at)}</span>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">{comment.content}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
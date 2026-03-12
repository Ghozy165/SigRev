'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Show, SignInButton, useUser } from '@clerk/nextjs'

export default function Comments({ formatId }) {
  const { user } = useUser()
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    getComments()
  }, [formatId])

  const getComments = async () => {
    const { data } = await supabase
      .from('comments')
      .select('*')
      .eq('format_id', formatId)
      .is('parent_id', null)
      .order('created_at', { ascending: false })
    setComments(data || [])
  }

  const handleSubmit = async () => {
    if (!newComment.trim() || !user) return
    setLoading(true)
    const { error } = await supabase.from('comments').insert([{
      format_id: formatId,
      user_id: user.id,
      content: newComment.trim(),
      user_email: user.primaryEmailAddress?.emailAddress,
      user_name: user.fullName || user.primaryEmailAddress?.emailAddress,
    }])
    setLoading(false)
    if (!error) {
      setNewComment('')
      getComments()
    }
  }

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric', month: 'long', year: 'numeric'
  })

  return (
    <div style={{
      marginTop: '2rem',
      borderTop: '1px solid rgba(255,255,255,0.06)',
      paddingTop: '2rem',
    }}>
      <h2 style={{
        fontFamily: 'Syne, sans-serif', fontWeight: 700,
        fontSize: '1.1rem', marginBottom: '1.5rem',
      }}>
        Komentar{' '}
        <span style={{ color: '#6b7280', fontWeight: 400 }}>({comments.length})</span>
      </h2>

      {/* Form — sudah login */}
      <Show when="signed-in">
        <div style={{ marginBottom: '2rem' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            marginBottom: '0.8rem',
          }}>
            {user?.imageUrl && (
              <img src={user.imageUrl} alt="avatar"
                style={{ width: '24px', height: '24px', borderRadius: '50%' }} />
            )}
            <span style={{ fontSize: '0.82rem', color: '#9ca3af' }}>
              {user?.fullName || user?.primaryEmailAddress?.emailAddress}
            </span>
          </div>
          <textarea
            value={newComment}
            onChange={e => setNewComment(e.target.value)}
            rows={3}
            placeholder="Tulis komentarmu..."
            style={{
              width: '100%', background: '#0f1420',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '10px', padding: '12px 16px',
              color: '#e8eaf0', fontFamily: 'Outfit, sans-serif',
              fontSize: '0.9rem', outline: 'none', resize: 'none',
            }}
          />
          <button
            onClick={handleSubmit}
            disabled={loading || !newComment.trim()}
            style={{
              marginTop: '0.6rem', padding: '9px 20px',
              background: loading || !newComment.trim() ? '#1f2937' : '#6366f1',
              color: loading || !newComment.trim() ? '#4b5563' : 'white',
              border: 'none', borderRadius: '8px', cursor: 'pointer',
              fontFamily: 'Outfit, sans-serif',
              fontSize: '0.85rem', fontWeight: 600,
            }}
          >
            {loading ? 'Mengirim...' : 'Kirim Komentar'}
          </button>
        </div>
      </Show>

      {/* Prompt login — belum login */}
      <Show when="signed-out">
        <div style={{
          padding: '1.5rem', background: '#0f1420',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '12px', textAlign: 'center', marginBottom: '2rem',
        }}>
          <p style={{ color: '#6b7280', fontSize: '0.88rem', marginBottom: '1rem' }}>
            Login untuk meninggalkan komentar
          </p>
          <SignInButton mode="modal">
            <button style={{
              padding: '9px 20px', background: '#6366f1', color: 'white',
              border: 'none', borderRadius: '8px', cursor: 'pointer',
              fontFamily: 'Outfit, sans-serif',
              fontSize: '0.85rem', fontWeight: 600,
            }}>
              Masuk dengan Google
            </button>
          </SignInButton>
        </div>
      </Show>

      {/* Daftar komentar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {comments.length === 0 && (
          <p style={{ color: '#4b5563', fontSize: '0.85rem' }}>
            Belum ada komentar. Jadilah yang pertama!
          </p>
        )}
        {comments.map(comment => (
          <div key={comment.id} style={{
            background: '#0f1420',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '12px', padding: '1rem 1.2rem',
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', marginBottom: '0.6rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '28px', height: '28px', borderRadius: '50%',
                  background: '#6366f1', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.7rem', fontWeight: 700, color: 'white',
                }}>
                  {(comment.user_name || 'U')[0].toUpperCase()}
                </div>
                <span style={{ fontSize: '0.85rem', fontWeight: 500 }}>
                  {comment.user_name || 'User'}
                </span>
              </div>
              <span style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.68rem', color: '#4b5563',
              }}>
                {formatDate(comment.created_at)}
              </span>
            </div>
            <p style={{ fontSize: '0.88rem', color: '#d1d5db', lineHeight: 1.6 }}>
              {comment.content}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
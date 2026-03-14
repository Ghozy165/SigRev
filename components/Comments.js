'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Show, SignInButton, useUser } from '@clerk/nextjs'
import { useRole } from '@/lib/useRole'

export default function Comments({ formatId }) {
  const { user } = useUser()
  const { isAdmin } = useRole()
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
      .order('created_at', { ascending: true })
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
      parent_id: null,
    }])
    setLoading(false)
    if (!error) {
      setNewComment('')
      getComments()
    }
  }

  const buildTree = (comments) => {
    const map = {}
    const roots = []
    comments.forEach(c => { map[c.id] = { ...c, children: [] } })
    comments.forEach(c => {
      if (c.parent_id && map[c.parent_id]) {
        map[c.parent_id].children.push(map[c.id])
      } else {
        roots.push(map[c.id])
      }
    })
    return roots
  }

  const tree = buildTree(comments)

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

      {/* Form komentar utama */}
      <Show when="signed-in">
        <div style={{ marginBottom: '2rem' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            marginBottom: '0.8rem',
          }}>
            <Avatar name={user?.fullName || user?.primaryEmailAddress?.emailAddress} src={user?.imageUrl} size={24} />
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
        {comments.length === 0 && (
          <p style={{ color: '#4b5563', fontSize: '0.85rem' }}>
            Belum ada komentar. Jadilah yang pertama!
          </p>
        )}
        {tree.map(comment => (
          <CommentNode
            key={comment.id}
            comment={comment}
            formatId={formatId}
            user={user}
            isAdmin={isAdmin}
            onRefresh={getComments}
            formatDate={formatDate}
            depth={0}
          />
        ))}
      </div>
    </div>
  )
}

function CommentNode({ comment, formatId, user, isAdmin, onRefresh, formatDate, depth }) {
  const [showReplyForm, setShowReplyForm] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [loading, setLoading] = useState(false)
  const [showChildren, setShowChildren] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(comment.content)
  const [editLoading, setEditLoading] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  // Cek apakah user boleh edit/hapus
  const canEdit = user && (isAdmin || user.id === comment.user_id)

  const handleReply = async () => {
    if (!replyText.trim() || !user) return
    setLoading(true)
    const { error } = await supabase.from('comments').insert([{
      format_id: formatId,
      user_id: user.id,
      content: replyText.trim(),
      user_email: user.primaryEmailAddress?.emailAddress,
      user_name: user.fullName || user.primaryEmailAddress?.emailAddress,
      parent_id: comment.id,
    }])
    setLoading(false)
    if (!error) {
      setReplyText('')
      setShowReplyForm(false)
      onRefresh()
    }
  }

  const handleEdit = async () => {
    if (!editText.trim()) return
    setEditLoading(true)
    const { error } = await supabase
      .from('comments')
      .update({ content: editText.trim() })
      .eq('id', comment.id)
    setEditLoading(false)
    if (!error) {
      setIsEditing(false)
      onRefresh()
    }
  }

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setDeleteLoading(true)
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', comment.id)
    setDeleteLoading(false)
    if (!error) {
      onRefresh()
    }
  }

  const indentColor = [
    'rgba(99,102,241,0.5)',
    'rgba(139,92,246,0.4)',
    'rgba(168,85,247,0.35)',
    'rgba(192,132,252,0.3)',
  ][Math.min(depth, 3)]

  return (
    <div style={{ display: 'flex', gap: '0', position: 'relative' }}>
      {depth > 0 && (
        <div style={{
          width: '2px', minWidth: '2px',
          background: indentColor,
          borderRadius: '100px',
          marginRight: '12px',
          marginLeft: `${(depth - 1) * 8}px`,
          cursor: comment.children?.length > 0 ? 'pointer' : 'default',
        }} onClick={() => setShowChildren(!showChildren)} />
      )}

      <div style={{ flex: 1 }}>
        <div style={{
          background: depth === 0 ? '#0f1420' : 'rgba(255,255,255,0.02)',
          border: `1px solid ${depth === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.04)'}`,
          borderRadius: '12px', padding: '0.9rem 1.1rem',
        }}>
          {/* Header */}
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', marginBottom: '0.5rem',
            flexWrap: 'wrap', gap: '0.4rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
              <Avatar name={comment.user_name || 'U'} size={22} />
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#e8eaf0' }}>
                {comment.user_name || 'User'}
              </span>
              {depth > 0 && (
                <span style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '0.6rem', color: indentColor,
                  background: `${indentColor}20`,
                  padding: '1px 6px', borderRadius: '4px',
                }}>
                  reply
                </span>
              )}
              {/* Badge edited */}
              {comment.updated_at && comment.updated_at !== comment.created_at && (
                <span style={{
                  fontFamily: 'JetBrains Mono, monospace',
                  fontSize: '0.58rem', color: '#4b5563',
                }}>
                  (diedit)
                </span>
              )}
            </div>
            <span style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.65rem', color: '#4b5563',
            }}>
              {formatDate(comment.created_at)}
            </span>
          </div>

          {/* Isi komentar atau form edit */}
          {isEditing ? (
            <div style={{ marginBottom: '0.6rem' }}>
              <textarea
                value={editText}
                onChange={e => setEditText(e.target.value)}
                rows={2}
                autoFocus
                style={{
                  width: '100%', background: '#0a0e1a',
                  border: '1px solid rgba(99,102,241,0.3)',
                  borderRadius: '8px', padding: '8px 12px',
                  color: '#e8eaf0', fontFamily: 'Outfit, sans-serif',
                  fontSize: '0.85rem', outline: 'none', resize: 'none',
                }}
              />
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.4rem' }}>
                <button onClick={handleEdit} disabled={editLoading} style={{
                  padding: '5px 14px',
                  background: editLoading ? '#1f2937' : '#6366f1',
                  color: editLoading ? '#4b5563' : 'white',
                  border: 'none', borderRadius: '6px', cursor: 'pointer',
                  fontFamily: 'Outfit, sans-serif', fontSize: '0.78rem', fontWeight: 600,
                }}>
                  {editLoading ? '...' : 'Simpan'}
                </button>
                <button onClick={() => { setIsEditing(false); setEditText(comment.content) }} style={{
                  padding: '5px 12px', background: 'transparent',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '6px', cursor: 'pointer',
                  color: '#6b7280', fontFamily: 'Outfit, sans-serif', fontSize: '0.78rem',
                }}>
                  Batal
                </button>
              </div>
            </div>
          ) : (
            <p style={{
              fontSize: '0.88rem', color: '#d1d5db',
              lineHeight: 1.6, marginBottom: '0.6rem',
            }}>
              {comment.content}
            </p>
          )}

          {/* Tombol aksi */}
          {!isEditing && (
            <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', flexWrap: 'wrap' }}>
              {/* Balas */}
              {user && (
                <button onClick={() => setShowReplyForm(!showReplyForm)} style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontFamily: 'Outfit, sans-serif', fontSize: '0.75rem',
                  color: showReplyForm ? '#6366f1' : '#6b7280',
                  display: 'flex', alignItems: 'center', gap: '4px',
                  padding: 0, transition: 'color 0.15s',
                }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2">
                    <polyline points="9 17 4 12 9 7"/>
                    <path d="M20 18v-2a4 4 0 0 0-4-4H4"/>
                  </svg>
                  {showReplyForm ? 'Batal' : 'Balas'}
                </button>
              )}

              {/* Edit — hanya owner atau admin */}
              {canEdit && (
                <button onClick={() => setIsEditing(true)} style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontFamily: 'Outfit, sans-serif', fontSize: '0.75rem',
                  color: '#6b7280', padding: 0, transition: 'color 0.15s',
                  display: 'flex', alignItems: 'center', gap: '4px',
                }}>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                  Edit
                </button>
              )}

              {/* Hapus — hanya owner atau admin */}
              {canEdit && (
                <button
                  onClick={handleDelete}
                  disabled={deleteLoading}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    fontFamily: 'Outfit, sans-serif', fontSize: '0.75rem',
                    color: confirmDelete ? '#fca5a5' : '#6b7280',
                    padding: 0, transition: 'color 0.15s',
                    display: 'flex', alignItems: 'center', gap: '4px',
                  }}
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                    <path d="M10 11v6M14 11v6"/>
                  </svg>
                  {deleteLoading ? '...' : confirmDelete ? 'Yakin hapus?' : 'Hapus'}
                </button>
              )}

              {/* Batal konfirmasi hapus */}
              {confirmDelete && (
                <button onClick={() => setConfirmDelete(false)} style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontFamily: 'Outfit, sans-serif', fontSize: '0.75rem',
                  color: '#6b7280', padding: 0,
                }}>
                  Batal
                </button>
              )}

              {/* Sembunyikan reply */}
              {comment.children?.length > 0 && (
                <button onClick={() => setShowChildren(!showChildren)} style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontFamily: 'JetBrains Mono, monospace', fontSize: '0.68rem',
                  color: '#6b7280', padding: 0,
                  display: 'flex', alignItems: 'center', gap: '4px',
                }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2.5"
                    style={{ transform: showChildren ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                  {showChildren ? 'Sembunyikan' : `${comment.children.length} balasan`}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Form reply */}
        {showReplyForm && user && (
          <div style={{
            marginTop: '0.6rem', padding: '0.9rem',
            background: 'rgba(99,102,241,0.05)',
            border: '1px solid rgba(99,102,241,0.15)',
            borderRadius: '10px',
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              marginBottom: '0.6rem',
            }}>
              <Avatar name={user.fullName || user.primaryEmailAddress?.emailAddress} src={user.imageUrl} size={20} />
              <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                Membalas{' '}
                <span style={{ color: '#a5b4fc' }}>@{comment.user_name}</span>
              </span>
            </div>
            <textarea
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
              rows={2}
              placeholder={`Balas komentar ${comment.user_name}...`}
              autoFocus
              style={{
                width: '100%', background: '#0a0e1a',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px', padding: '10px 14px',
                color: '#e8eaf0', fontFamily: 'Outfit, sans-serif',
                fontSize: '0.85rem', outline: 'none', resize: 'none',
              }}
            />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button onClick={handleReply} disabled={loading || !replyText.trim()} style={{
                padding: '7px 16px',
                background: loading || !replyText.trim() ? '#1f2937' : '#6366f1',
                color: loading || !replyText.trim() ? '#4b5563' : 'white',
                border: 'none', borderRadius: '7px', cursor: 'pointer',
                fontFamily: 'Outfit, sans-serif', fontSize: '0.8rem', fontWeight: 600,
              }}>
                {loading ? 'Mengirim...' : 'Kirim Balasan'}
              </button>
              <button onClick={() => { setShowReplyForm(false); setReplyText('') }} style={{
                padding: '7px 14px', background: 'transparent',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '7px', cursor: 'pointer',
                color: '#6b7280', fontFamily: 'Outfit, sans-serif', fontSize: '0.8rem',
              }}>
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Children */}
        {showChildren && comment.children?.length > 0 && (
          <div style={{
            marginTop: '0.6rem',
            display: 'flex', flexDirection: 'column', gap: '0.6rem',
          }}>
            {comment.children.map(child => (
              <CommentNode
                key={child.id}
                comment={child}
                formatId={formatId}
                user={user}
                isAdmin={isAdmin}
                onRefresh={onRefresh}
                formatDate={formatDate}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function Avatar({ name, src, size = 28 }) {
  if (src) return (
    <img src={src} alt={name}
      style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover' }} />
  )
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.4, fontWeight: 700, color: 'white',
      flexShrink: 0,
    }}>
      {(name || 'U')[0].toUpperCase()}
    </div>
  )
}
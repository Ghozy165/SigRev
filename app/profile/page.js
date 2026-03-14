import { auth, clerkClient } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import ProfileClient from '@/components/ProfileClient'

export default async function ProfilePage() {
  const { userId } = await auth()
  if (!userId) redirect('/')

  const client = await clerkClient()
  const user = await client.users.getUser(userId)

  // Ambil riwayat rating + info format + judul
  const { data: ratings } = await supabase
    .from('user_ratings')
    .select(`
      id, rating, created_at,
      formats (
        id, type, rating_admin,
        titles (
          id, title, slug, cover_url
        )
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  // Ambil riwayat komentar + info format + judul
  const { data: comments } = await supabase
    .from('comments')
    .select(`
      id, content, created_at, updated_at, parent_id,
      formats (
        id, type,
        titles (
          id, title, slug, cover_url
        )
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  return (
    <ProfileClient
      user={{
        name: user.fullName || user.emailAddresses[0]?.emailAddress,
        email: user.emailAddresses[0]?.emailAddress,
        imageUrl: user.imageUrl,
        createdAt: user.createdAt,
      }}
      ratings={ratings || []}
      comments={comments || []}
    />
  )
}
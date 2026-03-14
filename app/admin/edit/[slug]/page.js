import { supabase } from '@/lib/supabase'
import { auth, clerkClient } from '@clerk/nextjs/server'
import { redirect, notFound } from 'next/navigation'
import EditClient from '@/components/EditClient'

export default async function EditPage({ params }) {
  const { slug } = await params
  const { userId } = await auth()
  if (!userId) redirect('/')

  const client = await clerkClient()
  const user = await client.users.getUser(userId)
  if (user.publicMetadata?.role !== 'admin') redirect('/')

  const { data: title } = await supabase
    .from('titles')
    .select(`
      *,
      formats (
        id, type, review_body, rating_admin, published,
        anilist_id, anilist_score, status,
        episodes, chapters, author, studio, year
      )
    `)
    .eq('slug', slug)
    .single()

  if (!title) notFound()

  return <EditClient title={title} />
}
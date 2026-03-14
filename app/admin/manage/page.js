import { supabase } from '@/lib/supabase'
import { auth } from '@clerk/nextjs/server'
import { clerkClient } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import ManageClient from '@/components/ManageClient'

export default async function ManagePage() {
  const { userId } = await auth()
  if (!userId) redirect('/')

  const client = await clerkClient()
  const user = await client.users.getUser(userId)
  if (user.publicMetadata?.role !== 'admin') redirect('/')

  const { data: titles } = await supabase
    .from('titles')
    .select(`
      id, title, slug, cover_url, genres, created_at,
      formats (id, type, rating_admin, published)
    `)
    .order('created_at', { ascending: false })

  return <ManageClient titles={titles || []} />
}
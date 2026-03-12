import { auth, clerkClient } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

export default async function AdminLayout({ children }) {
  const { userId } = await auth()

  // Belum login → redirect ke home
  if (!userId) redirect('/')

  // Cek role dari Clerk
  const client = await clerkClient()
  const user = await client.users.getUser(userId)
  const role = user.publicMetadata?.role

  // Bukan admin → redirect ke home
  if (role !== 'admin') redirect('/')

  return <>{children}</>
}
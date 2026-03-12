'use client'
import { useUser } from '@clerk/nextjs'

export function useRole() {
  const { user, isSignedIn, isLoaded } = useUser()

  const role = user?.publicMetadata?.role || 'user'
  const isAdmin = role === 'admin'

  return { role, isAdmin, isSignedIn, isLoaded }
}
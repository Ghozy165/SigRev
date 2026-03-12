"use client"
import { supabase } from '@/lib/supabase'
 
export default function AuthButton({ user }) {
  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({ provider: 'google' })
  }
 
  const handleLogout = async () => {
    await supabase.auth.signOut()
  }
 
  if (user) {
    return (
      <button onClick={handleLogout}
        className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm">
        Logout
      </button>
    )
  }
 
  return (
    <button onClick={handleLogin}
      className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm">
      Masuk dengan Google
    </button>
  )
}
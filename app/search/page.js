import { Suspense } from 'react'
import SearchClient from '@/components/SearchClient'

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div style={{ textAlign: 'center', padding: '4rem', color: '#6b7280' }}>
        Memuat...
      </div>
    }>
      <SearchClient />
    </Suspense>
  )
}
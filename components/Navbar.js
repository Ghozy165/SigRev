'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Navbar() {
  const pathname = usePathname()

  const tabs = [
    { label: 'Beranda', href: '/' },
    { label: 'Novel', href: '/novel' },
    { label: 'Komik', href: '/comic' },
    { label: 'Peringkat', href: '/ranking' },
  ]

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 2.5rem', height: '60px',
      background: 'rgba(8,11,18,0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
    }}>

      {/* Logo */}
      <Link href="/" style={{
        fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.4rem',
        background: 'linear-gradient(135deg, #fff 30%, #6366f1)',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        textDecoration: 'none',
      }}>
        inkdrop
      </Link>

      {/* Tab Navigation */}
      <div style={{
        display: 'flex', gap: '0.25rem',
        background: '#0f1420', border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '10px', padding: '4px',
      }}>
        {tabs.map(tab => (
          <Link key={tab.href} href={tab.href} style={{
            padding: '6px 16px', borderRadius: '7px',
            fontSize: '0.82rem', fontWeight: 500,
            color: pathname === tab.href ? '#e8eaf0' : '#6b7280',
            background: pathname === tab.href ? '#161c2e' : 'transparent',
            textDecoration: 'none',
            transition: 'all 0.2s',
            boxShadow: pathname === tab.href ? '0 1px 3px rgba(0,0,0,0.3)' : 'none',
          }}>
            {tab.label}
          </Link>
        ))}
      </div>

      {/* Search + Login */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: '#0f1420', border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '8px', padding: '7px 14px',
        }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            placeholder="Cari judul, penulis..."
            style={{
              background: 'transparent', border: 'none', outline: 'none',
              color: '#e8eaf0', fontFamily: 'Outfit, sans-serif',
              fontSize: '0.82rem', width: '180px',
            }}
          />
        </div>
        <Link href="/admin" style={{
          display: 'flex', alignItems: 'center', gap: '7px',
          background: '#6366f1', color: 'white',
          padding: '8px 16px', borderRadius: '8px',
          fontSize: '0.82rem', fontWeight: 600,
          textDecoration: 'none', fontFamily: 'Outfit, sans-serif',
          whiteSpace: 'nowrap',
        }}>
          + Tambah Review
        </Link>
      </div>
    </nav>
  )
}
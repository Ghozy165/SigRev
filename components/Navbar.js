'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

export default function Navbar() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  const tabs = [
    { label: 'Beranda', href: '/' },
    { label: 'Novel', href: '/novel' },
    { label: 'Komik', href: '/comic' },
    { label: 'Peringkat', href: '/ranking' },
  ]

  return (
    <>
      <nav className="nav-wrapper">
        {/* Logo */}
        <Link href="/" style={{
          fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.4rem',
          background: 'linear-gradient(135deg, #fff 30%, #6366f1)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          textDecoration: 'none',
        }}>
          inkdrop
        </Link>

        {/* Desktop Tabs */}
        <div className="nav-tabs">
          {tabs.map(tab => (
            <Link key={tab.href} href={tab.href} style={{
              padding: '6px 16px', borderRadius: '7px',
              fontSize: '0.82rem', fontWeight: 500,
              color: pathname === tab.href ? '#e8eaf0' : '#6b7280',
              background: pathname === tab.href ? '#161c2e' : 'transparent',
              textDecoration: 'none', transition: 'all 0.2s',
              boxShadow: pathname === tab.href ? '0 1px 3px rgba(0,0,0,0.3)' : 'none',
            }}>
              {tab.label}
            </Link>
          ))}
        </div>

        {/* Desktop Right */}
        <div className="nav-right">
          <div className="nav-search-box">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input type="text" placeholder="Cari judul, penulis..." />
          </div>
          <Link href="/admin" className="nav-admin-btn" style={{
            display: 'flex', alignItems: 'center', gap: '7px',
            background: '#6366f1', color: 'white',
            padding: '8px 16px', borderRadius: '8px',
            fontSize: '0.82rem', fontWeight: 600,
            textDecoration: 'none', whiteSpace: 'nowrap',
          }}>
            + Tambah Review
          </Link>

          {/* Hamburger */}
          <button
            className="nav-hamburger"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span style={{ transform: menuOpen ? 'rotate(45deg) translate(5px, 5px)' : 'none' }} />
            <span style={{ opacity: menuOpen ? 0 : 1 }} />
            <span style={{ transform: menuOpen ? 'rotate(-45deg) translate(5px, -5px)' : 'none' }} />
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div className={`nav-mobile-menu ${menuOpen ? 'open' : ''}`}>
        {tabs.map(tab => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`nav-mobile-link ${pathname === tab.href ? 'active' : ''}`}
            onClick={() => setMenuOpen(false)}
          >
            {tab.label}
          </Link>
        ))}
        <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '0.5rem 0' }} />
        <Link
          href="/admin"
          onClick={() => setMenuOpen(false)}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: '#6366f1', color: 'white',
            padding: '10px', borderRadius: '8px',
            fontSize: '0.85rem', fontWeight: 600, textDecoration: 'none',
          }}
        >
          + Tambah Review
        </Link>
      </div>
    </>
  )
}
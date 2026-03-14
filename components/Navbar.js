'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { useLang } from '@/lib/LanguageContext'
import LangSwitcher from './LangSwitcher'
import { Show, SignInButton, UserButton } from '@clerk/nextjs'
import { useRole } from '@/lib/useRole'

export default function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const { t } = useLang()
  const { isAdmin } = useRole()

  const tabs = [
    { label: t('nav_home'), href: '/' },
    { label: 'Explore', href: '/explore' },
    { label: t('nav_ranking'), href: '/ranking' },
  ]

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
      setMenuOpen(false)
    }
  }

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch(e)
  }

  return (
    <>
      <nav className="nav-wrapper">
        <Link href="/" style={{
          fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.4rem',
          background: 'linear-gradient(135deg, #fff 30%, #6366f1)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          textDecoration: 'none',
        }}>
          siegrev
        </Link>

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

        <div className="nav-right">
          {/* Search bar — desktop */}
          <form onSubmit={handleSearch} className="nav-search-box">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder={t('nav_search')}
            />
          </form>

          <div className="desktop-only">
            <LangSwitcher />
          </div>

          <Show when="signed-out">
            <SignInButton mode="modal">
              <button style={{
                background: '#6366f1', color: 'white',
                padding: '8px 16px', borderRadius: '8px',
                fontSize: '0.82rem', fontWeight: 600,
                border: 'none', cursor: 'pointer',
                fontFamily: 'Outfit, sans-serif',
              }}>
                Masuk
              </button>
            </SignInButton>
          </Show>

          <Show when="signed-in">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
              {/* {isAdmin && (
                <Link href="/admin" style={{
                  background: 'rgba(99,102,241,0.15)',
                  border: '1px solid rgba(99,102,241,0.3)',
                  color: '#a5b4fc', padding: '7px 14px',
                  borderRadius: '8px', fontSize: '0.82rem',
                  fontWeight: 600, textDecoration: 'none',
                }}>
                  + Tambah Review
                </Link>
              )} */}
              {isAdmin && (
  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
    <Link href="/admin/manage" style={{
      background: 'transparent',
      border: '1px solid rgba(99,102,241,0.3)',
      color: '#a5b4fc', padding: '7px 14px',
      borderRadius: '8px', fontSize: '0.82rem',
      fontWeight: 600, textDecoration: 'none',
    }}>
      Kelola
    </Link>
    <Link href="/admin" style={{
      background: 'rgba(99,102,241,0.15)',
      border: '1px solid rgba(99,102,241,0.3)',
      color: '#a5b4fc', padding: '7px 14px',
      borderRadius: '8px', fontSize: '0.82rem',
      fontWeight: 600, textDecoration: 'none',
    }}>
      + Tambah Review
    </Link>
  </div>
)}
              {/* <UserButton /> */}
              <UserButton>
  <UserButton.MenuItems>
    <UserButton.Link
      label="Riwayat Aktivitas"
      labelIcon={
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2">
          <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
        </svg>
      }
      href="/profile"
    />
  </UserButton.MenuItems>
</UserButton>
            </div>
          </Show>

          {/* Icon search mobile */}
          <button
            className="mobile-search-icon"
            onClick={() => router.push('/search')}
            aria-label="Search"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
          </button>

          <button className="nav-hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            <span style={{ transform: menuOpen ? 'rotate(45deg) translate(5px, 5px)' : 'none' }} />
            <span style={{ opacity: menuOpen ? 0 : 1 }} />
            <span style={{ transform: menuOpen ? 'rotate(-45deg) translate(5px, -5px)' : 'none' }} />
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div className={`nav-mobile-menu ${menuOpen ? 'open' : ''}`}>
        {tabs.map(tab => (
          <Link key={tab.href} href={tab.href}
            className={`nav-mobile-link ${pathname === tab.href ? 'active' : ''}`}
            onClick={() => setMenuOpen(false)}>
            {tab.label}
          </Link>
        ))}

        <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '0.5rem 0' }} />

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <LangSwitcher />
        </div>

        <Show when="signed-in">
          {/* {isAdmin && (
            <Link href="/admin" onClick={() => setMenuOpen(false)} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(99,102,241,0.15)',
              border: '1px solid rgba(99,102,241,0.3)',
              color: '#a5b4fc', padding: '10px', borderRadius: '8px',
              fontSize: '0.85rem', fontWeight: 600, textDecoration: 'none',
            }}>
              + Tambah Review
            </Link>
          )} */}
          {isAdmin && (
  <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem' }}>
    <Link href="/admin/manage" style={{
      background: 'transparent',
      border: '1px solid rgba(99,102,241,0.3)',
      color: '#a5b4fc', padding: '7px 14px',
      borderRadius: '8px', fontSize: '0.82rem',
      fontWeight: 600, textDecoration: 'none',
    }}>
      Kelola
    </Link>
    <Link href="/admin" style={{
      background: 'rgba(99,102,241,0.15)',
      border: '1px solid rgba(99,102,241,0.3)',
      color: '#a5b4fc', padding: '7px 14px',
      borderRadius: '8px', fontSize: '0.82rem',
      fontWeight: 600, textDecoration: 'none',
    }}>
      + Tambah Review
    </Link>
  </div>
)}
        </Show>

        <Show when="signed-out">
          <SignInButton mode="modal">
            <button style={{
              width: '100%', background: '#6366f1', color: 'white',
              border: 'none', cursor: 'pointer', padding: '10px',
              borderRadius: '8px', fontFamily: 'Outfit, sans-serif',
              fontSize: '0.85rem', fontWeight: 600,
            }}>
              Masuk
            </button>
          </SignInButton>
        </Show>
      </div>
    </>
  )
}
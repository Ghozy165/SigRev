'use client'
import Link from 'next/link'
import { useLang } from '@/lib/LanguageContext'

export default function HomeHero({ reviewCount }) {
  const { t } = useLang()

  return (
    <section className="hero-section">
      <div>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: 'rgba(99,102,241,0.1)',
          border: '1px solid rgba(99,102,241,0.25)',
          borderRadius: '100px', padding: '5px 14px',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '0.7rem', color: '#818cf8',
          marginBottom: '1.5rem',
        }}>
          <span style={{
            width: '7px', height: '7px', borderRadius: '50%',
            background: '#10b981', display: 'inline-block',
          }} />
          {t('hero_eyebrow')} · {new Date().toLocaleDateString('id-ID', {
            day: 'numeric', month: 'long', year: 'numeric'
          })}
        </div>

        <h1 className="hero-title">
          {t('hero_title_1')}<br />
          <span style={{
            background: 'linear-gradient(135deg, #6366f1, #a78bfa, #60a5fa)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            {t('hero_title_2')}
          </span>
          <br />{t('hero_title_3')}
        </h1>

        <p style={{
          fontSize: '1rem', lineHeight: 1.7, color: '#6b7280',
          maxWidth: '440px', marginBottom: '2rem',
        }}>
          {t('hero_desc')}
        </p>

        <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <Link href="/explore" style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            color: 'white', padding: '12px 24px', borderRadius: '10px',
            fontSize: '0.9rem', fontWeight: 600, textDecoration: 'none',
          }}>
            {t('hero_btn_explore')}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </Link>
          <Link href="/ranking" style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'transparent', color: '#6b7280',
            border: '1px solid rgba(255,255,255,0.12)',
            padding: '12px 24px', borderRadius: '10px',
            fontSize: '0.9rem', fontWeight: 500, textDecoration: 'none',
          }}>
            {t('hero_btn_ranking')}
          </Link>
        </div>

        <div style={{
          display: 'flex', gap: '2rem', marginTop: '2.5rem',
          paddingTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.06)',
          flexWrap: 'wrap',
        }}>
          {[
            { num: `${reviewCount}+`, label: t('hero_stat_reviews') },
            { num: '12', label: t('hero_stat_genres') },
            { num: '200+', label: t('hero_stat_comments') },
          ].map(stat => (
            <div key={stat.label}>
              <div style={{
                fontFamily: 'Syne, sans-serif', fontSize: '1.6rem', fontWeight: 800,
                background: 'linear-gradient(135deg, #fff, #a5b4fc)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>
                {stat.num}
              </div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '2px' }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Card Stack */}
      <div className="hero-visual">
        <div style={{ position: 'relative', width: '220px', height: '320px' }}>
          {[
            { title: 'Bumi Manusia', author: 'Pramoedya A.T.', score: '5.0', color: 'linear-gradient(160deg, #1e1b4b, #4f46e5)', style: { transform: 'rotate(-6deg) translate(-40px, 20px)', zIndex: 1, opacity: 0.6 } },
            { title: 'Vinland Saga', author: 'Makoto Yukimura', score: '4.9', color: 'linear-gradient(160deg, #064e3b, #059669)', style: { transform: 'rotate(3deg) translate(30px, -10px)', zIndex: 2, opacity: 0.75 } },
            { title: 'Laut Bercerita', author: 'Leila S. Chudori', score: '5.0', color: 'linear-gradient(160deg, #1e1b4b, #7c3aed)', style: { transform: 'rotate(0deg) translate(-5px, 0)', zIndex: 3 } },
          ].map((card, i) => (
            <div key={i} style={{
              position: 'absolute', width: '200px', height: '290px',
              borderRadius: '16px', overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.12)',
              background: card.color, ...card.style,
            }}>
              <div style={{
                position: 'absolute', top: '12px', right: '12px',
                background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '8px', padding: '4px 10px',
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '0.72rem', color: '#f59e0b',
              }}>
                ★ {card.score}
              </div>
              <div style={{ position: 'absolute', bottom: '1.2rem', left: '1.2rem', right: '1.2rem' }}>
                <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '0.95rem', color: 'white', marginBottom: '4px' }}>
                  {card.title}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.55)' }}>
                  {card.author}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
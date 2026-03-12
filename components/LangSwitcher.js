'use client'
import { useLang } from '@/lib/LanguageContext'

export default function LangSwitcher() {
  const { lang, switchLang } = useLang()

  return (
    <div style={{
      display: 'flex', alignItems: 'center',
      background: '#0f1420',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: '8px', overflow: 'hidden',
    }}>
      {['id', 'en'].map(l => (
        <button
          key={l}
          onClick={() => switchLang(l)}
          style={{
            padding: '6px 12px',
            background: lang === l ? '#6366f1' : 'transparent',
            color: lang === l ? 'white' : '#6b7280',
            border: 'none', cursor: 'pointer',
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: '0.72rem', fontWeight: 600,
            letterSpacing: '0.5px',
            transition: 'all 0.15s',
            textTransform: 'uppercase',
          }}
        >
          {l === 'id' ? '🇮🇩 ID' : '🇺🇸 EN'}
        </button>
      ))}
    </div>
  )
}
import { supabase } from '@/lib/supabase'
import ReviewCard from '@/components/ReviewCard'
import Link from 'next/link'

export default async function HomePage() {
  const { data: reviews } = await supabase
    .from('reviews')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: false })
    .limit(6)

  const { data: topReviews } = await supabase
    .from('reviews')
    .select('*')
    .eq('published', true)
    .order('rating', { ascending: false })
    .limit(5)

  return (
    <main>

      {/* HERO */}
      <section className="hero-section">

        {/* LEFT */}
        <div>
          {/* Eyebrow */}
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
            Review terbaru ·{' '}
            {new Date().toLocaleDateString('id-ID', {
              day: 'numeric', month: 'long', year: 'numeric'
            })}
          </div>

          {/* Title */}
          <h1 className="hero-title">
            Temukan<br />
            <span style={{
              background: 'linear-gradient(135deg, #6366f1, #a78bfa, #60a5fa)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>
              cerita terbaik
            </span>
            <br />untukmu
          </h1>

          {/* Desc */}
          <p style={{
            fontSize: '1rem', lineHeight: 1.7,
            color: '#6b7280', maxWidth: '440px', marginBottom: '2rem',
          }}>
            Review jujur novel dan komik dari sudut pandang pembaca sejati —
            bukan sinopsis, tapi pengalaman membaca yang sesungguhnya.
          </p>

          {/* Actions */}
          <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link href="/novel" style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              color: 'white', padding: '12px 24px', borderRadius: '10px',
              fontSize: '0.9rem', fontWeight: 600, textDecoration: 'none',
            }}>
              Jelajahi Review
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
              Lihat Peringkat
            </Link>
          </div>

          {/* Stats */}
          <div style={{
            display: 'flex', gap: '2rem', marginTop: '2.5rem',
            paddingTop: '2rem',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            flexWrap: 'wrap',
          }}>
            {[
              { num: `${reviews?.length || 0}+`, label: 'Review ditulis' },
              { num: '12', label: 'Genre tersedia' },
              { num: '200+', label: 'Komentar aktif' },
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

        {/* RIGHT — Card Stack */}
        <div className="hero-visual">
          <div style={{ position: 'relative', width: '220px', height: '320px' }}>
            {[
              {
                title: 'Bumi Manusia', author: 'Pramoedya A.T.', score: '5.0',
                color: 'linear-gradient(160deg, #1e1b4b, #4f46e5)',
                style: { transform: 'rotate(-6deg) translate(-40px, 20px)', zIndex: 1, opacity: 0.6 }
              },
              {
                title: 'Vinland Saga', author: 'Makoto Yukimura', score: '4.9',
                color: 'linear-gradient(160deg, #064e3b, #059669)',
                style: { transform: 'rotate(3deg) translate(30px, -10px)', zIndex: 2, opacity: 0.75 }
              },
              {
                title: 'Laut Bercerita', author: 'Leila S. Chudori', score: '5.0',
                color: 'linear-gradient(160deg, #1e1b4b, #7c3aed)',
                style: { transform: 'rotate(0deg) translate(-5px, 0)', zIndex: 3 }
              },
            ].map((card, i) => (
              <div key={i} style={{
                position: 'absolute', width: '200px', height: '290px',
                borderRadius: '16px', overflow: 'hidden',
                border: '1px solid rgba(255,255,255,0.12)',
                background: card.color,
                ...card.style,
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
                <div style={{
                  position: 'absolute', bottom: '1.2rem',
                  left: '1.2rem', right: '1.2rem',
                }}>
                  <div style={{
                    fontFamily: 'Syne, sans-serif', fontWeight: 700,
                    fontSize: '0.95rem', color: 'white', marginBottom: '4px',
                  }}>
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

      {/* DIVIDER */}
      <div style={{
        height: '1px',
        background: 'rgba(255,255,255,0.06)',
        margin: '0 2.5rem',
      }} />

      {/* MAIN LAYOUT */}
      <div className="main-layout">

        {/* FEED */}
        <div>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', marginBottom: '1.2rem',
          }}>
            <span style={{
              fontFamily: 'Syne, sans-serif',
              fontWeight: 700, fontSize: '1rem',
            }}>
              Review Terbaru
            </span>
            <Link href="/novel" style={{
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.7rem', color: '#6366f1', textDecoration: 'none',
            }}>
              lihat semua →
            </Link>
          </div>

          <div className="cards-grid">
            {reviews?.length === 0 && (
              <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                Belum ada review.{' '}
                <Link href="/admin" style={{ color: '#6366f1' }}>
                  Tambah review pertama!
                </Link>
              </p>
            )}
            {reviews?.map((review, i) => (
              <ReviewCard key={review.id} review={review} index={i} />
            ))}
          </div>
        </div>

        {/* SIDEBAR */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>

          {/* Top Ranking */}
          <div style={{
            background: '#0f1420',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '14px', overflow: 'hidden',
          }}>
            <div style={{
              padding: '1rem 1.2rem 0.8rem',
              borderBottom: '1px solid rgba(255,255,255,0.06)',
              fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '0.88rem',
            }}>
              🏆 Peringkat Teratas
            </div>
            <div>
              {topReviews?.map((review, i) => {
                const rankColors = ['#f59e0b', '#9ca3af', '#b45309', '#374151', '#374151']
                return (
                  <Link key={review.id} href={`/review/${review.slug}`}
                    style={{ textDecoration: 'none' }}>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: '0.8rem',
                      padding: '0.7rem 1.2rem', cursor: 'pointer',
                      borderBottom: i < topReviews.length - 1
                        ? '1px solid rgba(255,255,255,0.04)' : 'none',
                      transition: 'background 0.15s',
                    }}>
                      <div style={{
                        fontFamily: 'Syne, sans-serif', fontWeight: 800,
                        fontSize: '1.2rem', minWidth: '24px',
                        color: rankColors[i], textAlign: 'center',
                      }}>
                        {i + 1}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{
                          fontSize: '0.82rem', fontWeight: 600,
                          color: '#e8eaf0', marginBottom: '2px',
                        }}>
                          {review.title}
                        </div>
                        <div style={{
                          fontFamily: 'JetBrains Mono, monospace',
                          fontSize: '0.65rem', color: '#6b7280',
                        }}>
                          {review.type === 'novel' ? 'Novel' : 'Komik'}
                        </div>
                      </div>
                      <div style={{
                        fontFamily: 'JetBrains Mono, monospace',
                        fontSize: '0.72rem', color: '#f59e0b',
                      }}>
                        ★ {review.rating}
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Newsletter */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))',
            border: '1px solid rgba(99,102,241,0.25)',
            borderRadius: '14px', padding: '1.4rem', textAlign: 'center',
          }}>
            <div style={{ fontSize: '1.8rem', marginBottom: '0.6rem' }}>📚</div>
            <div style={{
              fontFamily: 'Syne, sans-serif', fontWeight: 700,
              fontSize: '0.92rem', marginBottom: '0.4rem',
            }}>
              Review Mingguan
            </div>
            <div style={{
              fontSize: '0.75rem', color: '#6b7280',
              lineHeight: 1.5, marginBottom: '1rem',
            }}>
              Dapat notifikasi review terbaru langsung di emailmu. Gratis selamanya.
            </div>
            <input
              type="email"
              placeholder="emailkamu@gmail.com"
              style={{
                width: '100%',
                background: 'rgba(0,0,0,0.3)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: '8px', padding: '8px 12px',
                color: '#e8eaf0', fontFamily: 'Outfit, sans-serif',
                fontSize: '0.8rem', outline: 'none', marginBottom: '0.6rem',
                display: 'block',
              }}
            />
            <button style={{
              width: '100%', background: '#6366f1', color: 'white',
              border: 'none', cursor: 'pointer', padding: '9px',
              borderRadius: '8px', fontFamily: 'Outfit, sans-serif',
              fontSize: '0.82rem', fontWeight: 600,
            }}>
              Langganan Gratis
            </button>
          </div>

        </aside>
      </div>
    </main>
  )
}
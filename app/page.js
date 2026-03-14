import { supabase } from "@/lib/supabase";
import HomeHero from "@/components/HomeHero";
import Link from "next/link";
import ExploreClient from "@/components/ExploreClient";

export default async function HomePage() {
  const { data: titles } = await supabase
    .from("titles")
    .select(
      `
      *,
      formats (
        id, type, rating_admin, rating_user_avg,
        rating_user_count, comment_count, published
      )
    `
    )
    .order("created_at", { ascending: false })
    .limit(6);

  const { data: topTitles } = await supabase
    .from("titles")
    .select(
      `
      *,
      formats (
        id, type, rating_admin, published
      )
    `
    )
    .order("created_at", { ascending: false })
    .limit(5);

  return (
    <main>
      {/* Hero */}
      <HomeHero reviewCount={titles?.length || 0} />

      {/* Divider */}
      <div
        style={{
          height: "1px",
          background: "rgba(255,255,255,0.06)",
          margin: "0 2.5rem",
        }}
      />

      {/* Main Layout */}
      <div className="main-layout">
        {/* Feed */}
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1.2rem",
            }}
          >
            <span
              style={{
                fontFamily: "Syne, sans-serif",
                fontWeight: 700,
                fontSize: "1rem",
              }}
            >
              Terbaru
            </span>
            <Link
              href="/explore"
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: "0.7rem",
                color: "#6366f1",
                textDecoration: "none",
              }}
            >
              lihat semua →
            </Link>
          </div>

          {/* Reuse TitleCard grid dari ExploreClient */}
          {titles?.length === 0 ? (
            <p style={{ color: "#6b7280", fontSize: "0.9rem" }}>
              Belum ada judul.{" "}
              <Link href="/admin" style={{ color: "#6366f1" }}>
                Tambah sekarang!
              </Link>
            </p>
          ) : (
            <HomeTitleGrid titles={titles || []} />
          )}
        </div>

        {/* Sidebar */}
        <aside
          style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}
        >
          {/* Top Ranking */}
          <div
            style={{
              background: "#0f1420",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "14px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "1rem 1.2rem 0.8rem",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
                fontFamily: "Syne, sans-serif",
                fontWeight: 700,
                fontSize: "0.88rem",
              }}
            >
              🏆 Peringkat Teratas
            </div>
            <div>
              {topTitles?.map((title, i) => {
                const rankColors = [
                  "#f59e0b",
                  "#9ca3af",
                  "#b45309",
                  "#374151",
                  "#374151",
                ];
                const bestFormat = title.formats
                  ?.filter((f) => f.published)
                  .reduce(
                    (best, f) =>
                      (f.rating_admin || 0) > (best?.rating_admin || 0)
                        ? f
                        : best,
                    null
                  );
                return (
                  <Link
                    key={title.id}
                    href={`/title/${title.slug}`}
                    style={{ textDecoration: "none" }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.8rem",
                        padding: "0.7rem 1.2rem",
                        borderBottom:
                          i < topTitles.length - 1
                            ? "1px solid rgba(255,255,255,0.04)"
                            : "none",
                        transition: "background 0.15s",
                      }}
                    >
                      <div
                        style={{
                          fontFamily: "Syne, sans-serif",
                          fontWeight: 800,
                          fontSize: "1.2rem",
                          minWidth: "24px",
                          color: rankColors[i],
                          textAlign: "center",
                        }}
                      >
                        {i + 1}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontSize: "0.82rem",
                            fontWeight: 600,
                            color: "#e8eaf0",
                            marginBottom: "2px",
                          }}
                        >
                          {title.title}
                        </div>
                        <div
                          style={{
                            fontFamily: "JetBrains Mono, monospace",
                            fontSize: "0.65rem",
                            color: "#6b7280",
                          }}
                        >
                          {title.formats
                            ?.filter((f) => f.published)
                            .map((f) => f.type)
                            .join(" · ")}
                        </div>
                      </div>
                      <div
                        style={{
                          fontFamily: "JetBrains Mono, monospace",
                          fontSize: "0.72rem",
                          color: "#f59e0b",
                        }}
                      >
                        {bestFormat ? `★ ${bestFormat.rating_admin}` : "-"}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Newsletter */}
          <div
            style={{
              background:
                "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))",
              border: "1px solid rgba(99,102,241,0.25)",
              borderRadius: "14px",
              padding: "1.4rem",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "1.8rem", marginBottom: "0.6rem" }}>📚</div>
            <div
              style={{
                fontFamily: "Syne, sans-serif",
                fontWeight: 700,
                fontSize: "0.92rem",
                marginBottom: "0.4rem",
              }}
            >
              Review Mingguan
            </div>
            <div
              style={{
                fontSize: "0.75rem",
                color: "#6b7280",
                lineHeight: 1.5,
                marginBottom: "1rem",
              }}
            >
              Dapat notifikasi review terbaru langsung di emailmu. Gratis
              selamanya.
            </div>
            <input
              type="email"
              placeholder="emailkamu@gmail.com"
              style={{
                width: "100%",
                background: "rgba(0,0,0,0.3)",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: "8px",
                padding: "8px 12px",
                color: "#e8eaf0",
                fontFamily: "Outfit, sans-serif",
                fontSize: "0.8rem",
                outline: "none",
                marginBottom: "0.6rem",
                display: "block",
              }}
            />
            <button
              style={{
                width: "100%",
                background: "#6366f1",
                color: "white",
                border: "none",
                cursor: "pointer",
                padding: "9px",
                borderRadius: "8px",
                fontFamily: "Outfit, sans-serif",
                fontSize: "0.82rem",
                fontWeight: 600,
              }}
            >
              Langganan Gratis
            </button>
          </div>
        </aside>
      </div>
    </main>
  );
}

// Komponen grid khusus homepage (server component)
function HomeTitleGrid({ titles }) {
  const coverColors = [
    "linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)",
    "linear-gradient(135deg, #0f1f0f 0%, #14532d 100%)",
    "linear-gradient(135deg, #1f0f0f 0%, #7f1d1d 100%)",
    "linear-gradient(135deg, #0f0f1f 0%, #2e1065 100%)",
    "linear-gradient(135deg, #1a0f2e 0%, #4c1d95 100%)",
    "linear-gradient(135deg, #0f1f1f 0%, #134e4a 100%)",
  ];

  const FORMAT_COLORS = {
    novel: {
      bg: "rgba(99,102,241,0.2)",
      color: "#a5b4fc",
      border: "rgba(99,102,241,0.3)",
    },
    manhwa: {
      bg: "rgba(16,185,129,0.2)",
      color: "#6ee7b7",
      border: "rgba(16,185,129,0.3)",
    },
    manhua: {
      bg: "rgba(245,158,11,0.2)",
      color: "#fcd34d",
      border: "rgba(245,158,11,0.3)",
    },
    manga: {
      bg: "rgba(239,68,68,0.2)",
      color: "#fca5a5",
      border: "rgba(239,68,68,0.3)",
    },
    anime: {
      bg: "rgba(139,92,246,0.2)",
      color: "#c4b5fd",
      border: "rgba(139,92,246,0.3)",
    },
  };

  const FORMAT_LABELS = {
    novel: "Novel",
    manhwa: "Manhwa",
    manhua: "Manhua",
    manga: "Manga",
    anime: "Anime",
  };

  return (
    <div className="cards-grid">
      {titles.map((title, i) => {
        const color = coverColors[i % coverColors.length];
        const publishedFormats =
          title.formats?.filter((f) => f.published) || [];
        const bestFormat = publishedFormats.reduce(
          (best, f) =>
            (f.rating_admin || 0) > (best?.rating_admin || 0) ? f : best,
          null
        );
        const totalComments = publishedFormats.reduce(
          (sum, f) => sum + (f.comment_count || 0),
          0
        );

        return (
          <Link
            key={title.id}
            href={`/title/${title.slug}`}
            style={{ textDecoration: "none" }}
          >
            <div
              style={{
                background: "#0f1420",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "14px",
                overflow: "hidden",
              }}
            >
              {/* Cover */}
              {/* Cover */}
              <div
                style={{
                  height: "250px",
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                {title.cover_url ? (
                  <>
                    <img
                      src={title.cover_url}
                      alt={title.title}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.2) 50%, transparent 100%)",
                      }}
                    />
                  </>
                ) : (
                  <>
                    <div
                      style={{
                        width: "100%",
                        height: "100%",
                        background: color,
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background:
                          "linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 60%)",
                      }}
                    />
                  </>
                )}

                {/* Format badges */}
                <div
                  style={{
                    position: "absolute",
                    bottom: "0.8rem",
                    left: "0.8rem",
                    zIndex: 1,
                    display: "flex",
                    gap: "4px",
                    flexWrap: "wrap",
                  }}
                >
                  {publishedFormats.map((f) => {
                    const c = FORMAT_COLORS[f.type];
                    return (
                      <span
                        key={f.type}
                        style={{
                          padding: "2px 7px",
                          borderRadius: "5px",
                          fontFamily: "JetBrains Mono, monospace",
                          fontSize: "0.58rem",
                          fontWeight: 500,
                          background: c.bg,
                          color: c.color,
                          border: `1px solid ${c.border}`,
                        }}
                      >
                        {FORMAT_LABELS[f.type]}
                      </span>
                    );
                  })}
                </div>

                {bestFormat && (
                  <div
                    style={{
                      position: "absolute",
                      top: "10px",
                      right: "10px",
                      zIndex: 1,
                      background: "rgba(0,0,0,0.65)",
                      backdropFilter: "blur(8px)",
                      border: "1px solid rgba(255,255,255,0.15)",
                      borderRadius: "7px",
                      padding: "3px 9px",
                      fontFamily: "JetBrains Mono, monospace",
                      fontSize: "0.7rem",
                      color: "#f59e0b",
                    }}
                  >
                    ★ {bestFormat.rating_admin}
                  </div>
                )}
              </div>

              {/* Body */}
              <div style={{ padding: "1rem" }}>
                {title.genres?.length > 0 && (
                  <div style={{ marginBottom: "0.4rem" }}>
                    <span
                      style={{
                        fontFamily: "JetBrains Mono, monospace",
                        fontSize: "0.6rem",
                        color: "#4b5563",
                        textTransform: "uppercase",
                      }}
                    >
                      {title.genres.slice(0, 2).join(" · ")}
                    </span>
                  </div>
                )}
                <div
                  style={{
                    fontFamily: "Syne, sans-serif",
                    fontWeight: 700,
                    fontSize: "1rem",
                    lineHeight: 1.3,
                    marginBottom: "0.8rem",
                    color: "#e8eaf0",
                  }}
                >
                  {title.title}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "3px",
                    }}
                  >
                    {publishedFormats.slice(0, 2).map((f) => (
                      <div
                        key={f.type}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "JetBrains Mono, monospace",
                            fontSize: "0.6rem",
                            color: FORMAT_COLORS[f.type].color,
                          }}
                        >
                          {FORMAT_LABELS[f.type]}
                        </span>
                        <span style={{ color: "#f59e0b", fontSize: "0.65rem" }}>
                          {"★".repeat(Math.round(f.rating_admin || 0))}
                          {"☆".repeat(5 - Math.round(f.rating_admin || 0))}
                        </span>
                        <span
                          style={{
                            fontFamily: "JetBrains Mono, monospace",
                            fontSize: "0.65rem",
                            color: "#6b7280",
                          }}
                        >
                          {f.rating_admin || "-"}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.06)",
                      borderRadius: "6px",
                      padding: "4px 8px",
                    }}
                  >
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#6b7280"
                      strokeWidth="2"
                    >
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                    <span
                      style={{
                        fontFamily: "JetBrains Mono, monospace",
                        fontSize: "0.7rem",
                        color: "#6b7280",
                      }}
                    >
                      {totalComments}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

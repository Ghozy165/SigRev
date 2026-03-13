"use client";
import { useState } from "react";
import Comments from "@/components/Comments";
import UserRating from "@/components/UserRating";

const FORMAT_LABELS = {
  novel: "Novel",
  manhwa: "Manhwa",
  manhua: "Manhua",
  manga: "Manga",
  anime: "Anime",
};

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

export default function TitleDetail({ title, formats }) {
  const [activeTab, setActiveTab] = useState(formats[0]?.type || "");

  const activeFormat = formats.find((f) => f.type === activeTab);

  const adminStars = activeFormat
    ? "★".repeat(Math.round(activeFormat.rating_admin || 0)) +
      "☆".repeat(5 - Math.round(activeFormat.rating_admin || 0))
    : "";

  const userStars = activeFormat?.rating_user_avg
    ? "★".repeat(Math.round(activeFormat.rating_user_avg)) +
      "☆".repeat(5 - Math.round(activeFormat.rating_user_avg))
    : "";

  return (
    <main className="review-page">
      {/* Back */}
      <a
        href="/explore"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "6px",
          color: "#6b7280",
          fontSize: "0.82rem",
          textDecoration: "none",
          marginBottom: "2rem",
          fontFamily: "JetBrains Mono, monospace",
        }}
      >
        ← Kembali ke Explore
      </a>

      {/* Title Header */}
      <div style={{ marginBottom: "2rem" }}>
        <h1
          style={{
            fontFamily: "Syne, sans-serif",
            fontWeight: 800,
            fontSize: "2.8rem",
            lineHeight: 1.05,
            letterSpacing: "-1px",
            marginBottom: "1rem",
          }}
        >
          {title.title}
        </h1>

        {/* Genre tags */}
        {title.genres?.length > 0 && (
          <div
            style={{
              display: "flex",
              gap: "6px",
              flexWrap: "wrap",
              marginBottom: "1rem",
            }}
          >
            {title.genres.map((g) => (
              <span
                key={g}
                style={{
                  padding: "4px 12px",
                  borderRadius: "100px",
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  fontSize: "0.75rem",
                  color: "#9ca3af",
                  fontFamily: "JetBrains Mono, monospace",
                }}
              >
                {g}
              </span>
            ))}
          </div>
        )}

        {/* Synopsis */}
        {title.synopsis && (
          <div
            style={{
              background: "#0f1420",
              border: "1px solid rgba(255,255,255,0.06)",
              borderLeft: "3px solid #6366f1",
              borderRadius: "0 12px 12px 0",
              padding: "1.2rem 1.5rem",
            }}
          >
            <div
              style={{
                fontFamily: "JetBrains Mono, monospace",
                fontSize: "0.65rem",
                color: "#6366f1",
                letterSpacing: "1px",
                textTransform: "uppercase",
                marginBottom: "0.6rem",
              }}
            >
              Sinopsis
            </div>
            <p
              style={{ color: "#9ca3af", lineHeight: 1.7, fontSize: "0.95rem" }}
            >
              {title.synopsis}
            </p>
          </div>
        )}
      </div>

      {/* Format Tabs */}
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          flexWrap: "wrap",
          marginBottom: "1.5rem",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          paddingBottom: "1rem",
        }}
      >
        {formats.map((f) => {
          const c = FORMAT_COLORS[f.type];
          const isActive = activeTab === f.type;
          return (
            <button
              key={f.type}
              onClick={() => setActiveTab(f.type)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 18px",
                borderRadius: "10px",
                cursor: "pointer",
                border: isActive
                  ? `1px solid ${c.border}`
                  : "1px solid rgba(255,255,255,0.08)",
                background: isActive ? c.bg : "transparent",
                color: isActive ? c.color : "#6b7280",
                fontFamily: "Outfit, sans-serif",
                fontSize: "0.85rem",
                fontWeight: 600,
                transition: "all 0.15s",
              }}
            >
              {FORMAT_LABELS[f.type]}
              {f.rating_admin && (
                <span
                  style={{
                    fontFamily: "JetBrains Mono, monospace",
                    fontSize: "0.7rem",
                    color: isActive ? c.color : "#4b5563",
                  }}
                >
                  ★ {f.rating_admin}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Format Content */}
      {activeFormat && (
        <div>
          {/* Rating Row */}
          <div
            style={{
              display: "flex",
              gap: "2rem",
              flexWrap: "wrap",
              padding: "1.2rem 1.5rem",
              background: "#0f1420",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "12px",
              marginBottom: "2rem",
            }}
          >
            {/* Admin Rating */}
            <div>
              <div
                style={{
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: "0.65rem",
                  color: "#6b7280",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  marginBottom: "6px",
                }}
              >
                Rating Admin
              </div>
              <div
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <span style={{ color: "#f59e0b", fontSize: "1.1rem" }}>
                  {adminStars}
                </span>
                <span
                  style={{
                    fontFamily: "Syne, sans-serif",
                    fontWeight: 800,
                    fontSize: "1.4rem",
                    color: "#f59e0b",
                  }}
                >
                  {activeFormat.rating_admin}
                </span>
                <span style={{ fontSize: "0.75rem", color: "#4b5563" }}>
                  /5
                </span>
              </div>
            </div>

            {/* Divider */}
            <div
              style={{ width: "1px", background: "rgba(255,255,255,0.06)" }}
            />

            {/* User Rating */}
            <div>
              <div
                style={{
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: "0.65rem",
                  color: "#6b7280",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  marginBottom: "6px",
                }}
              >
                Rating User
              </div>
              {activeFormat.rating_user_count > 0 ? (
                <div
                  style={{ display: "flex", alignItems: "center", gap: "8px" }}
                >
                  <span style={{ color: "#a5b4fc", fontSize: "1.1rem" }}>
                    {userStars}
                  </span>
                  <span
                    style={{
                      fontFamily: "Syne, sans-serif",
                      fontWeight: 800,
                      fontSize: "1.4rem",
                      color: "#a5b4fc",
                    }}
                  >
                    {Number(activeFormat.rating_user_avg).toFixed(1)}
                  </span>
                  <span style={{ fontSize: "0.75rem", color: "#4b5563" }}>
                    ({activeFormat.rating_user_count} rating)
                  </span>
                </div>
              ) : (
                <div style={{ fontSize: "0.82rem", color: "#374151" }}>
                  Belum ada rating
                </div>
              )}
            </div>

            {/* Comment Count */}
            <div
              style={{
                marginLeft: "auto",
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <svg
                width="14"
                height="14"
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
                  fontSize: "0.82rem",
                  color: "#6b7280",
                }}
              >
                {activeFormat.comment_count} komentar
              </span>
            </div>
          </div>

          {/* Review Body */}
          {activeFormat.review_body && (
            <div
              style={{
                color: "#d1d5db",
                lineHeight: 1.85,
                fontSize: "1.05rem",
                marginBottom: "2rem",
              }}
            >
              {activeFormat.review_body}
            </div>
          )}

          {/* Rating User */}
          {/* <UserRating formatId={activeFormat.id} /> */}
          <UserRating key={activeFormat.id} formatId={activeFormat.id} />

          {/* Comments */}
          <Comments formatId={activeFormat.id} />
          
        </div>
      )}

      {formats.length === 0 && (
        <div style={{ textAlign: "center", padding: "3rem", color: "#6b7280" }}>
          Belum ada review untuk judul ini.
        </div>
      )}
    </main>
  );
}

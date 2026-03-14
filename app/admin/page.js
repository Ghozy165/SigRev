"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

const FORMAT_OPTIONS = ["novel", "manhwa", "manhua", "manga", "anime"];
const FORMAT_LABELS = {
  novel: "Novel",
  manhwa: "Manhwa",
  manhua: "Manhua",
  manga: "Manga",
  anime: "Anime",
};

const inputStyle = {
  width: "100%",
  background: "#0f1420",
  border: "1px solid rgba(255,255,255,0.08)",
  borderRadius: "10px",
  padding: "10px 14px",
  color: "#e8eaf0",
  fontFamily: "Outfit, sans-serif",
  fontSize: "0.9rem",
  outline: "none",
};

const labelStyle = {
  display: "block",
  fontSize: "0.82rem",
  color: "#9ca3af",
  marginBottom: "6px",
  fontFamily: "JetBrains Mono, monospace",
};

// Query GraphQL AniList
const SEARCH_QUERY = `
query SearchMedia($search: String) {
  Page(page: 1, perPage: 8) {
    media(search: $search, type: ANIME) {
      id title { romaji english native }
      coverImage { large extraLarge }
      bannerImage
      genres
      description(asHtml: false)
      format
      status
      averageScore
    }
  }
}
`;

const SEARCH_MANGA_QUERY = `
query SearchManga($search: String) {
  Page(page: 1, perPage: 8) {
    media(search: $search, type: MANGA) {
      id title { romaji english native }
      coverImage { large extraLarge }
      genres
      description(asHtml: false)
      format
      status
      averageScore
    }
  }
}
`;

// Query detail per format
const ANIME_DETAIL_QUERY = `
query GetAnime($id: Int) {
  Media(id: $id, type: ANIME) {
    id title { romaji english native }
    coverImage { large extraLarge }
    genres description(asHtml: false)
    format status episodes
    averageScore
    startDate { year }
    studios(isMain: true) { nodes { name } }
  }
}
`;

const MANGA_DETAIL_QUERY = `
query GetManga($id: Int) {
  Media(id: $id, type: MANGA) {
    id title { romaji english native }
    coverImage { large extraLarge }
    genres description(asHtml: false)
    format status chapters volumes
    averageScore
    startDate { year }
    staff(perPage: 2) { nodes { name { full } } }
  }
}
`;

const fetchAnilistDetail = async (id, type) => {
  const query = type === "ANIME" ? ANIME_DETAIL_QUERY : MANGA_DETAIL_QUERY;
  const res = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { id } }),
  });
  const data = await res.json();
  return data?.data?.Media;
};

// Map format AniList ke format kita
const ANILIST_FORMAT_MAP = {
  TV: "anime",
  TV_SHORT: "anime",
  MOVIE: "anime",
  SPECIAL: "anime",
  OVA: "anime",
  ONA: "anime",
  MANGA: "manga",
  ONE_SHOT: "manga",
  NOVEL: "novel",
};

export default function AdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // AniList search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchType, setSearchType] = useState("ANIME");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);

  // Form state
  const [titleData, setTitleData] = useState({
    title: '', slug: '', synopsis: '',
    genres: [], cover_url: '',
    native_title: '', year: null,
  })
  const [genreInput, setGenreInput] = useState("");
  const [formats, setFormats] = useState([]);

  // Search AniList
  const handleAnilistSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchResults([]);

    try {
      const query = searchType === "ANIME" ? SEARCH_QUERY : SEARCH_MANGA_QUERY;
      const res = await fetch("https://graphql.anilist.co", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables: { search: searchQuery } }),
      });
      const data = await res.json();
      console.log('raw AniList response:', JSON.stringify(data, null, 2))
      const media = data?.data?.Page?.media || [];
      setSearchResults(media);
    } catch (err) {
      console.error("AniList error:", err);
    }
    setSearching(false);
  };

  // Pilih media dari hasil search
  // const handleSelectMedia = (media) => {
  //   setSelectedMedia(media);

  //   const title =
  //     media.title.english || media.title.romaji || media.title.native;
  //   const slug = title
  //     .toLowerCase()
  //     .replace(/[^a-z0-9\s-]/g, "")
  //     .replace(/\s+/g, "-")
  //     .trim();

  //   // Bersihkan HTML dari description
  //   const synopsis =
  //     media.description
  //       ?.replace(/<[^>]*>/g, "")
  //       ?.replace(/&amp;/g, "&")
  //       ?.replace(/&lt;/g, "<")
  //       ?.replace(/&gt;/g, ">")
  //       ?.replace(/&#039;/g, "'")
  //       ?.replace(/&quot;/g, '"')
  //       ?.slice(0, 500) || "";

  //   setTitleData({
  //     title,
  //     slug,
  //     synopsis,
  //     genres: media.genres?.slice(0, 5) || [],
  //     cover_url: media.coverImage?.extraLarge || media.coverImage?.large || "",
  //   });

  //   // Auto-set format berdasarkan tipe media
  //   const detectedFormat =
  //     ANILIST_FORMAT_MAP[media.format] ||
  //     (searchType === "ANIME" ? "anime" : "manga");

  //   setFormats([
  //     {
  //       type: detectedFormat,
  //       review_body: "",
  //       rating_admin: "",
  //       enabled: true,
  //     },
  //   ]);

  //   setSearchResults([]);
  //   setSearchQuery("");
  // };

  const handleSelectMedia = async (media) => {
    setSelectedMedia(media);
    setSearchResults([]);
    setSearchQuery("");

    // Fetch detail
    const detail = await fetchAnilistDetail(media.id, searchType);
    if (!detail) return;

    const title =
      detail.title.english || detail.title.romaji || detail.title.native;
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .trim();

    const synopsis =
      detail.description
        ?.replace(/<[^>]*>/g, "")
        ?.replace(/&amp;/g, "&")
        ?.replace(/&#039;/g, "'")
        ?.replace(/&quot;/g, '"')
        ?.slice(0, 600) || "";

    setTitleData({
      title,
      slug,
      synopsis,
      genres: detail.genres?.slice(0, 5) || [],
      cover_url:
        detail.coverImage?.extraLarge || detail.coverImage?.large || "",
      native_title: detail.title.native || "",
      year: detail.startDate?.year || null,
    });

    const detectedFormat =
      ANILIST_FORMAT_MAP[detail.format] ||
      (searchType === "ANIME" ? "anime" : "manga");

    // Simpan detail AniList per format
    const formatDetail = {
      anilist_id: detail.id,
      anilist_score: detail.averageScore
        ? (detail.averageScore / 20).toFixed(1)
        : null,
      status: detail.status,
      episodes: detail.episodes || null,
      chapters: detail.chapters || null,
      author:
        searchType === "MANGA"
          ? detail.staff?.nodes?.[0]?.name?.full || ""
          : null,
      studio:
        searchType === "ANIME" ? detail.studios?.nodes?.[0]?.name || "" : null,
      year: detail.startDate?.year || null,
    };

    console.log('formatDetail yang akan disimpan:', {
      anilist_id: detail.id,
      anilist_score: detail.averageScore ? (detail.averageScore / 20).toFixed(1) : null,
      status: detail.status,
      episodes: detail.episodes || null,
      chapters: detail.chapters || null,
      author: searchType === 'MANGA' ? detail.staff?.nodes?.[0]?.name?.full || '' : null,
      studio: searchType === 'ANIME' ? detail.studios?.nodes?.[0]?.name || '' : null,
      year: detail.startDate?.year || null,
    })

    setFormats([
      {
        type: detectedFormat,
        review_body: "",
        rating_admin: "",
        enabled: true,
        ...formatDetail,
      },
    ]);
  };

  const handleTitleChange = (e) => {
    const { name, value } = e.target;
    setTitleData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === "title") {
        updated.slug = value
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, "")
          .replace(/\s+/g, "-")
          .trim();
      }
      return updated;
    });
  };

  const addGenre = () => {
    if (genreInput.trim() && !titleData.genres.includes(genreInput.trim())) {
      setTitleData((prev) => ({
        ...prev,
        genres: [...prev.genres, genreInput.trim()],
      }));
      setGenreInput("");
    }
  };

  const removeGenre = (g) => {
    setTitleData((prev) => ({
      ...prev,
      genres: prev.genres.filter((x) => x !== g),
    }));
  };

  const toggleFormat = (type) => {
    setFormats((prev) => {
      const exists = prev.find((f) => f.type === type);
      if (exists) {
        return prev.map((f) =>
          f.type === type ? { ...f, enabled: !f.enabled } : f
        );
      }
      return [
        ...prev,
        { type, review_body: "", rating_admin: "", enabled: true },
      ];
    });
  };

  const updateFormat = (type, field, value) => {
    setFormats((prev) =>
      prev.map((f) => (f.type === type ? { ...f, [field]: value } : f))
    );
  };

  const isFormatEnabled = (type) =>
    formats.find((f) => f.type === type)?.enabled || false;
  const getFormat = (type) => formats.find((f) => f.type === type) || {};

  const handleSubmit = async () => {
    const enabledFormats = formats.filter((f) => f.enabled);
    if (!titleData.title || !titleData.slug) {
      alert("Judul dan slug wajib diisi!");
      return;
    }
    if (enabledFormats.length === 0) {
      alert("Pilih minimal satu format!");
      return;
    }

    setLoading(true);

    const { data: inserted, error: titleError } = await supabase
      .from("titles")
      .insert([
        {
          title: titleData.title,
          slug: titleData.slug,
          synopsis: titleData.synopsis,
          genres: titleData.genres,
          cover_url: titleData.cover_url,
          native_title: titleData.native_title,
          year: titleData.year,
        },
      ])
      .select()
      .single();

    if (titleError) {
      alert("Error: " + titleError.message);
      setLoading(false);
      return;
    }

    const formatInserts = enabledFormats.map((f) => ({
      title_id: inserted.id,
      type: f.type,
      review_body: f.review_body,
      rating_admin: parseFloat(f.rating_admin) || null,
      published: true,
      anilist_id: f.anilist_id || null,
      anilist_score: f.anilist_score || null,
      status: f.status || null,
      episodes: f.episodes || null,
      chapters: f.chapters || null,
      author: f.author || null,
      studio: f.studio || null,
      year: f.year || null,
    }));

    console.log('formatInserts yang akan dikirim ke Supabase:', formatInserts)

    const { error: formatError } = await supabase
      .from("formats")
      .insert(formatInserts);

    setLoading(false);

    if (formatError) {
      alert("Error format: " + formatError.message);
    } else {
      setSuccess(true);
      setTimeout(() => router.push("/explore"), 1500);
    }
  };

  if (success) {
    return (
      <main
        style={{
          maxWidth: "600px",
          margin: "0 auto",
          padding: "4rem 2rem",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✅</div>
        <h2
          style={{
            fontFamily: "Syne, sans-serif",
            fontWeight: 800,
            fontSize: "1.5rem",
            marginBottom: "0.5rem",
          }}
        >
          Berhasil Ditambahkan!
        </h2>
        <p style={{ color: "#6b7280" }}>Mengalihkan ke halaman explore...</p>
      </main>
    );
  }

  return (
    <main style={{ maxWidth: "700px", margin: "0 auto", padding: "3rem 2rem" }}>
      <h1
        style={{
          fontFamily: "Syne, sans-serif",
          fontWeight: 800,
          fontSize: "2rem",
          marginBottom: "0.5rem",
        }}
      >
        Tambah Judul
      </h1>
      <p style={{ color: "#6b7280", marginBottom: "2rem", fontSize: "0.9rem" }}>
        Cari judul dari AniList atau isi manual
      </p>

      {/* AniList Search */}
      <div
        style={{
          background:
            "linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.05))",
          border: "1px solid rgba(99,102,241,0.2)",
          borderRadius: "14px",
          padding: "1.4rem",
          marginBottom: "2rem",
        }}
      >
        <div
          style={{
            fontFamily: "JetBrains Mono, monospace",
            fontSize: "0.65rem",
            color: "#818cf8",
            textTransform: "uppercase",
            letterSpacing: "1px",
            marginBottom: "1rem",
          }}
        >
          🔍 Cari dari AniList
        </div>

        {/* Toggle Anime/Manga */}
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.8rem" }}>
          {["ANIME", "MANGA"].map((type) => (
            <button
              key={type}
              onClick={() => setSearchType(type)}
              style={{
                padding: "5px 16px",
                borderRadius: "100px",
                cursor: "pointer",
                border: `1px solid ${
                  searchType === type
                    ? "rgba(99,102,241,0.5)"
                    : "rgba(255,255,255,0.08)"
                }`,
                background:
                  searchType === type ? "rgba(99,102,241,0.2)" : "transparent",
                color: searchType === type ? "#a5b4fc" : "#6b7280",
                fontFamily: "Outfit, sans-serif",
                fontSize: "0.78rem",
                fontWeight: 500,
              }}
            >
              {type === "ANIME" ? "🎬 Anime" : "📚 Manga / Novel"}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleAnilistSearch}
          style={{ display: "flex", gap: "0.5rem" }}
        >
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Cari ${
              searchType === "ANIME" ? "anime" : "manga/novel/manhwa"
            }...`}
            style={{ ...inputStyle, flex: 1 }}
          />
          <button
            type="submit"
            disabled={searching}
            style={{
              padding: "10px 20px",
              background: "#6366f1",
              color: "white",
              border: "none",
              borderRadius: "10px",
              cursor: "pointer",
              fontFamily: "Outfit, sans-serif",
              fontSize: "0.85rem",
              fontWeight: 600,
              whiteSpace: "nowrap",
            }}
          >
            {searching ? "..." : "Cari"}
          </button>
        </form>

        {/* Hasil Search */}
        {searchResults.length > 0 && (
          <div
            style={{
              marginTop: "1rem",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
              gap: "0.8rem",
              maxHeight: "400px",
              overflowY: "auto",
            }}
          >
            {searchResults.map((media) => (
              <div
                key={media.id}
                onClick={() => handleSelectMedia(media)}
                style={{
                  cursor: "pointer",
                  borderRadius: "10px",
                  overflow: "hidden",
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "#0a0e1a",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(99,102,241,0.5)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                {/* Cover */}
                <div
                  style={{
                    height: "160px",
                    overflow: "hidden",
                    background: "linear-gradient(135deg, #0f172a, #1e3a5f)",
                  }}
                >
                  {media.coverImage?.large && (
                    <img
                      src={media.coverImage.large}
                      alt={media.title.romaji}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  )}
                </div>
                {/* Info */}
                <div style={{ padding: "0.6rem" }}>
                  <div
                    style={{
                      fontFamily: "Syne, sans-serif",
                      fontWeight: 700,
                      fontSize: "0.75rem",
                      color: "#e8eaf0",
                      lineHeight: 1.3,
                      marginBottom: "4px",
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {media.title.english || media.title.romaji}
                  </div>
                  <div
                    style={{
                      fontFamily: "JetBrains Mono, monospace",
                      fontSize: "0.6rem",
                      color: "#6b7280",
                    }}
                  >
                    {media.format} ·{" "}
                    {media.averageScore
                      ? `★ ${(media.averageScore / 20).toFixed(1)}`
                      : "N/A"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Selected media preview */}
        {selectedMedia && (
          <div
            style={{
              marginTop: "1rem",
              padding: "0.8rem",
              background: "rgba(99,102,241,0.1)",
              border: "1px solid rgba(99,102,241,0.3)",
              borderRadius: "10px",
              display: "flex",
              alignItems: "center",
              gap: "0.8rem",
            }}
          >
            {selectedMedia.coverImage?.large && (
              <img
                src={selectedMedia.coverImage.large}
                alt={selectedMedia.title.romaji}
                style={{
                  width: "40px",
                  height: "55px",
                  objectFit: "cover",
                  borderRadius: "6px",
                }}
              />
            )}
            <div>
              <div
                style={{
                  fontFamily: "Syne, sans-serif",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  color: "#a5b4fc",
                }}
              >
                ✓ {selectedMedia.title.english || selectedMedia.title.romaji}
              </div>
              <div
                style={{
                  fontFamily: "JetBrains Mono, monospace",
                  fontSize: "0.62rem",
                  color: "#6b7280",
                }}
              >
                Data berhasil diisi otomatis
              </div>
            </div>
            <button
              onClick={() => {
                setSelectedMedia(null);
                setTitleData({
                  title: "",
                  slug: "",
                  synopsis: "",
                  genres: [],
                  cover_url: "",
                });
                setFormats([]);
              }}
              style={{
                marginLeft: "auto",
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#6b7280",
                fontSize: "1.1rem",
              }}
            >
              ×
            </button>
          </div>
        )}
      </div>

      {/* Form */}
      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        {/* Cover Preview */}
        {titleData.cover_url && (
          <div
            style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}
          >
            <img
              src={titleData.cover_url}
              alt="cover"
              style={{
                width: "80px",
                height: "110px",
                objectFit: "cover",
                borderRadius: "8px",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            />
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Cover URL</label>
              <input
                name="cover_url"
                value={titleData.cover_url}
                onChange={handleTitleChange}
                placeholder="https://..."
                style={inputStyle}
              />
            </div>
          </div>
        )}

        {!titleData.cover_url && (
          <div>
            <label style={labelStyle}>Cover URL (opsional)</label>
            <input
              name="cover_url"
              value={titleData.cover_url}
              onChange={handleTitleChange}
              placeholder="Otomatis dari AniList, atau isi manual"
              style={inputStyle}
            />
          </div>
        )}

        {/* Judul */}
        <div>
          <label style={labelStyle}>Judul *</label>
          <input
            name="title"
            value={titleData.title}
            onChange={handleTitleChange}
            placeholder="contoh: Solo Leveling"
            style={inputStyle}
          />
        </div>

        {/* Slug */}
        <div>
          <label style={labelStyle}>
            Slug * <span style={{ color: "#4b5563" }}>(auto-generated)</span>
          </label>
          <input
            name="slug"
            value={titleData.slug}
            onChange={handleTitleChange}
            style={{
              ...inputStyle,
              fontFamily: "JetBrains Mono, monospace",
              fontSize: "0.85rem",
            }}
          />
        </div>

        {/* Genre */}
        <div>
          <label style={labelStyle}>Genre</label>
          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              marginBottom: "0.6rem",
              flexWrap: "wrap",
            }}
          >
            {titleData.genres.map((g) => (
              <span
                key={g}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                  padding: "4px 10px",
                  borderRadius: "100px",
                  background: "rgba(99,102,241,0.15)",
                  border: "1px solid rgba(99,102,241,0.25)",
                  color: "#a5b4fc",
                  fontSize: "0.78rem",
                }}
              >
                {g}
                <button
                  onClick={() => removeGenre(g)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#6b7280",
                    fontSize: "0.8rem",
                    lineHeight: 1,
                    padding: 0,
                  }}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <input
              value={genreInput}
              onChange={(e) => setGenreInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addGenre()}
              placeholder="Tambah genre, lalu Enter"
              style={{ ...inputStyle, flex: 1 }}
            />
            <button
              onClick={addGenre}
              style={{
                padding: "10px 16px",
                background: "#161c2e",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "10px",
                color: "#a5b4fc",
                cursor: "pointer",
                fontSize: "0.82rem",
                whiteSpace: "nowrap",
              }}
            >
              + Tambah
            </button>
          </div>
        </div>

        {/* Synopsis */}
        <div>
          <label style={labelStyle}>Sinopsis</label>
          <textarea
            name="synopsis"
            value={titleData.synopsis}
            onChange={handleTitleChange}
            rows={4}
            placeholder="Otomatis dari AniList, atau isi manual..."
            style={{ ...inputStyle, resize: "none" }}
          />
        </div>

        {/* Format Selection */}
        <div>
          <label style={labelStyle}>Format yang Tersedia *</label>
          <div
            style={{
              display: "flex",
              gap: "0.5rem",
              flexWrap: "wrap",
              marginBottom: "1rem",
            }}
          >
            {FORMAT_OPTIONS.map((type) => (
              <button
                key={type}
                onClick={() => toggleFormat(type)}
                style={{
                  padding: "7px 16px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  border: isFormatEnabled(type)
                    ? "1px solid rgba(99,102,241,0.4)"
                    : "1px solid rgba(255,255,255,0.08)",
                  background: isFormatEnabled(type)
                    ? "rgba(99,102,241,0.2)"
                    : "transparent",
                  color: isFormatEnabled(type) ? "#a5b4fc" : "#6b7280",
                  fontFamily: "Outfit, sans-serif",
                  fontSize: "0.85rem",
                  fontWeight: 500,
                  transition: "all 0.15s",
                }}
              >
                {FORMAT_LABELS[type]}
              </button>
            ))}
          </div>

          {FORMAT_OPTIONS.filter(isFormatEnabled).map((type) => (
            <div
              key={type}
              style={{
                background: "#0f1420",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "12px",
                padding: "1.2rem",
                marginBottom: "1rem",
              }}
            >
              <div
                style={{
                  fontFamily: "Syne, sans-serif",
                  fontWeight: 700,
                  fontSize: "0.9rem",
                  marginBottom: "1rem",
                  color: "#e8eaf0",
                }}
              >
                {FORMAT_LABELS[type]}
              </div>

              <div style={{ marginBottom: "0.8rem" }}>
                <label style={labelStyle}>Rating Admin (1.0 – 5.0)</label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  step="0.1"
                  value={getFormat(type).rating_admin || ""}
                  onChange={(e) =>
                    updateFormat(type, "rating_admin", e.target.value)
                  }
                  placeholder="contoh: 4.5"
                  style={{ ...inputStyle, width: "120px" }}
                />
              </div>

              <div>
                <label style={labelStyle}>Isi Review</label>
                <textarea
                  rows={4}
                  value={getFormat(type).review_body || ""}
                  onChange={(e) =>
                    updateFormat(type, "review_body", e.target.value)
                  }
                  placeholder={`Tulis review ${FORMAT_LABELS[type]} di sini...`}
                  style={{ ...inputStyle, resize: "none" }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            padding: "13px",
            background: loading ? "#1f2937" : "#6366f1",
            color: loading ? "#4b5563" : "white",
            border: "none",
            borderRadius: "10px",
            cursor: "pointer",
            fontFamily: "Outfit, sans-serif",
            fontSize: "0.9rem",
            fontWeight: 600,
            transition: "all 0.2s",
          }}
        >
          {loading ? "Menyimpan..." : "Simpan Judul & Review"}
        </button>
      </div>
    </main>
  );
}

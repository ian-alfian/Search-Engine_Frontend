// src/types/index.ts
// ─────────────────────────────────────────────────────────────────────────────
// Shared TypeScript interfaces matching the FastAPI response schemas
// ─────────────────────────────────────────────────────────────────────────────

export type SearchFilter = "lirik" | "judul" | "penyanyi";

export interface SongResult {
  id:      string;
  title:   string;
  artist:  string;
  /** Raw HTML string — may contain <b class="highlight"> tags. Sanitise with DOMPurify before rendering. */
  snippet: string;
  score:   number;
}

export interface SongDetail extends SongResult {
  /** Full lyric text (newline-delimited, raw) returned by GET /api/v1/song/:id */
  lyric: string;
}

export interface SearchMeta {
  total_results:   number;
  compute_time_ms: number;
  search_type:     SearchFilter;
}

export interface SearchResponse {
  status: "success" | "error";
  data:   SongResult[];
  meta:   SearchMeta;
}

export interface SongDetailResponse {
  status: "success" | "error";
  data:   SongDetail;
}

/** Minimal record stored in localStorage for favourites */
export interface FavouriteRecord {
  id:     string;
  title:  string;
  artist: string;
}
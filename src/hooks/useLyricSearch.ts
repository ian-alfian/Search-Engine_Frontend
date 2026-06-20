// src/hooks/useLyricSearch.ts
// ─────────────────────────────────────────────────────────────────────────────
// Central state hook for all search logic.
// Owned by the root page and passed as props to child components.
// ─────────────────────────────────────────────────────────────────────────────

"use client";

import { useState, useCallback, useTransition } from "react";
import type { SearchFilter, SongResult, SongDetail, SearchMeta } from "@/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

interface UseLyricSearchReturn {
  // ── State ────────────────────────────────────────────────────────────────
  query:          string;
  activeFilter:   SearchFilter;
  results:        SongResult[];
  meta:           SearchMeta | null;
  isLoading:      boolean;
  error:          string | null;
  selectedLyric:  SongDetail | null;
  isLyricLoading: boolean;

  // ── Actions ──────────────────────────────────────────────────────────────
  setQuery:        (q: string) => void;
  setActiveFilter: (f: SearchFilter) => void;
  executeSearch:   () => void;
  selectSong:      (song: SongResult) => void;
  clearSelection:  () => void;
}

export function useLyricSearch(): UseLyricSearchReturn {
  const [query,          setQuery]          = useState("");
  const [activeFilter,   setActiveFilter]   = useState<SearchFilter>("lirik");
  const [results,        setResults]        = useState<SongResult[]>([]);
  const [meta,           setMeta]           = useState<SearchMeta | null>(null);
  const [error,          setError]          = useState<string | null>(null);
  const [selectedLyric,  setSelectedLyric]  = useState<SongDetail | null>(null);
  const [isLyricLoading, setIsLyricLoading] = useState(false);

  // useTransition keeps the UI responsive while search is in-flight
  const [isPending, startTransition] = useTransition();

  // ── Search ───────────────────────────────────────────────────────────────

  const executeSearch = useCallback(() => {
    const trimmed = query.trim();
    if (!trimmed) return;

    setError(null);
    setResults([]);
    setMeta(null);

    startTransition(async () => {
      try {
        const url = `${API_BASE}/search?q=${encodeURIComponent(trimmed)}&type=${activeFilter}`;
        const res = await fetch(url, { cache: "no-store" });

        if (!res.ok) {
          const text = await res.text();
          throw new Error(`API error ${res.status}: ${text}`);
        }

        const json = await res.json();
        setResults(json.data ?? []);
        setMeta(json.meta ?? null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      }
    });
  }, [query, activeFilter]);

  // ── Select a song → fetch full lyrics ───────────────────────────────────

  const selectSong = useCallback(async (song: SongResult) => {
    setIsLyricLoading(true);
    setSelectedLyric(null);

    try {
      const res = await fetch(`${API_BASE}/song/${song.id}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`Song fetch error ${res.status}`);
      const json = await res.json();
      setSelectedLyric(json.data as SongDetail);
    } catch (err) {
      // Graceful degradation: show partial data from search result
      setSelectedLyric({
        ...song,
        lyric: "Lirik tidak dapat dimuat. Silakan coba lagi.",
      });
    } finally {
      setIsLyricLoading(false);
    }
  }, []);

  const clearSelection = useCallback(() => setSelectedLyric(null), []);

  return {
    query,
    activeFilter,
    results,
    meta,
    isLoading:      isPending,
    error,
    selectedLyric,
    isLyricLoading,
    setQuery,
    setActiveFilter,
    executeSearch,
    selectSong,
    clearSelection,
  };
}
"use client";

import { useState, useEffect, KeyboardEvent } from "react";
import DOMPurify from "dompurify";
import { Star, MagnifyingGlass, ArrowLeft, HeartBreak } from "@phosphor-icons/react";
import type { SearchFilter, SongResult, FavouriteRecord } from "@/types";
import { getFavourites } from "@/lib/favourites";

// ─── Sub-components ───────────────────────────────────────────────────────────

const FILTERS: { label: string; value: SearchFilter }[] = [
  { label: "Penyanyi", value: "penyanyi" },
  { label: "Judul",    value: "judul" },
  { label: "Lirik",    value: "lirik" },
];

const ACCENT_COLORS = [
  "bg-emerald-500", "bg-blue-600", "bg-violet-500",
  "bg-cyan-500",    "bg-rose-500",
];

function InitialBadge({ name, index }: { name: string; index: number }) {
  const color = ACCENT_COLORS[index % ACCENT_COLORS.length];
  return (
    <div className={`${color} flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center font-bold text-white text-base select-none`}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl animate-pulse">
      <div className="w-10 h-10 rounded-lg bg-white/10 flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-2.5 bg-white/10 rounded-full w-2/3" />
        <div className="h-3 bg-white/15 rounded-full w-4/5" />
        <div className="h-2 bg-white/10 rounded-full w-full" />
      </div>
    </div>
  );
}

interface ResultCardProps {
  song:        SongResult;
  index:       number;
  isActive:    boolean;
  isLyricMode: boolean;
  onClick:     () => void;
}

function ResultCard({ song, index, isActive, isLyricMode, onClick }: ResultCardProps) {
  const safeSnippet = typeof window !== "undefined"
      ? DOMPurify.sanitize(song.snippet, { ALLOWED_TAGS: ["b"], ALLOWED_ATTR: ["class"] })
      : song.snippet.replace(/<[^>]+>/g, "");

  return (
    <button
      onClick={onClick}
      className={`
        w-full text-left flex items-start gap-3 p-3 rounded-xl transition-all duration-150
        ${isActive ? "bg-cyan-500/20 border border-cyan-500/50" : "border border-transparent hover:bg-white/5"}
      `}
    >
      <InitialBadge name={song.artist} index={index} />
      <div className="flex-1 min-w-0">
        <p className="text-white/50 text-xs truncate">{song.artist}</p>
        <p className="text-cyan-400 font-semibold text-sm leading-tight truncate">{song.title}</p>
        {isLyricMode && song.snippet && (
          <p
            className="text-white/40 text-xs mt-0.5 line-clamp-2 leading-relaxed [&_b]:text-yellow-400 [&_b]:font-semibold [&_b]:not-italic"
            dangerouslySetInnerHTML={{ __html: safeSnippet }}
          />
        )}
      </div>
    </button>
  );
}

function EmptyState({ query, filter }: { query: string; filter: SearchFilter }) {
  const messages: Record<SearchFilter, string> = {
    lirik:    `Kata "${query}" tidak ditemukan di lirik. Coba filter Judul atau Penyanyi.`,
    judul:    `Tidak ada judul yang cocok dengan "${query}".`,
    penyanyi: `Penyanyi "${query}" tidak ditemukan.`,
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 text-center px-4">
      <span className="text-4xl mb-3">🎵</span>
      <p className="text-white/30 text-sm leading-relaxed">{messages[filter]}</p>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface SearchPanelProps {
  query:          string;
  activeFilter:   SearchFilter;
  results:        SongResult[];
  isLoading:      boolean;
  error:          string | null;
  selectedId:     string | null;
  onQueryChange:  (q: string) => void;
  onFilterChange: (f: SearchFilter) => void;
  onSearch:       () => void;
  onSelectSong:   (song: SongResult) => void;
  onShowFavs?:    () => void; // Dibuat opsional agar tidak error dengan kode page.tsx lama
}

export function SearchPanel({
  query, activeFilter, results, isLoading, error, selectedId,
  onQueryChange, onFilterChange, onSearch, onSelectSong
}: SearchPanelProps) {
  
  // State khusus untuk Mode Favorit
  const [showFavs, setShowFavs] = useState(false);
  const [favList, setFavList] = useState<FavouriteRecord[]>([]);

  // Buka daftar favorit
  const handleOpenFavs = () => {
    setFavList(getFavourites());
    setShowFavs(true);
  };

  // Efek sinkronisasi: Update daftar kiri secara real-time jika panel kanan menambah/menghapus favorit
  useEffect(() => {
    if (showFavs) {
      const interval = setInterval(() => {
        const currentFavs = getFavourites();
        if (JSON.stringify(currentFavs) !== JSON.stringify(favList)) {
          setFavList(currentFavs);
        }
      }, 500);
      return () => clearInterval(interval);
    }
  }, [showFavs, favList]);

  const placeholders: Record<SearchFilter, string> = {
    penyanyi: "Cari nama penyanyi…",
    judul:    "Cari judul lagu…",
    lirik:    "Cari potongan lirik…",
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onSearch();
    }
  };

  const hasSearched = results.length > 0 || (error !== null) || (!isLoading && query.trim());
  const showEmpty   = hasSearched && results.length === 0 && !isLoading && !error;

  return (
    <div className="flex flex-col h-full">
      
      {/* ── Header Area ─────────────────────────────────────────────────── */}
      {showFavs ? (
        // Tampilan Header Mode Favorit
        <div className="px-5 pt-5 pb-3 flex-shrink-0 border-b border-white/5">
          <button
            onClick={() => setShowFavs(false)}
            className="flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-4 text-sm"
          >
            <ArrowLeft size={16} />
            <span>Kembali ke Pencarian</span>
          </button>
          <h1 className="text-2xl font-extrabold text-white leading-tight mb-1">
            Lagu <span className="text-rose-400">Favorit</span>
          </h1>
          <p className="text-white/40 text-xs mb-4">Koleksi lirik pilihan yang tersimpan di perangkat ini.</p>
        </div>
      ) : (
        // Tampilan Header Mode Pencarian Normal
        <div className="px-5 pt-5 pb-3 flex-shrink-0">
          <div className="flex items-start justify-between mb-1">
            <h1 className="text-2xl font-extrabold text-white leading-tight">
              Gol D <span className="text-cyan-400">Lyric</span>
            </h1>
          </div>
          <p className="text-white/40 text-xs mb-4">Mesin pencari lirik lagu gratis</p>

          <button
            onClick={handleOpenFavs}
            className="flex items-center gap-1.5 text-white/60 hover:text-cyan-400 text-sm transition-colors mb-4"
          >
            <Star size={16} weight="fill" className="text-yellow-400/80" />
            <span>Daftar Favorit</span>
          </button>

          <div className="flex gap-2 mb-3">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => onFilterChange(f.value)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-150 ${
                  activeFilter === f.value ? "bg-cyan-400 text-gray-900" : "border border-white/30 text-white/70 hover:border-white/60"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <MagnifyingGlass size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholders[activeFilter]}
              className="w-full pl-9 pr-10 py-2.5 rounded-full bg-white/10 border border-white/15 text-white placeholder:text-white/30 text-sm focus:outline-none focus:ring-1 focus:ring-cyan-400/60 transition-all"
            />
            <button
              onClick={onSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-cyan-400 transition-colors"
            >
              <MagnifyingGlass size={16} weight="bold" />
            </button>
          </div>
        </div>
      )}

      {/* ── Result list ────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-0.5 pr-2 custom-scrollbar">
        {showFavs ? (
          // Daftar Lagu Favorit
          favList.length > 0 ? (
            favList.map((fav, i) => {
              // Konversi struktur data favorit ke struktur data pencarian
              const songObj = { id: fav.id, title: fav.title, artist: fav.artist, snippet: "", score: 0 } as SongResult;
              return (
                <ResultCard
                  key={fav.id}
                  song={songObj}
                  index={i}
                  isActive={fav.id === selectedId}
                  isLyricMode={false}
                  onClick={() => onSelectSong(songObj)}
                />
              );
            })
          ) : (
            // Kosong State Favorit
            <div className="flex flex-col items-center justify-center py-16 text-center px-4">
              <HeartBreak size={48} className="text-white/20 mb-3" weight="fill" />
              <p className="text-white/40 text-sm">Belum ada lagu yang disimpan.</p>
              <p className="text-white/20 text-xs mt-2">Buka lirik lagu di panel kanan lalu klik ikon hati.</p>
            </div>
          )
        ) : (
          // Daftar Hasil Pencarian Normal
          <>
            {isLoading && Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)}
            {error && <p className="text-red-400/80 text-xs text-center py-8 px-4">{error}</p>}
            {!isLoading && !error && results.map((song, i) => (
              <ResultCard
                key={song.id}
                song={song}
                index={i}
                isActive={song.id === selectedId}
                isLyricMode={activeFilter === "lirik"}
                onClick={() => onSelectSong(song)}
              />
            ))}
            {showEmpty && <EmptyState query={query} filter={activeFilter} />}
          </>
        )}
      </div>
      
    </div>
  );
}
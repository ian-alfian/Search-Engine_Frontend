// src/components/lyric/LyricViewer.tsx
// ─────────────────────────────────────────────────────────────────────────────
// Right pane: song header, favourite toggle, auto-scroll button, lyric body.
// ─────────────────────────────────────────────────────────────────────────────

"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { Heart, ArrowLeft } from "@phosphor-icons/react";
import type { SongDetail } from "@/types";
import { isFavourite, toggleFavourite } from "@/lib/favourites";

// ─── Auto-scroll config ───────────────────────────────────────────────────────

/** Scroll increment per tick (px). Tune for comfortable reading speed. */
const SCROLL_PX_PER_TICK = 1;
/** Interval between ticks (ms). 50ms = ~20fps, smooth but not janky. */
const SCROLL_INTERVAL_MS = 50;

// ─── Accent colour pool for the initial badge ────────────────────────────────

const ACCENT_COLORS = [
  "bg-emerald-500", "bg-blue-600", "bg-violet-500",
  "bg-cyan-500",    "bg-rose-500",
];

function charToColor(name: string): string {
  const idx = name.charCodeAt(0) % ACCENT_COLORS.length;
  return ACCENT_COLORS[idx];
}

// ─── Skeleton for loading state ───────────────────────────────────────────────

function LyricSkeleton() {
  return (
    <div className="space-y-3 animate-pulse p-2">
      {Array.from({ length: 12 }).map((_, i) => (
        <div
          key={i}
          className="h-3 bg-white/10 rounded-full"
          style={{ width: `${50 + ((i * 37) % 45)}%` }}
        />
      ))}
    </div>
  );
}

// ─── Empty / welcome state ────────────────────────────────────────────────────

function WelcomePane() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-8">
      <span className="text-6xl mb-4 select-none">🎵</span>
      <h2 className="text-white/30 text-lg font-semibold mb-1">
        Pilih sebuah lagu
      </h2>
      <p className="text-white/20 text-sm leading-relaxed">
        Cari lagu di panel kiri, lalu klik salah satu hasilnya untuk menampilkan
        lirik di sini.
      </p>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface LyricViewerProps {
  song:      SongDetail | null;
  isLoading: boolean;
  /** On mobile, shown as a back button to return to search panel */
  onBack?:   () => void;
}

export function LyricViewer({ song, isLoading, onBack }: LyricViewerProps) {
  const lyricRef   = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [isAutoScroll, setIsAutoScroll] = useState(false);
  const [fav, setFav]                   = useState(false);

  // Sync fav state whenever the selected song changes
  useEffect(() => {
    if (song) setFav(isFavourite(song.id));
  }, [song?.id]);

  // ── Auto-scroll logic ────────────────────────────────────────────────────

  const startScroll = useCallback(() => {
    if (!lyricRef.current) return;
    intervalRef.current = setInterval(() => {
      const el = lyricRef.current;
      if (!el) return;
      // Stop automatically when we reach the bottom
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) {
        stopScroll();
        return;
      }
      el.scrollTop += SCROLL_PX_PER_TICK;
    }, SCROLL_INTERVAL_MS);
  }, []);

  const stopScroll = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsAutoScroll(false);
  }, []);

  const toggleAutoScroll = useCallback(() => {
    if (isAutoScroll) {
      stopScroll();
    } else {
      setIsAutoScroll(true);
      startScroll();
    }
  }, [isAutoScroll, startScroll, stopScroll]);

  // Stop auto-scroll on manual scroll (as per URD spec)
  const handleManualScroll = useCallback(() => {
    if (isAutoScroll) stopScroll();
  }, [isAutoScroll, stopScroll]);

  // Reset auto-scroll when song changes
  useEffect(() => {
    stopScroll();
    if (lyricRef.current) lyricRef.current.scrollTop = 0;
  }, [song?.id]);

  // Cleanup on unmount
  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  // ── Favourite toggle ─────────────────────────────────────────────────────

  const handleFavToggle = useCallback(() => {
    if (!song) return;
    const next = toggleFavourite({ id: song.id, title: song.title, artist: song.artist });
    setFav(next);
  }, [song]);

  // ── Lyric text renderer ──────────────────────────────────────────────────

  const renderLyric = (lyric: string) =>
    lyric.split(/\n\n+/).map((stanza, si) => (
      <p key={si} className="mb-5 leading-[1.75] whitespace-pre-line text-white/90 text-lg">
        {stanza}
      </p>
    ));

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-full gap-3">

      {/* ── Song header card ─────────────────────────────────────── */}
      <div className="
        flex-shrink-0 flex items-center gap-3 p-5 rounded-3xl
        bg-white/5 border border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] backdrop-blur-md
      ">
        {/* Mobile back button */}
        {onBack && (
          <button
            onClick={onBack}
            className="mr-1 text-white/50 hover:text-white transition-colors lg:hidden"
            aria-label="Kembali"
          >
            <ArrowLeft size={20} />
          </button>
        )}

        {song ? (
          <>
            <div
              className={`
                ${charToColor(song.artist)}
                w-12 h-12 rounded-xl flex items-center justify-center
                text-white font-bold text-xl flex-shrink-0 select-none
              `}
            >
              {song.artist.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white/50 text-xs truncate">{song.artist}</p>
              <h2 className="text-cyan-400 font-bold text-base leading-tight truncate">
                {song.title}
              </h2>
            </div>
            <button
              onClick={handleFavToggle}
              aria-label={fav ? "Hapus dari favorit" : "Tambah ke favorit"}
              className="text-white/40 hover:text-red-400 transition-colors flex-shrink-0"
            >
              <Heart size={22} weight={fav ? "fill" : "regular"} className={fav ? "text-red-400" : ""} />
            </button>
          </>
        ) : (
          <p className="text-white/30 text-sm">Pilih lagu untuk melihat detail</p>
        )}
      </div>

      {/* ── Lyric area ───────────────────────────────────────────── */}
      <div className="
        flex-1 min-h-0 relative rounded-3xl overflow-hidden
        bg-white/5 border border-white/10 shadow-[0_4px_30px_rgba(0,0,0,0.1)] backdrop-blur-md
      ">
        {/* Auto-scroll button */}
        {song && !isLoading && (
          <button
            onClick={toggleAutoScroll}
            className={`
              absolute top-3 right-3 z-10
              px-3 py-1 rounded-full text-xs font-semibold transition-all
              ${isAutoScroll
                ? "bg-red-500/80 text-white"
                : "bg-cyan-400 text-gray-900 hover:bg-cyan-300"
              }
            `}
          >
            {isAutoScroll ? "Stop Scroll" : "Auto Scroll"}
          </button>
        )}

        {/* Scrollable lyric body */}
        <div
          ref={lyricRef}
          onWheel={stopScroll} /* Berhenti hanya jika user memutar roda mouse */
          onTouchMove={stopScroll} /* Berhenti hanya jika user mengusap layar HP */
          className="h-full overflow-y-auto px-5 pt-5 pb-8 custom-scrollbar"
        >
          {isLoading && <LyricSkeleton />}
          {!isLoading && !song && <WelcomePane />}
          {!isLoading && song && renderLyric(song.lyric)}
        </div>
      </div>
    </div>
  );
}
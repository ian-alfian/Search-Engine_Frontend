// src/lib/favourites.ts
// ─────────────────────────────────────────────────────────────────────────────
// FavouriteManager — thin wrapper around localStorage
// All operations are synchronous; localStorage is not available on the server
// so each function guards with typeof window checks for Next.js SSR safety.
// ─────────────────────────────────────────────────────────────────────────────

import type { FavouriteRecord } from "@/types";

const STORAGE_KEY = "gol-d-lyric:favourites";

/** Read the current favourites list from localStorage. */
export function getFavourites(): FavouriteRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as FavouriteRecord[]) : [];
  } catch {
    return [];
  }
}

/** Check whether a song (by id) is already in the favourites list. */
export function isFavourite(id: string): boolean {
  return getFavourites().some((f) => f.id === id);
}

/** Add a song to favourites. No-op if already present. */
export function saveToFavourites(record: FavouriteRecord): void {
  if (typeof window === "undefined") return;
  const current = getFavourites();
  if (current.some((f) => f.id === record.id)) return; // idempotent
  const updated = [record, ...current];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

/** Remove a song from favourites by id. */
export function removeFromFavourites(id: string): void {
  if (typeof window === "undefined") return;
  const updated = getFavourites().filter((f) => f.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

/** Toggle: add if absent, remove if present. Returns the new state. */
export function toggleFavourite(record: FavouriteRecord): boolean {
  if (isFavourite(record.id)) {
    removeFromFavourites(record.id);
    return false;
  } else {
    saveToFavourites(record);
    return true;
  }
}
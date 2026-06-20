"use client";

import { SearchPanel } from "@/components/search/SearchPanel";
import { LyricViewer } from "@/components/lyric/LyricViewer";
import { useLyricSearch } from "@/hooks/useLyricSearch";

export default function Home() {
  const { 
    query, setQuery, 
    activeFilter, setActiveFilter, 
    results, isLoading, error, 
    executeSearch, selectSong, 
    selectedLyric, isLyricLoading, clearSelection 
  } = useLyricSearch();

  return (
    <main className="relative flex h-screen w-full overflow-hidden bg-[#070D14] text-white">
      
      {/* --- ELEMEN DEKORATIF BACKGROUND --- */}
      
      {/* 1. Pendaran Gradien Kanan Atas */}
      <div className="absolute -top-[20%] -right-[10%] h-[70vw] w-[70vw] rounded-full bg-cyan-400/20 blur-[150px] pointer-events-none" />
      
      {/* 2. Vector Ombak Asli Buatan Alfian Production (Diposisikan di Kanan Bawah) */}
      <svg 
        className="absolute bottom-0 left-0 w-[70vw] lg:w-[80vw] h-auto pointer-events-none z-0"
        viewBox="0 0 1083 470" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <path 
          d="M168.5 4.90341C103.628 -6.12927 0 4.90341 0 4.90341V469.903H1083C1083 469.903 989.041 405.286 922.5 376.403C792.043 319.777 675.988 400.063 564 312.403C500.466 262.672 499.971 201.47 441 146.403C353.36 64.5651 286.712 25.0076 168.5 4.90341Z" 
          fill="#19D8FF" 
          fillOpacity="0.6"
        />
      </svg>
      {/* ---------------------------------- */}


      {/* --- PANEL KIRI (Search) --- */}
      {/* --- PANEL KIRI (Search) --- */}
      <section 
        className={`relative z-20 h-full w-full lg:w-[35%] flex-shrink-0 border-r border-white/10 
        bg-[#12161A]/75 backdrop-blur-2xl transition-all duration-300 ${
          selectedLyric ? "hidden lg:flex" : "flex"
        } flex-col shadow-[4px_0_24px_rgba(0,0,0,0.2)]`}
      >
        <SearchPanel 
          query={query}
          activeFilter={activeFilter}
          results={results}
          isLoading={isLoading}
          error={error}
          selectedId={selectedLyric?.id ?? null}
          onQueryChange={setQuery}
          onFilterChange={setActiveFilter}
          onSearch={executeSearch}
          onSelectSong={selectSong}
          onShowFavs={() => alert("Fitur daftar favorit akan segera hadir!")}
        />
      </section>

      {/* --- PANEL KANAN (Lyric Viewer) --- */}
      <section 
        className={`relative z-10 h-full w-full p-4 lg:p-8 lg:w-[65%] transition-all duration-300 ${
          selectedLyric ? "block" : "hidden lg:block"
        }`}
      >
        <div className="h-full w-full">
          <LyricViewer 
            song={selectedLyric}
            isLoading={isLyricLoading}
            onBack={clearSelection}
          />
        </div>
      </section>

    </main>
  );
}
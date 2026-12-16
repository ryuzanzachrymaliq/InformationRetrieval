import { useEffect, useRef, useState } from 'react';
import { Search, MapPin, Clock, X, Sparkles } from 'lucide-react';
import { CITIES } from '../utils/themeVisuals';

export default function SearchBar({
  selectedCity,
  onCityChange,
  query,
  onQueryChange,
  stopFilter,
  onStopFilterChange,
  suggestions = [],
  onSelectSuggestion,
  onSubmitSearch,
  onClearQuery,
  searchHint,
}) {
  const queryInputRef = useRef(null);
  const containerRef = useRef(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);

  useEffect(() => {
    setActiveIdx(-1);
  }, [query, suggestions.length]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (activeIdx >= 0 && suggestions[activeIdx]) {
      onSelectSuggestion(suggestions[activeIdx].text);
      setDropdownOpen(false);
      return;
    }
    setDropdownOpen(false);
    if (!query.trim() && queryInputRef.current) {
      queryInputRef.current.focus();
    }
    if (onSubmitSearch) {
      onSubmitSearch();
    }
  };

  const handleKeyDown = (e) => {
    if (!dropdownOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      setDropdownOpen(false);
    }
  };

  const showDropdown = dropdownOpen && query.trim().length >= 2 && suggestions.length > 0;

  return (
    <div ref={containerRef} className="w-full max-w-[920px] mx-auto relative z-30">
      <form
        onSubmit={handleSubmit}
        className="w-full bg-white border border-[#dddddd] rounded-3xl md:rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.12)] focus-within:shadow-[0_6px_24px_rgba(0,0,0,0.12)] transition-all duration-300 p-2 md:p-0 md:h-16 flex flex-col md:flex-row items-stretch md:items-center"
      >
        {/* Segment 1: Lokasi */}
        <div className="flex-1 min-w-[140px] md:max-w-[190px] px-4 py-2 md:py-0 md:h-full flex flex-col justify-center rounded-full hover:bg-[#f7f7f7] transition-colors duration-200 cursor-pointer">
          <label
            htmlFor="search-city"
            className="text-[11px] font-bold uppercase tracking-wider text-[#222222] flex items-center gap-1 cursor-pointer"
          >
            <MapPin className="w-3 h-3 text-[#ff385c]" />
            Lokasi
          </label>
          <select
            id="search-city"
            value={selectedCity}
            onChange={(e) => onCityChange(e.target.value)}
            className="w-full bg-transparent text-[14px] font-medium text-[#3f3f3f] focus:outline-none cursor-pointer truncate pr-1"
          >
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        {/* Hairline Divider */}
        <div className="hidden md:block w-[1px] h-8 bg-[#dddddd] shrink-0" />

        {/* Segment 2: Destinasi / Kata Kunci */}
        <div
          onClick={() => {
            queryInputRef.current?.focus();
            setDropdownOpen(true);
          }}
          className="flex-[2] min-w-0 px-4 py-2 md:py-0 md:h-full flex items-center justify-between gap-2 rounded-full hover:bg-[#f7f7f7] focus-within:bg-[#f7f7f7] transition-colors duration-200 cursor-text"
        >
          <div className="flex-1 flex flex-col justify-center min-w-0">
            <label
              htmlFor="search-query"
              className="text-[11px] font-bold uppercase tracking-wider text-[#222222] cursor-text"
            >
              Destinasi atau Aktivitas
            </label>
            <input
              ref={queryInputRef}
              id="search-query"
              type="text"
              autoComplete="off"
              value={query}
              onFocus={() => setDropdownOpen(true)}
              onKeyDown={handleKeyDown}
              onChange={(e) => {
                onQueryChange(e.target.value);
                setDropdownOpen(true);
              }}
              placeholder="Cari pantai, candi, kuliner, atau taman..."
              className="w-full bg-transparent text-[14px] text-[#222222] placeholder:text-[#6a6a6a] focus:outline-none truncate"
            />
          </div>
          {query && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClearQuery();
                setDropdownOpen(false);
                queryInputRef.current?.focus();
              }}
              aria-label="Hapus pencarian"
              className="w-6 h-6 rounded-full bg-[#ebebeb] hover:bg-[#dddddd] flex items-center justify-center text-[#3f3f3f] transition-colors duration-150 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Hairline Divider */}
        <div className="hidden md:block w-[1px] h-8 bg-[#dddddd] shrink-0" />

        {/* Segment 3: Jumlah Destinasi / Durasi */}
        <div className="flex-1 min-w-[165px] md:max-w-[215px] px-4 py-2 md:py-0 md:h-full flex flex-col justify-center rounded-full hover:bg-[#f7f7f7] transition-colors duration-200">
          <label
            htmlFor="search-stops"
            className="text-[11px] font-bold uppercase tracking-wider text-[#222222] flex items-center gap-1 cursor-pointer"
          >
            <Clock className="w-3 h-3 text-[#ff385c]" />
            Jumlah Rute
          </label>
          <select
            id="search-stops"
            value={stopFilter}
            onChange={(e) => onStopFilterChange(e.target.value)}
            className="w-full bg-transparent text-[14px] font-medium text-[#3f3f3f] focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Rute (3–5 Tempat)</option>
            <option value="3">3 Tempat (Singkat)</option>
            <option value="4">4 Tempat (Sedang)</option>
            <option value="5">5 Tempat (Seharian)</option>
          </select>
        </div>

        {/* Search Orb Button */}
        <div className="p-1.5 md:pr-2 flex justify-end shrink-0 relative z-10">
          <button
            type="submit"
            data-testid="search-submit-btn"
            aria-label="Cari Paket Wisata"
            className="w-full md:w-12 h-11 md:h-12 rounded-full bg-[#ff385c] hover:bg-[#e00b41] text-white flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(255,56,92,0.35)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
          >
            <Search className="w-4 h-4 stroke-[2.5]" />
            <span className="md:hidden text-[14px] font-semibold">Cari Paket</span>
          </button>
        </div>
      </form>

      {/* Google-style Autocomplete & Typo Suggestion Dropdown */}
      {showDropdown && (
        <div className="animate-fadeInUp absolute left-0 right-0 md:left-40 md:right-20 mt-2 bg-white rounded-2xl border border-[#ebebeb] shadow-[0_12px_32px_rgba(0,0,0,0.12)] overflow-hidden py-1.5 z-50">
          {suggestions.map((item, idx) => {
            const isHighlighted = idx === activeIdx;
            const isCorrection = item.type === 'correction';
            return (
              <button
                key={`${item.text}-${idx}`}
                type="button"
                onMouseDown={(e) => {
                  // mousedown fires before input blur
                  e.preventDefault();
                  onSelectSuggestion(item.text);
                  setDropdownOpen(false);
                }}
                className={`w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                  isHighlighted ? 'bg-[#f7f7f7]' : 'hover:bg-[#f7f7f7]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      isCorrection
                        ? 'bg-[#ff385c]/10 text-[#ff385c]'
                        : 'bg-[#f2f2f2] text-[#3f3f3f]'
                    }`}
                  >
                    {isCorrection ? (
                      <Sparkles className="w-4 h-4" />
                    ) : item.type === 'city' || item.type === 'place' ? (
                      <MapPin className="w-4 h-4" />
                    ) : (
                      <Search className="w-4 h-4" />
                    )}
                  </div>
                  <span className="text-[14px] font-medium text-[#222222] truncate">
                    {item.text}
                  </span>
                </div>
                <span
                  className={`text-[11px] font-medium shrink-0 px-2 py-0.5 rounded-full ${
                    isCorrection
                      ? 'bg-[#ff385c]/10 text-[#ff385c]'
                      : 'text-[#6a6a6a]'
                  }`}
                >
                  {item.hint}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {searchHint && (
        <p className="mt-2 text-center text-[12px] font-medium text-[#ff385c] animate-fadeInUp">
          {searchHint}
        </p>
      )}
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import Papa from 'papaparse';
import { Sparkles, RotateCcw, AlertCircle, Compass, Heart } from 'lucide-react';
import {
  buildIRCorpus,
  searchSmartIR,
  getAutocompleteSuggestions,
  generateGroundedRAGSummary,
} from './utils/irEngine';
import Navbar from './components/Navbar';
import SearchBar from './components/SearchBar';
import CategoryStrip from './components/CategoryStrip';
import RagInsightBanner from './components/RagInsightBanner';
import PackageCard from './components/PackageCard';
import PackageDetailModal from './components/PackageDetailModal';
import PopularCitiesView from './components/PopularCitiesView';

const POPULAR_SEARCH_TAGS = [
  'Pantai Jogja',
  'Museum Sejarah',
  'Alam Bandung',
  'Liburan Keluarga',
  'Kuliner Pasar',
];

export default function App() {
  const [corpus, setCorpus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [activeTab, setActiveTab] = useState('explore'); // 'explore' | 'cities' | 'saved'
  const [selectedCity, setSelectedCity] = useState('Semua Kota');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [stopFilter, setStopFilter] = useState('all'); // 'all' | '3' | '4' | '5'
  const [query, setQuery] = useState('');

  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('nusatrip_wishlist');
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const [modalItem, setModalItem] = useState(null);
  const [searchRunKey, setSearchRunKey] = useState(0);
  const [searchHint, setSearchHint] = useState('');
  const resultsSectionRef = useRef(null);

  // Load CSV dynamically via fetch + PapaParse
  useEffect(() => {
    let cancelled = false;
    async function loadDataset() {
      try {
        setLoading(true);
        const res = await fetch('/data/package_tourism.csv');
        if (!res.ok) {
          throw new Error(`Gagal memuat data paket wisata (${res.status})`);
        }
        const csvText = await res.text();
        const parsed = Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          dynamicTyping: true,
        });

        if (parsed.errors && parsed.errors.length > 0 && parsed.data.length === 0) {
          throw new Error(parsed.errors[0].message);
        }

        const built = buildIRCorpus(parsed.data);
        if (!cancelled) {
          setCorpus(built);
          setLoadError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message || 'Gagal memuat daftar paket wisata');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadDataset();
    return () => {
      cancelled = true;
    };
  }, []);

  // Persist wishlist
  useEffect(() => {
    try {
      localStorage.setItem('nusatrip_wishlist', JSON.stringify(Array.from(wishlist)));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  const toggleWishlist = (docId) => {
    setWishlist((prev) => {
      const next = new Set(prev);
      if (next.has(docId)) next.delete(docId);
      else next.add(docId);
      return next;
    });
  };

  // Live Google-style autocomplete suggestions
  const autocompleteSuggestions = useMemo(() => {
    if (!corpus || query.trim().length < 2) return [];
    return getAutocompleteSuggestions(corpus, query, 6);
  }, [corpus, query]);

  // Smart IR Search (Ranked + Tolerant Retrieval / Typo Correction)
  const searchState = useMemo(() => {
    if (!corpus) {
      return {
        items: [],
        isSearchActive: false,
        ragSummary: null,
        didYouMean: null,
        alternateSuggestions: [],
        usedCorrectedQuery: false,
      };
    }

    const trimmedQuery = query.trim();
    const isSearchActive = trimmedQuery.length > 0;

    let baseResults;
    let smartMeta = {
      didYouMean: null,
      alternateSuggestions: [],
      usedCorrectedQuery: false,
      effectiveQuery: trimmedQuery,
      booleanError: null,
    };

    if (isSearchActive) {
      const out = searchSmartIR(corpus, trimmedQuery);
      baseResults = out.results;
      smartMeta = out;
    } else {
      baseResults = corpus.documents.map((doc) => ({
        doc,
        score: null,
        matchType: 'browse',
        breakdown: null,
      }));
    }

    // Filter Kota, Kategori Tema, dan Jumlah Destinasi
    const filtered = baseResults.filter((item) => {
      if (selectedCity !== 'Semua Kota' && item.doc.city !== selectedCity) {
        return false;
      }
      if (selectedCategory !== 'Semua' && !item.doc.themes.includes(selectedCategory)) {
        return false;
      }
      if (stopFilter !== 'all' && item.doc.stopCount !== Number(stopFilter)) {
        return false;
      }
      return true;
    });

    const ragSummary = isSearchActive
      ? generateGroundedRAGSummary({
          query: smartMeta.effectiveQuery || trimmedQuery,
          mode: 'ranked',
          results: filtered,
          topK: 3,
          error: smartMeta.booleanError,
        })
      : null;

    return {
      items: filtered,
      isSearchActive,
      ragSummary,
      didYouMean: smartMeta.didYouMean,
      alternateSuggestions: smartMeta.alternateSuggestions,
      usedCorrectedQuery: smartMeta.usedCorrectedQuery,
    };
  }, [corpus, query, selectedCity, selectedCategory, stopFilter]);

  const savedItems = useMemo(() => {
    if (!corpus) return [];
    return corpus.documents
      .filter((doc) => wishlist.has(doc.docId))
      .map((doc) => ({
        doc,
        score: null,
        matchType: 'browse',
        breakdown: null,
      }));
  }, [corpus, wishlist]);

  const handleOpenPackageById = (docId) => {
    if (!corpus) return;
    const found = searchState.items.find((item) => item.doc.docId === docId);
    if (found) {
      setModalItem(found);
      return;
    }
    const doc = corpus.docMap.get(docId);
    if (doc) {
      setModalItem({ doc, score: null, matchType: 'browse', breakdown: null });
    }
  };

  const handleResetFilters = () => {
    setSelectedCity('Semua Kota');
    setSelectedCategory('Semua');
    setStopFilter('all');
    setQuery('');
    setSearchHint('');
    setSearchRunKey((k) => k + 1);
  };

  const applyQuickTag = (tag) => {
    setQuery(tag);
    setSearchHint('');
    setActiveTab('explore');
    setSearchRunKey((k) => k + 1);
  };

  const handleSubmitSearch = () => {
    const trimmed = query.trim();
    if (!trimmed && selectedCity === 'Semua Kota' && selectedCategory === 'Semua' && stopFilter === 'all') {
      setSearchHint('Ketik destinasi wisata (misal: pantai, candi, kuliner) atau pilih kota tujuan.');
      return;
    }
    setSearchHint('');
    setSearchRunKey((k) => k + 1);
    resultsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectCityFromShowcase = (city) => {
    setSelectedCity(city);
    setActiveTab('explore');
    setSearchRunKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-white text-[#222222] flex flex-col">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        wishlistCount={wishlist.size}
        totalPackages={corpus?.N || 100}
      />

      {/* Loading State */}
      {loading && (
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="h-16 max-w-[920px] mx-auto rounded-full bg-[#f7f7f7] animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-80 rounded-[14px] bg-[#f7f7f7] border border-[#ebebeb] animate-pulse"
              />
            ))}
          </div>
        </main>
      )}

      {/* Error State */}
      {!loading && loadError && (
        <main className="flex-1 max-w-[680px] mx-auto px-4 py-16 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-rose-50 text-[#ff385c] mx-auto flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h1 className="text-[20px] font-bold text-[#222222]">Gagal Memuat Data Wisata</h1>
          <p className="text-[14px] text-[#6a6a6a]">{loadError}</p>
        </main>
      )}

      {/* Main Content */}
      {!loading && !loadError && corpus && (
        <main className="flex-1">
          {activeTab === 'explore' && (
            <div className="animate-fadeInUp">
              {/* Hero Search Section */}
              <section className="pt-6 pb-5 px-4 sm:px-6 lg:px-8 bg-white">
                <SearchBar
                  selectedCity={selectedCity}
                  onCityChange={(city) => {
                    setSelectedCity(city);
                    setSearchHint('');
                    setSearchRunKey((k) => k + 1);
                  }}
                  query={query}
                  onQueryChange={(val) => {
                    setQuery(val);
                    if (searchHint) setSearchHint('');
                  }}
                  stopFilter={stopFilter}
                  onStopFilterChange={(val) => {
                    setStopFilter(val);
                    setSearchHint('');
                    setSearchRunKey((k) => k + 1);
                  }}
                  suggestions={autocompleteSuggestions}
                  onSelectSuggestion={(text) => {
                    setQuery(text);
                    setSearchHint('');
                    setSearchRunKey((k) => k + 1);
                    resultsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  onSubmitSearch={handleSubmitSearch}
                  onClearQuery={() => {
                    setQuery('');
                    setSearchHint('');
                    setSearchRunKey((k) => k + 1);
                  }}
                  searchHint={searchHint}
                />

                {/* Popular Travel Tags */}
                <div className="max-w-[920px] mx-auto mt-3.5 flex items-center justify-center flex-wrap gap-2">
                  <span className="text-[12px] text-[#6a6a6a] font-medium flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#ff385c]" />
                    Populer:
                  </span>
                  {POPULAR_SEARCH_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => applyQuickTag(tag)}
                      className={`px-3 py-1 rounded-full text-[12px] font-medium border transition-all duration-150 cursor-pointer ${
                        query.toLowerCase() === tag.toLowerCase()
                          ? 'bg-[#222222] text-white border-[#222222]'
                          : 'bg-[#f7f7f7] text-[#3f3f3f] border-[#ebebeb] hover:border-[#dddddd] hover:bg-white'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </section>

              {/* Category Strip */}
              <CategoryStrip
                selectedCategory={selectedCategory}
                onCategoryChange={(cat) => {
                  setSelectedCategory(cat);
                  setSearchHint('');
                  setSearchRunKey((k) => k + 1);
                }}
              />

              {/* Results Container */}
              <section
                ref={resultsSectionRef}
                id="results-section"
                className="scroll-mt-24 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-7"
              >
                {/* Google-style Typo Suggestion + Smart Travel Recommendation */}
                {searchState.isSearchActive && (
                  <RagInsightBanner
                    summary={searchState.ragSummary}
                    didYouMean={searchState.didYouMean}
                    originalQuery={query.trim()}
                    usedCorrectedQuery={searchState.usedCorrectedQuery}
                    alternateSuggestions={searchState.alternateSuggestions}
                    onApplyDidYouMean={(corrected) => {
                      setQuery(corrected);
                      setSearchRunKey((k) => k + 1);
                    }}
                    onSelectPackage={handleOpenPackageById}
                  />
                )}

                {/* Result Count & Active Filter Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                  <h2 className="text-[17px] font-bold text-[#222222]">
                    {searchState.isSearchActive
                      ? `Ditemukan ${searchState.items.length} Paket Wisata`
                      : selectedCity !== 'Semua Kota'
                      ? `Paket Wisata di ${selectedCity} (${searchState.items.length})`
                      : `Pilihan Paket Wisata Indonesia (${searchState.items.length})`}
                  </h2>

                  {(selectedCity !== 'Semua Kota' ||
                    selectedCategory !== 'Semua' ||
                    stopFilter !== 'all' ||
                    query !== '') && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#ff385c] hover:underline cursor-pointer self-start sm:self-auto"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Reset Filter
                    </button>
                  )}
                </div>

                {/* Package Grid */}
                {searchState.items.length === 0 ? (
                  <div className="py-16 px-4 rounded-[18px] bg-[#f7f7f7] border border-[#ebebeb] text-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-white border border-[#dddddd] mx-auto flex items-center justify-center text-[#6a6a6a]">
                      <Compass className="w-6 h-6" />
                    </div>
                    <h3 className="text-[17px] font-bold text-[#222222]">
                      Belum ada paket wisata yang cocok
                    </h3>
                    <p className="text-[14px] text-[#6a6a6a] max-w-md mx-auto">
                      Coba ubah kota tujuan, jumlah rute, atau kata kunci pencarian Anda.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-2 px-5 py-2.5 rounded-lg bg-[#222222] text-white text-[13px] font-semibold hover:bg-black transition-colors cursor-pointer"
                    >
                      Tampilkan Semua Paket
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {searchState.items.map((item, idx) => (
                      <PackageCard
                        key={`${item.doc.docId}-${searchRunKey}`}
                        doc={item.doc}
                        score={item.score}
                        matchType={item.matchType}
                        breakdown={item.breakdown}
                        isWishlisted={wishlist.has(item.doc.docId)}
                        onToggleWishlist={toggleWishlist}
                        onOpenDetail={setModalItem}
                        index={idx}
                      />
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {activeTab === 'cities' && (
            <PopularCitiesView
              corpus={corpus}
              onSelectCity={handleSelectCityFromShowcase}
            />
          )}

          {activeTab === 'saved' && (
            <div className="animate-fadeInUp max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
              <div className="border-b border-[#ebebeb] pb-5 flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-[24px] font-bold text-[#222222]">
                    Paket Wisata Favorit ({savedItems.length})
                  </h1>
                  <p className="text-[14px] text-[#6a6a6a] mt-1">
                    Simpan rute perjalanan favorit Anda untuk dibandingkan dan direncanakan kapan saja.
                  </p>
                </div>
              </div>

              {savedItems.length === 0 ? (
                <div className="py-16 px-4 rounded-[18px] bg-[#f7f7f7] border border-[#ebebeb] text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-white border border-[#dddddd] mx-auto flex items-center justify-center text-[#ff385c]">
                    <Heart className="w-6 h-6" />
                  </div>
                  <h2 className="text-[17px] font-bold text-[#222222]">
                    Belum ada paket yang disimpan
                  </h2>
                  <p className="text-[14px] text-[#6a6a6a] max-w-md mx-auto">
                    Klik ikon hati pada kartu paket wisata untuk menyimpannya ke daftar favorit Anda.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('explore')}
                    className="mt-2 px-5 py-2.5 rounded-lg bg-[#ff385c] text-white text-[13px] font-semibold hover:bg-[#e00b41] transition-colors cursor-pointer"
                  >
                    Jelajahi Paket Wisata
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {savedItems.map((item, idx) => (
                    <PackageCard
                      key={`saved-${item.doc.docId}`}
                      doc={item.doc}
                      score={null}
                      matchType="browse"
                      breakdown={null}
                      isWishlisted={true}
                      onToggleWishlist={toggleWishlist}
                      onOpenDetail={setModalItem}
                      index={idx}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {/* Footer */}
      <footer className="border-t border-[#ebebeb] bg-[#f7f7f7] py-6 mt-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#6a6a6a]">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#ff385c]">NusaTrip</span>
            <span>·</span>
            <span>Kurasi Rute & Paket Wisata Pilihan di Indonesia</span>
          </div>
          <div>
            Jakarta · Yogyakarta · Bandung · Semarang · Surabaya
          </div>
        </div>
      </footer>

      {/* Modal Detail Paket */}
      {modalItem && (
        <PackageDetailModal
          item={modalItem}
          isWishlisted={wishlist.has(modalItem.doc.docId)}
          onToggleWishlist={toggleWishlist}
          onClose={() => setModalItem(null)}
        />
      )}
    </div>
  );
}

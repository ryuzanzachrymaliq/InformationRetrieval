import { useMemo, useState } from 'react';
import {
  Wand2,
  Database,
  TrendingDown,
  Search,
  ArrowRight,
  Sparkles,
  FileText,
} from 'lucide-react';
import { preprocessWithTrace } from '../utils/irEngine';

const SAMPLE_TEST_TEXT =
  '<b>Wisata Pantai</b> dan Museum bersejarah yang sangat indah di Yogyakarta! https://nusatrip.id — Kunjungan Perpustakaan, Perjuangan & Kesehatan 2026';

export default function IRLabView({ corpus, onOpenPackageById }) {
  const [inputMode, setInputMode] = useState('package'); // 'package' | 'custom'
  const [selectedDocId, setSelectedDocId] = useState(1);
  const [customText, setCustomText] = useState(SAMPLE_TEST_TEXT);

  const [indexSearch, setIndexSearch] = useState('');
  const [zipfLimit, setZipfLimit] = useState(20);

  const activeDoc = corpus?.docMap.get(Number(selectedDocId));
  const activeTrace = useMemo(() => {
    if (inputMode === 'package' && activeDoc) {
      return activeDoc.trace;
    }
    return preprocessWithTrace(customText);
  }, [inputMode, activeDoc, customText]);

  const filteredIndex = useMemo(() => {
    if (!corpus) return [];
    const q = indexSearch.trim().toLowerCase();
    if (!q) return corpus.invertedIndexList.slice(0, 60);
    return corpus.invertedIndexList.filter((item) => item.term.includes(q)).slice(0, 80);
  }, [corpus, indexSearch]);

  const topZipf = useMemo(() => {
    if (!corpus) return [];
    return corpus.zipfTable.slice(0, zipfLimit);
  }, [corpus, zipfLimit]);

  const maxZipfFreq = topZipf.length > 0 ? topZipf[0].freq : 1;

  if (!corpus) return null;

  return (
    <div className="animate-fadeInUp max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#ebebeb] pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#ff385c] bg-[#ff385c]/10 px-3 py-1 rounded-full mb-2">
            <Wand2 className="w-3.5 h-3.5" />
            Laboratorium Information Retrieval
          </span>
          <h1 className="text-[24px] sm:text-[28px] font-bold text-[#222222] tracking-tight">
            IR Lab: Preprocessing, Inverted Index & Hukum Zipf
          </h1>
          <p className="text-[14px] text-[#6a6a6a] mt-1 max-w-2xl">
            Inspeksi transparan seluruh pipeline pemrosesan teks Bahasa Indonesia (identik untuk dokumen dan kueri), struktur Inverted Term-Document Index, serta distribusi Hukum Zipf pada korpus {corpus.N} paket wisata.
          </p>
        </div>

        {/* Corpus KPI Chips */}
        <div className="flex flex-wrap gap-2.5">
          <div className="px-3.5 py-2 rounded-xl bg-[#f7f7f7] border border-[#ebebeb]">
            <span className="block text-[10px] font-bold uppercase text-[#6a6a6a]">Dokumen (N)</span>
            <span className="text-[16px] font-bold text-[#222222] tabular-nums">{corpus.N}</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-[#f7f7f7] border border-[#ebebeb]">
            <span className="block text-[10px] font-bold uppercase text-[#6a6a6a]">Vocabulary |V|</span>
            <span className="text-[16px] font-bold text-[#222222] tabular-nums">{corpus.vocabSize}</span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-[#f7f7f7] border border-[#ebebeb]">
            <span className="block text-[10px] font-bold uppercase text-[#6a6a6a]">Total Token</span>
            <span className="text-[16px] font-bold text-[#222222] tabular-nums">{corpus.totalTokenCount}</span>
          </div>
        </div>
      </div>

      {/* SECTION 1: 5-Stage Text Preprocessing Inspector */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-[18px] font-bold text-[#222222] flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#ff385c]" />
            1. Inspektor Pipeline Preprocessing (5 Tahap)
          </h2>

          <div className="flex items-center gap-2 bg-[#f7f7f7] p-1 rounded-full border border-[#ebebeb]">
            <button
              type="button"
              onClick={() => setInputMode('package')}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all duration-200 cursor-pointer ${
                inputMode === 'package'
                  ? 'bg-[#222222] text-white shadow-xs'
                  : 'text-[#6a6a6a] hover:text-[#222222]'
              }`}
            >
              Dari Dokumen Korpus
            </button>
            <button
              type="button"
              onClick={() => setInputMode('custom')}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all duration-200 cursor-pointer ${
                inputMode === 'custom'
                  ? 'bg-[#222222] text-white shadow-xs'
                  : 'text-[#6a6a6a] hover:text-[#222222]'
              }`}
            >
              Input Teks Bebas
            </button>
          </div>
        </div>

        {/* Input Selector / Textarea */}
        <div className="p-4 rounded-[14px] bg-[#f7f7f7] border border-[#ebebeb]">
          {inputMode === 'package' ? (
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <label htmlFor="lab-doc-select" className="text-[13px] font-semibold text-[#222222] shrink-0">
                Pilih Dokumen Paket:
              </label>
              <select
                id="lab-doc-select"
                value={selectedDocId}
                onChange={(e) => setSelectedDocId(Number(e.target.value))}
                className="flex-1 bg-white border border-[#dddddd] rounded-lg px-3 py-2 text-[13px] font-medium text-[#222222] focus:outline-none focus:border-[#222222]"
              >
                {corpus.documents.map((d) => (
                  <option key={d.docId} value={d.docId}>
                    Package #{d.docId} ({d.city}) — {d.places.slice(0, 3).join(', ')}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="lab-custom-text" className="text-[13px] font-semibold text-[#222222]">
                  Masukkan Teks Uji (mendukung HTML, URL, angka, imbuhan Bahasa Indonesia):
                </label>
                <button
                  type="button"
                  onClick={() => setCustomText(SAMPLE_TEST_TEXT)}
                  className="text-[12px] font-semibold text-[#ff385c] hover:underline cursor-pointer"
                >
                  Isi Contoh Uji
                </button>
              </div>
              <textarea
                id="lab-custom-text"
                rows={2}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                className="w-full bg-white border border-[#dddddd] rounded-lg p-3 text-[13px] text-[#222222] focus:outline-none focus:border-[#222222]"
                placeholder="Ketik kalimat atau query wisata Bahasa Indonesia..."
              />
            </div>
          )}
        </div>

        {/* 5 Step Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Step 1 */}
          <div className="p-4 rounded-[14px] bg-white border border-[#ebebeb] hover:border-[#dddddd] transition-colors duration-200 flex flex-col gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff385c]">
              Step 1 · Case Folding
            </span>
            <p className="text-[12px] text-[#6a6a6a]">Ubah seluruh huruf menjadi huruf kecil.</p>
            <div className="mt-1 p-2.5 rounded-lg bg-[#f7f7f7] text-[12px] text-[#222222] font-mono break-words max-h-36 overflow-y-auto">
              {activeTrace.caseFolded || '—'}
            </div>
          </div>

          {/* Step 2 */}
          <div className="p-4 rounded-[14px] bg-white border border-[#ebebeb] hover:border-[#dddddd] transition-colors duration-200 flex flex-col gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff385c]">
              Step 2 · Cleaning
            </span>
            <p className="text-[12px] text-[#6a6a6a]">Hapus HTML, URL, angka & tanda baca.</p>
            <div className="mt-1 p-2.5 rounded-lg bg-[#f7f7f7] text-[12px] text-[#222222] font-mono break-words max-h-36 overflow-y-auto">
              {activeTrace.cleaned || '—'}
            </div>
          </div>

          {/* Step 3 */}
          <div className="p-4 rounded-[14px] bg-white border border-[#ebebeb] hover:border-[#dddddd] transition-colors duration-200 flex flex-col gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff385c]">
              Step 3 · Tokenization
            </span>
            <p className="text-[12px] text-[#6a6a6a]">
              Pecah menjadi {activeTrace.tokens.length} token kata.
            </p>
            <div className="mt-1 flex flex-wrap gap-1.5 max-h-36 overflow-y-auto content-start">
              {activeTrace.tokens.map((t, idx) => (
                <span
                  key={`${t}-${idx}`}
                  className="px-2 py-0.5 rounded-md bg-[#f7f7f7] border border-[#ebebeb] text-[11px] font-medium text-[#222222]"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Step 4 */}
          <div className="p-4 rounded-[14px] bg-white border border-[#ebebeb] hover:border-[#dddddd] transition-colors duration-200 flex flex-col gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff385c]">
              Step 4 · Stop Word Removal
            </span>
            <p className="text-[12px] text-[#6a6a6a]">
              Buang {activeTrace.removedStopwords.length} stopword, sisa {activeTrace.withoutStopwords.length}.
            </p>
            <div className="mt-1 space-y-2 max-h-36 overflow-y-auto">
              <div className="flex flex-wrap gap-1">
                {activeTrace.withoutStopwords.map((t, idx) => (
                  <span
                    key={`keep-${t}-${idx}`}
                    className="px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-medium text-emerald-800"
                  >
                    {t}
                  </span>
                ))}
              </div>
              {activeTrace.removedStopwords.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1 border-t border-[#ebebeb]">
                  {activeTrace.removedStopwords.map((sw, idx) => (
                    <span
                      key={`sw-${sw}-${idx}`}
                      className="px-1.5 py-0.5 rounded bg-rose-50 text-[10px] line-through text-rose-600"
                    >
                      {sw}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Step 5 */}
          <div className="p-4 rounded-[14px] bg-white border border-[#ebebeb] hover:border-[#dddddd] transition-colors duration-200 flex flex-col gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff385c]">
              Step 5 · Stemming (Sastrawi)
            </span>
            <p className="text-[12px] text-[#6a6a6a]">
              Kembalikan kata berimbuhan ke kata dasar.
            </p>
            <div className="mt-1 flex flex-wrap gap-1.5 max-h-36 overflow-y-auto content-start">
              {activeTrace.stemPairs.map((pair, idx) => (
                <span
                  key={`stem-${pair.before}-${idx}`}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                    pair.changed
                      ? 'bg-[#ff385c]/10 border-[#ff385c]/30 text-[#ff385c]'
                      : 'bg-[#f7f7f7] border-[#ebebeb] text-[#222222]'
                  }`}
                >
                  {pair.changed ? (
                    <>
                      <span className="opacity-70 line-through">{pair.before}</span>
                      <ArrowRight className="w-2.5 h-2.5" />
                      <span className="font-bold">{pair.after}</span>
                    </>
                  ) : (
                    <span>{pair.after}</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 & 3: Inverted Index & Zipf's Law Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
        {/* Inverted Index Explorer */}
        <section className="lg:col-span-6 bg-white rounded-[14px] border border-[#ebebeb] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-[17px] font-bold text-[#222222] flex items-center gap-2">
                <Database className="w-4 h-4 text-[#ff385c]" />
                2. Inverted Term-Document Index
              </h2>
              <p className="text-[12px] text-[#6a6a6a] mt-0.5">
                Klik badge Package ID untuk menginspeksi dokumen dan bobotnya.
              </p>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#6a6a6a] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={indexSearch}
              onChange={(e) => setIndexSearch(e.target.value)}
              placeholder="Filter term di Inverted Index... (misal: pantai, museum, candi)"
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#f7f7f7] border border-[#dddddd] text-[13px] text-[#222222] focus:outline-none focus:bg-white focus:border-[#222222] transition-colors"
            />
          </div>

          <div className="overflow-y-auto max-h-[440px] rounded-xl border border-[#ebebeb] divide-y divide-[#ebebeb]">
            {filteredIndex.length === 0 ? (
              <div className="p-6 text-center text-[13px] text-[#6a6a6a]">
                Term tidak ditemukan di Inverted Index.
              </div>
            ) : (
              filteredIndex.map((entry) => (
                <div
                  key={entry.term}
                  className="p-3 hover:bg-[#f7f7f7] transition-colors duration-150 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[14px] text-[#222222]">
                        {entry.term}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#f2f2f2] text-[#3f3f3f] font-medium tabular-nums">
                        DF: {entry.df}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#f2f2f2] text-[#3f3f3f] font-medium tabular-nums">
                        IDF: {entry.idf.toFixed(2)}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#6a6a6a] tabular-nums">
                      Total TF: {entry.totalFreq}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {entry.docIds.slice(0, 14).map((docId) => (
                      <button
                        key={`${entry.term}-${docId}`}
                        type="button"
                        onClick={() => onOpenPackageById(docId)}
                        className="px-2 py-0.5 rounded-full bg-white border border-[#dddddd] text-[11px] font-semibold text-[#222222] hover:bg-[#ff385c] hover:text-white hover:border-[#ff385c] transition-all duration-150 cursor-pointer"
                      >
                        #{docId}
                      </button>
                    ))}
                    {entry.docIds.length > 14 && (
                      <span className="px-2 py-0.5 text-[11px] text-[#6a6a6a]">
                        +{entry.docIds.length - 14} lainnya
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Zipf's Law Visualizer & Table */}
        <section className="lg:col-span-6 bg-white rounded-[14px] border border-[#ebebeb] p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h2 className="text-[17px] font-bold text-[#222222] flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-[#ff385c]" />
                3. Statistik Korpus & Hukum Zipf
              </h2>
              <p className="text-[12px] text-[#6a6a6a] mt-0.5">
                Kurva distribusi frekuensi term (k = freq × rank) dibanding kurva ideal Zipf.
              </p>
            </div>
            <select
              value={zipfLimit}
              onChange={(e) => setZipfLimit(Number(e.target.value))}
              className="px-2.5 py-1.5 rounded-lg border border-[#dddddd] text-[12px] font-medium text-[#222222] bg-white"
            >
              <option value={15}>Top 15 Terms</option>
              <option value={20}>Top 20 Terms</option>
              <option value={30}>Top 30 Terms</option>
              <option value={50}>Top 50 Terms</option>
            </select>
          </div>

          {/* Interactive Bar Chart */}
          <div className="p-4 rounded-xl bg-[#f7f7f7] border border-[#ebebeb] space-y-2">
            <div className="flex items-center justify-between text-[11px] text-[#6a6a6a] mb-1">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#ff385c] inline-block" />
                Frekuensi Aktual
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#222222]/25 inline-block" />
                Estimasi Ideal Zipf (f₁ / rank)
              </span>
            </div>

            <div className="space-y-1.5 max-h-[210px] overflow-y-auto pr-1">
              {topZipf.slice(0, 15).map((row) => {
                const actualPct = (row.freq / maxZipfFreq) * 100;
                const idealPct = Math.min(100, (row.idealZipfFreq / maxZipfFreq) * 100);
                return (
                  <div key={row.term} className="group flex items-center gap-2.5 text-[12px]">
                    <span className="w-6 text-right font-mono text-[11px] text-[#6a6a6a] tabular-nums">
                      #{row.rank}
                    </span>
                    <span className="w-24 truncate font-semibold text-[#222222]">
                      {row.term}
                    </span>
                    <div className="flex-1 h-4 bg-white rounded-full overflow-hidden relative border border-[#ebebeb]">
                      {/* Ideal Zipf Bar */}
                      <div
                        className="absolute inset-y-0 left-0 bg-[#222222]/15 rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${idealPct}%` }}
                      />
                      {/* Actual Bar */}
                      <div
                        className="absolute inset-y-0 left-0 bg-[#ff385c] group-hover:bg-[#e00b41] rounded-full transition-all duration-500 ease-out"
                        style={{ width: `${actualPct}%` }}
                      />
                    </div>
                    <span className="w-16 text-right font-mono text-[11px] font-semibold text-[#222222] tabular-nums">
                      {row.freq}×
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Zipf Data Table */}
          <div className="overflow-y-auto max-h-[210px] rounded-xl border border-[#ebebeb]">
            <table className="w-full text-left border-collapse text-[12px]">
              <thead className="sticky top-0 bg-[#f7f7f7] border-b border-[#ebebeb] text-[11px] font-bold uppercase tracking-wider text-[#6a6a6a]">
                <tr>
                  <th className="py-2 px-3">Rank</th>
                  <th className="py-2 px-3">Term</th>
                  <th className="py-2 px-3 text-right">Freq</th>
                  <th className="py-2 px-3 text-right">DF</th>
                  <th className="py-2 px-3 text-right">Zipf k (freq×rank)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebebeb]">
                {topZipf.map((row) => (
                  <tr key={row.term} className="hover:bg-[#f7f7f7] transition-colors">
                    <td className="py-2 px-3 font-mono text-[#6a6a6a] tabular-nums">#{row.rank}</td>
                    <td className="py-2 px-3 font-semibold text-[#222222]">{row.term}</td>
                    <td className="py-2 px-3 text-right tabular-nums">{row.freq}</td>
                    <td className="py-2 px-3 text-right tabular-nums text-[#6a6a6a]">{row.df}</td>
                    <td className="py-2 px-3 text-right font-mono font-semibold text-[#ff385c] tabular-nums">
                      {row.zipfK}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}

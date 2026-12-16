import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CheckSquare,
  Square,
  Plus,
  Trash2,
  Award,
  Search,
  Info,
} from 'lucide-react';
import {
  searchRankedTFIDF,
  searchBoolean,
  computeIRMetrics,
  computeMAP,
} from '../utils/irEngine';

const PRESET_QUERIES = [
  'pantai',
  'museum sejarah',
  'taman keluarga',
  'candi',
  'gunung curug',
];

export default function EvaluationView({ corpus, onOpenPackageById }) {
  const [evalQuery, setEvalQuery] = useState('pantai');
  const [evalMode, setEvalMode] = useState('ranked');
  const [topK, setTopK] = useState(5);

  // Set docId yang ditandai relevan oleh pengguna
  const [relevantSet, setRelevantSet] = useState(() => new Set());
  const [customTotalR, setCustomTotalR] = useState('');

  // Daftar kueri benchmark yang disimpan untuk menghitung MAP
  const [benchmarkList, setBenchmarkList] = useState([]);

  const searchOutput = useMemo(() => {
    if (!corpus || !evalQuery.trim()) return { results: [] };
    return evalMode === 'boolean'
      ? searchBoolean(corpus, evalQuery)
      : searchRankedTFIDF(corpus, evalQuery);
  }, [corpus, evalQuery, evalMode]);

  const retrievedDocIds = useMemo(
    () => searchOutput.results.map((r) => r.doc.docId),
    [searchOutput]
  );

  // Otomatis inisialisasi contoh Relevance Judgment pada Top-k saat query berubah
  // (memilih hasil dengan skor tertinggi/cocok sebagai baseline yang tetap bebas diubah user)
  useEffect(() => {
    const initialRel = new Set();
    const slice = searchOutput.results.slice(0, topK);
    slice.forEach((item, idx) => {
      if (evalMode === 'boolean' || idx < Math.max(2, Math.ceil(topK * 0.6))) {
        initialRel.add(item.doc.docId);
      }
    });
    setRelevantSet(initialRel);
    setCustomTotalR('');
  }, [evalQuery, evalMode, topK, searchOutput]);

  const toggleRelevant = (docId) => {
    setRelevantSet((prev) => {
      const next = new Set(prev);
      if (next.has(docId)) next.delete(docId);
      else next.add(docId);
      return next;
    });
  };

  const parsedOverrideR =
    customTotalR !== '' && !Number.isNaN(Number(customTotalR))
      ? Number(customTotalR)
      : null;

  const metrics = useMemo(
    () =>
      computeIRMetrics({
        retrievedDocIds,
        relevantDocIds: relevantSet,
        k: topK,
        totalRelevantOverride: parsedOverrideR,
      }),
    [retrievedDocIds, relevantSet, topK, parsedOverrideR]
  );

  const mapScore = useMemo(() => computeMAP(benchmarkList), [benchmarkList]);

  const handleSaveToBenchmark = () => {
    if (!evalQuery.trim() || retrievedDocIds.length === 0) return;
    setBenchmarkList((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        query: evalQuery.trim(),
        mode: evalMode,
        k: metrics.k,
        tp: metrics.tp,
        R: metrics.R,
        precision: metrics.precision,
        recall: metrics.recall,
        f1: metrics.f1,
        ap: metrics.ap,
      },
    ]);
  };

  if (!corpus) return null;

  const topResults = searchOutput.results.slice(0, topK);

  return (
    <div className="animate-fadeInUp max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-[#ebebeb] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#ff385c] bg-[#ff385c]/10 px-3 py-1 rounded-full mb-2">
            <BarChart3 className="w-3.5 h-3.5" />
            Evaluasi Efektivitas Sistem IR
          </span>
          <h1 className="text-[24px] sm:text-[28px] font-bold text-[#222222] tracking-tight">
            Simulasi Relevance Judgment & Metrik IR
          </h1>
          <p className="text-[14px] text-[#6a6a6a] mt-1 max-w-2xl">
            Tandai dokumen yang relevan pada peringkat Top-k untuk menghitung{' '}
            <strong className="text-[#222222]">Precision@k</strong>,{' '}
            <strong className="text-[#222222]">Recall@k</strong>,{' '}
            <strong className="text-[#222222]">F1-Score</strong>,{' '}
            <strong className="text-[#222222]">Average Precision (AP)</strong>, dan{' '}
            <strong className="text-[#222222]">MAP</strong>.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveToBenchmark}
          disabled={retrievedDocIds.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#ff385c] hover:bg-[#e00b41] disabled:opacity-40 text-white text-[13px] font-semibold shadow-sm hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Simpan Query ke Benchmark MAP
        </button>
      </div>

      {/* Controls */}
      <div className="p-4 sm:p-5 rounded-[14px] bg-[#f7f7f7] border border-[#ebebeb] space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6a6a6a] mb-1">
              Query Uji Evaluasi
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#6a6a6a] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={evalQuery}
                onChange={(e) => setEvalQuery(e.target.value)}
                placeholder="Ketik kueri uji..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[#dddddd] text-[14px] text-[#222222] focus:outline-none focus:border-[#222222]"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6a6a6a] mb-1">
              Mode
            </label>
            <select
              value={evalMode}
              onChange={(e) => setEvalMode(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#dddddd] text-[13px] font-medium text-[#222222]"
            >
              <option value="ranked">Ranked TF-IDF</option>
              <option value="boolean">Boolean</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6a6a6a] mb-1">
              Cutoff Top-k
            </label>
            <select
              value={topK}
              onChange={(e) => setTopK(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#dddddd] text-[13px] font-medium text-[#222222]"
            >
              {[3, 5, 8, 10, 15].map((n) => (
                <option key={n} value={n}>
                  Top-{n}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6a6a6a] mb-1">
              Total Relevan (R)
            </label>
            <input
              type="number"
              min={metrics.tp}
              max={corpus.N}
              value={customTotalR}
              onChange={(e) => setCustomTotalR(e.target.value)}
              placeholder={`Auto (${relevantSet.size})`}
              className="w-full px-3 py-2 rounded-lg bg-white border border-[#dddddd] text-[13px] text-[#222222] focus:outline-none focus:border-[#222222]"
            />
          </div>
        </div>

        {/* Preset Queries */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[12px] font-medium text-[#6a6a6a]">Preset cepat:</span>
          {PRESET_QUERIES.map((pq) => (
            <button
              key={pq}
              type="button"
              onClick={() => setEvalQuery(pq)}
              className={`px-3 py-1 rounded-full text-[12px] font-medium border transition-all duration-150 cursor-pointer ${
                evalQuery === pq
                  ? 'bg-[#222222] text-white border-[#222222]'
                  : 'bg-white text-[#3f3f3f] border-[#dddddd] hover:border-[#222222]'
              }`}
            >
              {pq}
            </button>
          ))}
        </div>
      </div>

      {/* Live Metric Score Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: `Precision@${metrics.k}`,
            value: metrics.precision,
            formula: `TP / k = ${metrics.tp} / ${metrics.k}`,
            accent: 'bg-[#ff385c]',
          },
          {
            label: `Recall@${metrics.k}`,
            value: metrics.recall,
            formula: `TP / R = ${metrics.tp} / ${metrics.R || 0}`,
            accent: 'bg-[#222222]',
          },
          {
            label: 'F1-Score',
            value: metrics.f1,
            formula: '2·P·R / (P + R)',
            accent: 'bg-emerald-600',
          },
          {
            label: 'Average Precision (AP)',
            value: metrics.ap,
            formula: '1/R · Σ P(r)',
            accent: 'bg-sky-600',
          },
        ].map((card) => (
          <div
            key={card.label}
            className="p-4 rounded-[14px] bg-white border border-[#ebebeb] shadow-[0_2px_8px_rgba(0,0,0,0.03)] space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-[#6a6a6a]">{card.label}</span>
              <span className="text-[11px] font-mono text-[#6a6a6a]">{card.formula}</span>
            </div>
            <div className="text-[26px] font-bold text-[#222222] tabular-nums">
              {(card.value * 100).toFixed(1)}%
              <span className="text-[13px] font-medium text-[#6a6a6a] ml-1.5">
                ({card.value.toFixed(4)})
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#f2f2f2] overflow-hidden">
              <div
                className={`h-full rounded-full ${card.accent} transition-all duration-500 ease-out`}
                style={{ width: `${Math.min(100, card.value * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Main Split: Relevance Judgment Checklist + MAP Benchmark */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Relevance Judgment Table */}
        <section className="lg:col-span-7 bg-white rounded-[14px] border border-[#ebebeb] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-bold text-[#222222]">
              Relevance Judgment pada Top-{metrics.k} Hasil
            </h2>
            <span className="text-[12px] text-[#6a6a6a]">
              Klik baris untuk ubah status relevan (TP)
            </span>
          </div>

          {topResults.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-[#f7f7f7] text-[13px] text-[#6a6a6a]">
              Tidak ada dokumen yang terambil untuk kueri ini.
            </div>
          ) : (
            <div className="divide-y divide-[#ebebeb] rounded-xl border border-[#ebebeb] overflow-hidden">
              {topResults.map((item, idx) => {
                const rank = idx + 1;
                const isRel = relevantSet.has(item.doc.docId);
                const precAtRank = metrics.rankTimeline[idx]?.precisionAtRank ?? 0;

                return (
                  <div
                    key={item.doc.docId}
                    onClick={() => toggleRelevant(item.doc.docId)}
                    className={`p-3.5 flex items-start gap-3 cursor-pointer transition-colors duration-150 ${
                      isRel
                        ? 'bg-emerald-50/50 hover:bg-emerald-50'
                        : 'bg-white hover:bg-[#f7f7f7]'
                    }`}
                  >
                    <button
                      type="button"
                      className="mt-0.5 text-[#222222] shrink-0 cursor-pointer"
                      aria-label="Toggle relevan"
                    >
                      {isRel ? (
                        <CheckSquare className="w-5 h-5 text-[#ff385c]" />
                      ) : (
                        <Square className="w-5 h-5 text-[#6a6a6a]" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#222222] text-white tabular-nums">
                            Rank #{rank}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenPackageById(item.doc.docId);
                            }}
                            className="text-[14px] font-semibold text-[#222222] hover:text-[#ff385c] hover:underline cursor-pointer"
                          >
                            Package #{item.doc.docId} · {item.doc.city}
                          </button>
                        </div>

                        <div className="flex items-center gap-2 text-[11px] font-mono">
                          {item.matchType === 'ranked' && (
                            <span className="text-[#6a6a6a]">
                              Cosine {item.score.toFixed(4)}
                            </span>
                          )}
                          <span
                            className={`px-2 py-0.5 rounded-full font-semibold ${
                              isRel
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-[#f2f2f2] text-[#6a6a6a]'
                            }`}
                          >
                            P@{rank}: {precAtRank.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      <p className="text-[12px] text-[#3f3f3f] mt-1 truncate">
                        {item.doc.places.join(' · ')}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* MAP Benchmark Panel */}
        <section className="lg:col-span-5 bg-white rounded-[14px] border border-[#ebebeb] p-5 space-y-4 flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[16px] font-bold text-[#222222] flex items-center gap-2">
              <Award className="w-4 h-4 text-[#ff385c]" />
              Benchmark MAP (Mean Average Precision)
            </h2>
            {benchmarkList.length > 0 && (
              <button
                type="button"
                onClick={() => setBenchmarkList([])}
                className="text-[12px] text-[#6a6a6a] hover:text-[#ff385c] cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          <div className="p-4 rounded-xl bg-[#222222] text-white flex items-center justify-between">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">
                Mean Average Precision ({benchmarkList.length} Query)
              </span>
              <p className="text-[28px] font-bold tabular-nums mt-0.5">
                {mapScore.toFixed(4)}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block px-3 py-1 rounded-full bg-[#ff385c] text-[12px] font-bold">
                {(mapScore * 100).toFixed(1)}%
              </span>
            </div>
          </div>

          {benchmarkList.length === 0 ? (
            <div className="flex-1 p-5 rounded-xl bg-[#f7f7f7] border border-dashed border-[#dddddd] flex items-start gap-3 text-[13px] text-[#6a6a6a]">
              <Info className="w-4 h-4 text-[#ff385c] shrink-0 mt-0.5" />
              <p>
                Belum ada kueri tersimpan. Evaluasi beberapa kueri di panel sebelah kiri lalu klik{' '}
                <strong className="text-[#222222]">"Simpan Query ke Benchmark MAP"</strong> untuk menghitung rata-rata AP lintas kueri.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#ebebeb] rounded-xl border border-[#ebebeb] overflow-y-auto max-h-[340px]">
              {benchmarkList.map((entry, idx) => (
                <div
                  key={entry.id}
                  className="p-3 flex items-center justify-between gap-2 hover:bg-[#f7f7f7] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-[#6a6a6a]">Q{idx + 1}</span>
                      <span className="text-[13px] font-semibold text-[#222222] truncate">
                        "{entry.query}"
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#f2f2f2] text-[#6a6a6a] uppercase">
                        {entry.mode}@{entry.k}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6a6a6a] mt-0.5 tabular-nums">
                      P: {entry.precision.toFixed(2)} · R: {entry.recall.toFixed(2)} · F1:{' '}
                      {entry.f1.toFixed(2)} · AP:{' '}
                      <strong className="text-[#ff385c]">{entry.ap.toFixed(4)}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setBenchmarkList((prev) => prev.filter((item) => item.id !== entry.id))
                    }
                    className="p-1.5 rounded-lg text-[#6a6a6a] hover:text-[#ff385c] hover:bg-rose-50 transition-colors cursor-pointer"
                    aria-label="Hapus dari benchmark"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

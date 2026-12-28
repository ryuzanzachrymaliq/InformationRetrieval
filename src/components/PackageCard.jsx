import { useState } from 'react';
import { Heart, MapPin, Sparkles, Clock } from 'lucide-react';
import { getCityThemeStyle, getThemeIcon } from '../utils/themeVisuals';

function getEstimatedDuration(stopCount) {
  if (stopCount >= 5) return 'Seharian penuh';
  if (stopCount === 4) return '± 6 jam';
  return '± 4 jam';
}

function getScoreBadgeStyle(score) {
  if (typeof score !== 'number' || Number.isNaN(score)) {
    return {
      container: 'bg-[#f7f7f7] text-[#6a6a6a] border-[#dddddd]',
      dot: 'bg-[#9ca3af]',
    };
  }
  if (score >= 0.75) {
    return {
      container: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-500',
    };
  }
  if (score >= 0.4) {
    return {
      container: 'bg-amber-50 text-amber-700 border-amber-200',
      dot: 'bg-amber-500',
    };
  }
  return {
    container: 'bg-slate-100 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  };
}

export default function PackageCard({
  doc,
  score,
  matchType,
  breakdown,
  isWishlisted,
  onToggleWishlist,
  onOpenDetail,
  index = 0,
}) {
  const [popping, setPopping] = useState(false);

  const cityStyle = getCityThemeStyle(doc.city);
  const ThemeIcon = getThemeIcon(doc.primaryTheme);
  const isPopularPick =
    doc.stopCount === 5 || (matchType === 'ranked' && typeof score === 'number' && score >= 0.45);
  const isActiveMatch = matchType === 'ranked' || matchType === 'boolean';
  const hasValidScore = typeof score === 'number' && !Number.isNaN(score);
  const rawTfIdf = breakdown?.dotProductRaw;
  const hasTfIdfScore = typeof rawTfIdf === 'number' && !Number.isNaN(rawTfIdf);
  const scoreBadgeStyle = getScoreBadgeStyle(score);

  const handleHeartClick = (e) => {
    e.stopPropagation();
    setPopping(true);
    onToggleWishlist(doc.docId);
    setTimeout(() => setPopping(false), 360);
  };

  return (
    <div
      style={{ animationDelay: `${Math.min(index, 11) * 35}ms` }}
      className="animate-fadeInUp flex"
    >
      <article
        onClick={() => onOpenDetail({ doc, score, matchType, breakdown })}
        className="group w-full bg-white rounded-[14px] border border-[#ebebeb] hover:border-[#dddddd] shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_30px_rgba(0,0,0,0.10)] hover:-translate-y-1.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden cursor-pointer flex flex-col"
      >
        {/* Visual Header */}
        <div
          className={`relative h-44 bg-gradient-to-br ${cityStyle.bg} overflow-hidden p-4 flex flex-col justify-between border-b border-[#ebebeb]/70`}
        >
          <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-white/40 pointer-events-none" />
          <div className="absolute right-6 top-10 w-16 h-16 rounded-full bg-white/30 pointer-events-none" />

          {/* Top row: Popular Badge + Wishlist Heart */}
          <div className="relative z-10 flex items-start justify-between gap-2">
            <div>
              {isPopularPick ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-[#222222] text-[11px] font-semibold shadow-xs border border-black/5">
                  <Sparkles className="w-3 h-3 text-[#ff385c]" />
                  Favorit Wisatawan
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/85 text-[#3f3f3f] text-[11px] font-medium border border-black/5">
                  {doc.primaryTheme}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleHeartClick}
              aria-label={isWishlisted ? 'Hapus dari favorit' : 'Simpan ke favorit'}
              className={`w-8 h-8 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-xs hover:scale-110 active:scale-90 transition-all duration-200 cursor-pointer ${
                popping ? 'animate-heartPop' : ''
              }`}
            >
              <Heart
                className={`w-4 h-4 transition-colors duration-200 ${
                  isWishlisted
                    ? 'fill-[#ff385c] text-[#ff385c]'
                    : 'text-[#222222] hover:text-[#ff385c]'
                }`}
              />
            </button>
          </div>

          {/* Center-Bottom Illustrated Theme Icon */}
          <div className="relative z-10 flex items-end justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-12 h-12 rounded-2xl ${cityStyle.accentBg} backdrop-blur-xs flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform duration-500 ease-out`}
              >
                <ThemeIcon className={`w-6 h-6 stroke-[1.75] ${cityStyle.iconColor}`} />
              </div>
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                  {doc.stopCount} Destinasi
                </span>
                <span className="block text-[15px] font-bold text-[#222222]">
                  {doc.city}
                </span>
              </div>
            </div>

            {isActiveMatch && (
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold shadow-xs ${
                  typeof score === 'number' && score >= 0.45
                    ? 'bg-[#ff385c] text-white'
                    : 'bg-[#222222] text-white'
                }`}
              >
                {typeof score === 'number' && score >= 0.45 ? 'Sangat Cocok' : 'Sesuai Pencarian'}
              </span>
            )}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-4 flex-1 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h3 className="text-[15px] font-semibold text-[#222222] group-hover:text-[#ff385c] transition-colors duration-200 truncate">
                Wisata {doc.city} #{doc.docId}
              </h3>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6a6a6a] shrink-0">
                <Clock className="w-3 h-3" />
                {getEstimatedDuration(doc.stopCount)}
              </span>
            </div>

            {isActiveMatch && (
              <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                <span
                  title={
                    hasValidScore
                      ? `Cosine Similarity: ${score.toFixed(2)}${hasTfIdfScore ? ` | TF-IDF: ${rawTfIdf.toFixed(2)}` : ''}`
                      : 'Skor relevansi tidak tersedia'
                  }
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${scoreBadgeStyle.container}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${scoreBadgeStyle.dot}`} />
                  {hasValidScore ? (
                    hasTfIdfScore ? (
                      <span>
                        TF-IDF: {rawTfIdf.toFixed(2)} | {Math.round(score * 100)}% Match
                      </span>
                    ) : (
                      <span>
                        Relevansi: {score.toFixed(2)} ({Math.round(score * 100)}%)
                      </span>
                    )
                  ) : (
                    <span>Relevansi: -</span>
                  )}
                </span>
              </div>
            )}

            {/* List 3–5 Destinasi */}
            <ul className="space-y-1.5">
              {doc.places.map((place, i) => (
                <li
                  key={`${doc.docId}-${i}`}
                  className="flex items-start gap-2 text-[13px] text-[#3f3f3f] leading-snug"
                >
                  <span className="mt-0.5 w-4 h-4 rounded-full bg-[#f7f7f7] border border-[#dddddd] text-[10px] font-semibold text-[#6a6a6a] flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="line-clamp-1">{place}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Footer Meta */}
          <div className="pt-2.5 border-t border-[#ebebeb] flex items-center justify-between text-[12px] text-[#6a6a6a]">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#ff385c] shrink-0" />
              <span className="truncate">{doc.themes.slice(0, 2).join(' · ')}</span>
            </span>
            <span className="font-semibold text-[#222222] group-hover:text-[#ff385c] transition-colors shrink-0">
              Lihat Rute →
            </span>
          </div>
        </div>
      </article>
    </div>
  );
}

import { Sparkles, SearchX, ArrowUpRight, Search } from 'lucide-react';

export default function RagInsightBanner({
  summary,
  didYouMean,
  originalQuery,
  usedCorrectedQuery,
  alternateSuggestions = [],
  onApplyDidYouMean,
  onSelectPackage,
}) {
  if (!summary && !didYouMean) return null;

  return (
    <div className="space-y-3 mb-6">
      {/* Google-style "Maksud Anda mungkin..." Banner */}
      {didYouMean && (
        <div className="animate-fadeInUp rounded-[14px] border border-[#ebebeb] bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
          <div className="flex items-center gap-2.5 flex-wrap text-[14px]">
            <Search className="w-4 h-4 text-[#ff385c] shrink-0" />
            {usedCorrectedQuery ? (
              <span className="text-[#3f3f3f]">
                Menampilkan hasil untuk{' '}
                <button
                  type="button"
                  onClick={() => onApplyDidYouMean(didYouMean)}
                  className="font-bold italic text-[#ff385c] hover:underline cursor-pointer"
                >
                  {didYouMean}
                </button>
                <span className="text-[#6a6a6a] ml-1.5 text-[13px]">
                  (pencarian asli: &ldquo;{originalQuery}&rdquo;)
                </span>
              </span>
            ) : (
              <span className="text-[#3f3f3f]">
                Maksud Anda mungkin:{' '}
                <button
                  type="button"
                  onClick={() => onApplyDidYouMean(didYouMean)}
                  className="font-bold italic text-[#ff385c] hover:underline cursor-pointer"
                >
                  {didYouMean}
                </button>
              </span>
            )}
          </div>

          {alternateSuggestions.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap text-[12px]">
              <span className="text-[#6a6a6a]">Saran lain:</span>
              {alternateSuggestions.map((alt) => (
                <button
                  key={alt}
                  type="button"
                  onClick={() => onApplyDidYouMean(alt)}
                  className="px-2.5 py-0.5 rounded-full bg-[#f7f7f7] border border-[#ebebeb] text-[#222222] font-medium hover:border-[#ff385c] hover:text-[#ff385c] transition-colors cursor-pointer"
                >
                  {alt}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Natural Travel Recommendation / Empty Banner */}
      {summary && !summary.found && (
        <div className="animate-fadeInUp rounded-[14px] border border-[#ebebeb] bg-[#f7f7f7] p-4 sm:p-5 flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-full bg-white border border-[#dddddd] text-[#6a6a6a] flex items-center justify-center shrink-0 mt-0.5">
            <SearchX className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h3 className="text-[15px] font-semibold text-[#222222]">
              {summary.message}
            </h3>
            <p className="text-[13px] text-[#6a6a6a] leading-relaxed">
              {summary.subtext}
            </p>
          </div>
        </div>
      )}

      {summary && summary.found && (
        <div className="animate-fadeInUp rounded-[14px] border border-[#ebebeb] bg-[#f7f7f7] p-4 sm:p-5 shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
          <div className="flex items-start gap-3.5">
            <div className="w-9 h-9 rounded-full bg-[#ff385c]/10 text-[#ff385c] flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-center flex-wrap gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#ff385c] bg-white border border-[#ff385c]/25 px-2.5 py-0.5 rounded-full">
                  Rekomendasi NusaTrip
                </span>
                <span className="text-[12px] text-[#6a6a6a]">
                  Pilihan rute terbaik untuk perjalanan Anda
                </span>
              </div>

              <p className="text-[14px] font-medium text-[#222222] leading-relaxed">
                {summary.leadText}
              </p>

              <ul className="space-y-1.5">
                {summary.sentences.map((item) => (
                  <li
                    key={item.docId}
                    className="text-[13px] text-[#3f3f3f] flex flex-wrap items-center gap-1.5 leading-relaxed"
                  >
                    <span className="text-[#ff385c]">•</span>
                    <span>{item.text}</span>
                    <button
                      type="button"
                      onClick={() => onSelectPackage(item.docId)}
                      className="inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full bg-white border border-[#dddddd] text-[11px] font-semibold text-[#222222] hover:bg-[#ff385c] hover:text-white hover:border-[#ff385c] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                    >
                      <span>Lihat Paket #{item.docId}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

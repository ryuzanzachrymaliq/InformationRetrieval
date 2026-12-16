import { useEffect, useState } from 'react';
import {
  X,
  MapPin,
  Heart,
  Clock,
  Users,
  Copy,
  Check,
  Sparkles,
  Calendar,
} from 'lucide-react';
import { getCityThemeStyle, getThemeIcon } from '../utils/themeVisuals';

const SUGGESTED_TIMES = ['08:30 WIB', '10:30 WIB', '13:00 WIB', '15:00 WIB', '17:00 WIB'];

export default function PackageDetailModal({
  item,
  isWishlisted,
  onToggleWishlist,
  onClose,
}) {
  const [travelers, setTravelers] = useState(2);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [item?.doc?.docId]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!item || !item.doc) return null;

  const { doc } = item;
  const cityStyle = getCityThemeStyle(doc.city);
  const ThemeIcon = getThemeIcon(doc.primaryTheme);

  const estimatedDuration =
    doc.stopCount >= 5 ? 'Seharian penuh (± 8 jam)' : doc.stopCount === 4 ? '± 6 jam' : '± 4 jam';

  const handleCopyItinerary = async () => {
    const lines = [
      `Rencana Perjalanan NusaTrip — Wisata ${doc.city} (Paket #${doc.docId})`,
      `Kategori: ${doc.themes.join(', ')} | Peserta: ${travelers} orang`,
      '',
      ...doc.places.map(
        (place, idx) => `${idx + 1}. ${SUGGESTED_TIMES[idx] || 'Sore'} — ${place}`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback jika clipboard tidak diizinkan
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/40 backdrop-blur-xs transition-opacity duration-300"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-package-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-scaleIn w-full max-w-[820px] max-h-[90vh] bg-white rounded-[18px] shadow-2xl border border-[#dddddd] overflow-hidden flex flex-col"
      >
        {/* Modal Header */}
        <div
          className={`px-5 sm:px-7 py-5 bg-gradient-to-r ${cityStyle.bg} border-b border-[#ebebeb] flex items-center justify-between gap-4`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-12 h-12 rounded-2xl ${cityStyle.accentBg} flex items-center justify-center shrink-0 shadow-xs`}
            >
              <ThemeIcon className={`w-6 h-6 ${cityStyle.iconColor}`} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white text-[#222222] border border-[#dddddd]">
                  {doc.city}
                </span>
                <span className="text-[12px] font-medium text-[#6a6a6a]">
                  {doc.stopCount} Destinasi · {doc.themes.join(', ')}
                </span>
              </div>
              <h2
                id="modal-package-title"
                className="text-[20px] sm:text-[22px] font-bold text-[#222222] truncate mt-1"
              >
                Rute Wisata {doc.primaryTheme} {doc.city}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleWishlist(doc.docId)}
              className="w-9 h-9 rounded-full bg-white border border-[#dddddd] flex items-center justify-center hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
              title="Simpan ke favorit"
            >
              <Heart
                className={`w-4 h-4 ${
                  isWishlisted ? 'fill-[#ff385c] text-[#ff385c]' : 'text-[#222222]'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup modal"
              className="w-9 h-9 rounded-full bg-white border border-[#dddddd] flex items-center justify-center text-[#222222] hover:bg-[#f7f7f7] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left: Visual Route Timeline */}
          <div className="md:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold text-[#222222] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#ff385c]" />
                Rute Perjalanan ({doc.stopCount} Pemberhentian)
              </h3>
              <span className="text-[12px] text-[#6a6a6a]">Paket #{doc.docId}</span>
            </div>

            <div className="relative pl-4 space-y-3 before:content-[''] before:absolute before:left-[19px] before:top-4 before:bottom-4 before:w-[2px] before:bg-[#ebebeb]">
              {doc.places.map((place, idx) => (
                <div
                  key={`${doc.docId}-place-${idx}`}
                  className="relative flex items-start gap-3.5 p-3.5 rounded-xl bg-[#f7f7f7] border border-[#ebebeb] hover:border-[#dddddd] transition-colors duration-200"
                >
                  <div className="relative z-10 w-7 h-7 -ml-4 rounded-full bg-[#ff385c] text-white text-[12px] font-bold flex items-center justify-center shrink-0 ring-4 ring-white">
                    {idx + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6a6a6a]">
                        Pemberhentian {idx + 1}
                      </span>
                      <span className="text-[11px] font-medium text-[#6a6a6a] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {SUGGESTED_TIMES[idx] || 'Fleksibel'}
                      </span>
                    </div>
                    <p className="text-[14px] font-semibold text-[#222222] leading-snug mt-0.5">
                      {place}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Trip Planner Card */}
          <aside className="md:col-span-5">
            <div className="rounded-[14px] border border-[#dddddd] bg-white p-5 shadow-[0_4px_16px_rgba(0,0,0,0.06)] space-y-4 sticky top-0">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#ff385c]" />
                <h3 className="text-[15px] font-bold text-[#222222]">
                  Ringkasan Perjalanan
                </h3>
              </div>

              <div className="space-y-2.5 text-[13px] border-y border-[#ebebeb] py-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#6a6a6a] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    Kota Tujuan
                  </span>
                  <span className="font-semibold text-[#222222]">{doc.city}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6a6a6a] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    Estimasi Durasi
                  </span>
                  <span className="font-semibold text-[#222222]">{estimatedDuration}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6a6a6a] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    Tema Wisata
                  </span>
                  <span className="font-semibold text-[#222222] text-right">
                    {doc.themes[0]}
                  </span>
                </div>
              </div>

              {/* Traveler Stepper */}
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium text-[#222222] flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#6a6a6a]" />
                  Jumlah Wisatawan
                </span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setTravelers((n) => Math.max(1, n - 1))}
                    className="w-7 h-7 rounded-full border border-[#dddddd] text-[#222222] font-bold hover:border-[#222222] transition-colors cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-5 text-center text-[14px] font-semibold tabular-nums">
                    {travelers}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTravelers((n) => Math.min(15, n + 1))}
                    className="w-7 h-7 rounded-full border border-[#dddddd] text-[#222222] font-bold hover:border-[#222222] transition-colors cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleCopyItinerary}
                  className="w-full h-11 rounded-lg bg-[#ff385c] hover:bg-[#e00b41] text-white text-[14px] font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all duration-200 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      Rencana Perjalanan Tersalin!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Salin Rencana Perjalanan
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWishlist(doc.docId)}
                  className={`w-full h-10 rounded-lg border text-[13px] font-semibold flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
                    isWishlisted
                      ? 'bg-[#fff0f3] border-[#ff385c]/40 text-[#ff385c]'
                      : 'bg-white border-[#dddddd] text-[#222222] hover:bg-[#f7f7f7]'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isWishlisted ? 'fill-[#ff385c] text-[#ff385c]' : ''
                    }`}
                  />
                  {isWishlisted ? 'Tersimpan di Favorit' : 'Simpan ke Favorit'}
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

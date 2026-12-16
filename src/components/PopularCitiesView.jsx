import { MapPin, ArrowRight, Compass, Sparkles } from 'lucide-react';
import { getCityThemeStyle, getThemeIcon } from '../utils/themeVisuals';

const CITY_TAGLINES = {
  Yogyakarta: 'Pantai selatan, candi bersejarah, hingga pesona budaya Keraton.',
  Bandung: 'Udara sejuk pegunungan, kawah vulkanik, curug, dan wisata keluarga.',
  Jakarta: 'Ikon ibu kota, museum bersejarah, kuliner legendaris, dan Kepulauan Seribu.',
  Semarang: 'Kota Lama bersejarah, candi pegunungan, pantai utara, dan wisata alam.',
  Surabaya: 'Taman kota asri, jejak kepahlawanan, hingga wisata pesisir Kenjeran.',
};

export default function PopularCitiesView({ corpus, onSelectCity }) {
  if (!corpus) return null;

  const citySummaries = corpus.cities.map((city) => {
    const docs = corpus.documents.filter((d) => d.city === city);
    const allPlaces = [];
    const seen = new Set();
    for (const d of docs) {
      for (const p of d.places) {
        if (!seen.has(p)) {
          seen.add(p);
          allPlaces.push(p);
        }
      }
    }
    const themeCounts = new Map();
    for (const d of docs) {
      themeCounts.set(d.primaryTheme, (themeCounts.get(d.primaryTheme) || 0) + 1);
    }
    const topTheme =
      Array.from(themeCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ||
      'Taman & Alam';

    return {
      city,
      packageCount: docs.length,
      placeCount: allPlaces.length,
      samplePlaces: allPlaces.slice(0, 4),
      topTheme,
      tagline: CITY_TAGLINES[city] || 'Pilihan rute wisata terbaik di kota ini.',
    };
  });

  return (
    <div className="animate-fadeInUp max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-[#ebebeb] pb-6">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#ff385c] bg-[#ff385c]/10 px-3 py-1 rounded-full mb-2">
          <Compass className="w-3.5 h-3.5" />
          Destinasi Pilihan Indonesia
        </span>
        <h1 className="text-[24px] sm:text-[28px] font-bold text-[#222222] tracking-tight">
          Jelajahi Kota Populer di Nusantara
        </h1>
        <p className="text-[14px] text-[#6a6a6a] mt-1 max-w-2xl">
          Pilih kota tujuan favorit Anda untuk melihat seluruh paket rute wisata yang telah dikurasi.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {citySummaries.map((item, idx) => {
          const style = getCityThemeStyle(item.city);
          const ThemeIcon = getThemeIcon(item.topTheme);

          return (
            <div
              key={item.city}
              style={{ animationDelay: `${idx * 45}ms` }}
              className="animate-fadeInUp flex"
            >
              <article
                onClick={() => onSelectCity(item.city)}
                className="group w-full rounded-[16px] bg-white border border-[#ebebeb] hover:border-[#dddddd] shadow-[0_2px_8px_rgba(0,0,0,0.03)] hover:shadow-[0_14px_30px_rgba(0,0,0,0.10)] hover:-translate-y-1.5 transition-all duration-300 overflow-hidden cursor-pointer flex flex-col"
              >
                <div
                  className={`h-40 bg-gradient-to-br ${style.bg} p-5 flex flex-col justify-between border-b border-[#ebebeb]/70 relative overflow-hidden`}
                >
                  <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-white/40 pointer-events-none" />
                  <div className="flex items-center justify-between relative z-10">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-semibold text-[#222222] shadow-xs">
                      <Sparkles className="w-3 h-3 text-[#ff385c]" />
                      {item.packageCount} Paket Rute
                    </span>
                    <span className="text-[11px] font-semibold text-[#6a6a6a] bg-white/80 px-2.5 py-1 rounded-full">
                      {item.placeCount} Destinasi
                    </span>
                  </div>

                  <div className="flex items-center gap-3 relative z-10">
                    <div
                      className={`w-12 h-12 rounded-2xl ${style.accentBg} flex items-center justify-center group-hover:scale-105 transition-transform duration-300`}
                    >
                      <ThemeIcon className={`w-6 h-6 ${style.iconColor}`} />
                    </div>
                    <div>
                      <h2 className="text-[20px] font-bold text-[#222222] group-hover:text-[#ff385c] transition-colors">
                        {item.city}
                      </h2>
                      <span className="text-[12px] text-[#6a6a6a] font-medium">
                        Unggulan: {item.topTheme}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <p className="text-[13px] text-[#3f3f3f] leading-relaxed">
                      {item.tagline}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {item.samplePlaces.map((place) => (
                        <span
                          key={place}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#f7f7f7] border border-[#ebebeb] text-[11px] font-medium text-[#3f3f3f]"
                        >
                          <MapPin className="w-3 h-3 text-[#ff385c] shrink-0" />
                          <span className="truncate max-w-[180px]">{place}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#ebebeb] flex items-center justify-between text-[13px] font-semibold text-[#222222] group-hover:text-[#ff385c] transition-colors">
                    <span>Jelajahi paket di {item.city}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </article>
            </div>
          );
        })}
      </div>
    </div>
  );
}

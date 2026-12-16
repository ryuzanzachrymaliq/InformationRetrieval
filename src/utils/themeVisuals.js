import {
  Compass,
  Umbrella,
  Landmark,
  Trees,
  Utensils,
  FerrisWheel,
  Sparkles,
  MapPin,
} from 'lucide-react';

export const CITIES = [
  'Semua Kota',
  'Jakarta',
  'Yogyakarta',
  'Bandung',
  'Semarang',
  'Surabaya',
];

export const CATEGORIES = [
  { id: 'Semua', label: 'Semua', icon: Compass },
  { id: 'Pantai', label: 'Pantai', icon: Umbrella },
  { id: 'Museum & Sejarah', label: 'Museum & Sejarah', icon: Landmark },
  { id: 'Taman & Alam', label: 'Taman & Alam', icon: Trees },
  { id: 'Kuliner & Pasar', label: 'Kuliner & Pasar', icon: Utensils },
  { id: 'Wahana & Keluarga', label: 'Wahana & Keluarga', icon: FerrisWheel },
];

// Palet gradien kurasi per kota & tema (estetik, terang, bebas gambar broken)
const CITY_GRADIENTS = {
  Jakarta: {
    bg: 'from-rose-50 via-orange-50/70 to-amber-50',
    accentBg: 'bg-rose-100/80',
    iconColor: 'text-[#ff385c]',
    pill: 'bg-white/90 text-[#222222]',
  },
  Yogyakarta: {
    bg: 'from-amber-50 via-stone-50 to-orange-50/80',
    accentBg: 'bg-amber-100/80',
    iconColor: 'text-amber-700',
    pill: 'bg-white/90 text-[#222222]',
  },
  Bandung: {
    bg: 'from-emerald-50 via-teal-50/70 to-sky-50',
    accentBg: 'bg-emerald-100/80',
    iconColor: 'text-emerald-700',
    pill: 'bg-white/90 text-[#222222]',
  },
  Semarang: {
    bg: 'from-sky-50 via-indigo-50/60 to-slate-50',
    accentBg: 'bg-sky-100/80',
    iconColor: 'text-sky-700',
    pill: 'bg-white/90 text-[#222222]',
  },
  Surabaya: {
    bg: 'from-cyan-50 via-blue-50/70 to-indigo-50/60',
    accentBg: 'bg-cyan-100/80',
    iconColor: 'text-cyan-700',
    pill: 'bg-white/90 text-[#222222]',
  },
};

const THEME_ICON_MAP = {
  Pantai: Umbrella,
  'Museum & Sejarah': Landmark,
  'Taman & Alam': Trees,
  'Kuliner & Pasar': Utensils,
  'Wahana & Keluarga': FerrisWheel,
};

export function getCityThemeStyle(city) {
  return (
    CITY_GRADIENTS[city] || {
      bg: 'from-neutral-50 via-stone-50 to-zinc-100',
      accentBg: 'bg-neutral-100',
      iconColor: 'text-[#222222]',
      pill: 'bg-white/90 text-[#222222]',
    }
  );
}

export function getThemeIcon(primaryTheme) {
  return THEME_ICON_MAP[primaryTheme] || Sparkles || MapPin;
}

import { Compass, Map, Heart } from 'lucide-react';

const NAV_TABS = [
  { id: 'explore', label: 'Jelajahi Paket', icon: Compass },
  { id: 'cities', label: 'Kota Populer', icon: Map },
  { id: 'saved', label: 'Favorit', icon: Heart },
];

export default function Navbar({
  activeTab,
  onTabChange,
  wishlistCount,
  totalPackages,
}) {
  return (
    <header className="sticky top-0 z-40 min-h-20 bg-white/95 backdrop-blur-md border-b border-[#ebebeb]">
      <div className="max-w-[1280px] mx-auto h-20 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left: Brand Logo */}
        <button
          type="button"
          onClick={() => onTabChange('explore')}
          className="flex items-center gap-2.5 group cursor-pointer focus:outline-none"
        >
          <div className="w-9 h-9 rounded-xl bg-[#ff385c] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform duration-200">
            <Compass className="w-5 h-5 text-white stroke-[2]" />
          </div>
          <div className="flex flex-col text-left">
            <span className="text-[19px] font-bold tracking-tight text-[#ff385c] leading-none">
              NusaTrip
            </span>
            <span className="text-[11px] font-medium text-[#6a6a6a] tracking-wide mt-0.5">
              Wisata Nusantara
            </span>
          </div>
        </button>

        {/* Center: 3 Consumer Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-2 h-full" aria-label="Navigasi Utama">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative h-full px-4 flex items-center gap-2 text-[14px] font-medium transition-colors duration-200 cursor-pointer ${
                  isActive
                    ? 'text-[#222222] font-semibold'
                    : 'text-[#6a6a6a] hover:text-[#222222]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 transition-colors duration-200 ${
                    isActive
                      ? tab.id === 'saved'
                        ? 'text-[#ff385c] fill-[#ff385c]'
                        : 'text-[#ff385c]'
                      : 'text-[#6a6a6a]'
                  }`}
                />
                <span>{tab.label}</span>
                {tab.id === 'saved' && wishlistCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff385c] text-white text-[11px] font-semibold">
                    {wishlistCount}
                  </span>
                )}
                <span
                  className={`absolute bottom-0 left-3 right-3 h-[2.5px] rounded-t-full bg-[#222222] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Right: Consumer Pill & Saved Shortcut */}
        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-full bg-[#f7f7f7] border border-[#ebebeb] text-[12px] font-medium text-[#6a6a6a]">
            {totalPackages} Rute · 5 Kota
          </span>
          <button
            type="button"
            onClick={() => onTabChange(activeTab === 'saved' ? 'explore' : 'saved')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-[13px] font-medium transition-all duration-200 cursor-pointer active:scale-95 ${
              activeTab === 'saved'
                ? 'bg-[#ff385c] text-white border-[#ff385c] shadow-sm'
                : 'bg-white text-[#222222] border-[#dddddd] hover:bg-[#f7f7f7]'
            }`}
            title="Lihat Paket Favorit"
          >
            <Heart
              className={`w-4 h-4 ${
                activeTab === 'saved'
                  ? 'fill-white text-white'
                  : wishlistCount > 0
                  ? 'fill-[#ff385c] text-[#ff385c]'
                  : 'text-[#222222]'
              }`}
            />
            <span className="hidden sm:inline">Favorit</span>
            <span
              className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[11px] font-semibold ${
                activeTab === 'saved'
                  ? 'bg-white/20 text-white'
                  : 'bg-[#f2f2f2] text-[#222222]'
              }`}
            >
              {wishlistCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Tab Bar */}
      <div className="md:hidden flex items-center justify-around border-t border-[#ebebeb] bg-white px-2">
        {NAV_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`relative flex-1 py-2.5 flex items-center justify-center gap-1.5 text-[12px] font-medium transition-colors duration-200 ${
                isActive ? 'text-[#222222] font-semibold' : 'text-[#6a6a6a]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#ff385c]' : ''}`} />
              <span className="truncate">{tab.label}</span>
              {isActive && (
                <span className="absolute bottom-0 left-4 right-4 h-[2px] bg-[#222222] rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
}

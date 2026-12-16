import { CATEGORIES } from '../utils/themeVisuals';

export default function CategoryStrip({ selectedCategory, onCategoryChange }) {
  return (
    <div className="border-b border-[#ebebeb] bg-white">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-start md:justify-center gap-6 sm:gap-8 overflow-x-auto no-scrollbar py-3">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isActive = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                className={`group relative pb-2.5 pt-1 flex flex-col items-center gap-1.5 shrink-0 cursor-pointer active:scale-95 transition-all duration-200 focus:outline-none`}
              >
                <Icon
                  className={`w-5 h-5 stroke-[1.6] transition-all duration-200 group-hover:-translate-y-0.5 ${
                    isActive
                      ? 'text-[#222222]'
                      : 'text-[#6a6a6a] group-hover:text-[#222222]'
                  }`}
                />
                <span
                  className={`text-[12px] whitespace-nowrap transition-colors duration-200 ${
                    isActive
                      ? 'font-semibold text-[#222222]'
                      : 'font-medium text-[#6a6a6a] group-hover:text-[#222222]'
                  }`}
                >
                  {cat.label}
                </span>

                {/* Active or Faint Hover Underline */}
                <span
                  className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full transition-all duration-200 ${
                    isActive
                      ? 'bg-[#222222] opacity-100'
                      : 'bg-[#dddddd] opacity-0 group-hover:opacity-100'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

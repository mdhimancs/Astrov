import React from 'react';
import { NavigationCategory, SubMenuTab } from '../navigationConfig';
import { Sparkles, ChevronRight } from 'lucide-react';

interface SubMenuCardDeckProps {
  category: NavigationCategory;
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  seekerName?: string;
  currentTransitTime?: string;
}

export function SubMenuCardDeck({
  category,
  activeTab,
  onSelectTab,
  seekerName,
  currentTransitTime,
}: SubMenuCardDeckProps) {
  const CategoryIcon = category.icon;

  // Resolve aliases if needed
  const normalizeTabId = (id: string) => {
    if (id === 'kundali') return 'birth-predictions';
    if (id === 'graha-effects' || id === 'planets') return 'planetary-effects';
    if (id === 'wheel') return 'celestial-wheel';
    if (id === 'sarva-bhavas' || id === 'all-life-aspects') return 'north-indian-life';
    if (id === 'queries' || id === 'faq') return 'common-queries';
    if (id === 'upay-remedies' || id === 'remedies') return 'kundali-remedies';
    return id;
  };

  const normalizedActiveTab = normalizeTabId(activeTab);

  return (
    <div className="w-full bg-[#FAF8F5]/90 backdrop-blur-md rounded-xl border border-amber-200/80 px-2 py-1.5 sm:px-3 sm:py-2 shadow-3xs space-y-1.5 mb-2">
      {/* Category Header Row - Compact */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-amber-200/60 pb-1 px-0.5">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-amber-600 via-orange-700 to-stone-900 text-amber-100 flex items-center justify-center shadow-2xs border border-amber-400/40 shrink-0">
            <CategoryIcon className="w-3.5 h-3.5 text-amber-100" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="font-vedic font-black text-stone-950 text-[13.5px] sm:text-[14px] leading-tight">
                {category.label}
              </h2>
              <span className="text-amber-800 font-vedic text-[11.5px] font-semibold hidden md:inline">
                ({category.hindiLabel})
              </span>
            </div>
            <p className="text-[10.5px] text-stone-600 line-clamp-1">
              {category.description}
            </p>
          </div>
        </div>

        {/* Right Info Strip */}
        <div className="flex items-center space-x-2 text-[10.5px] text-stone-500 shrink-0 self-start sm:self-auto">
          {seekerName && (
            <span className="px-1.5 py-0.25 rounded bg-white border border-stone-200 text-stone-700 font-medium">
              Seeker: <strong className="text-amber-950">{seekerName}</strong>
            </span>
          )}
          {currentTransitTime && (
            <span className="hidden lg:inline-block px-1.5 py-0.25 rounded bg-amber-50/80 border border-amber-200/80 text-amber-900 font-mono text-[10px]">
              {currentTransitTime}
            </span>
          )}
        </div>
      </div>

      {/* SUB MENU DECK OF CARDS (COMPACT HEIGHT -30%) */}
      <div className="w-full">
        <div className="flex items-stretch gap-1.5 overflow-x-auto scrollbar-none pb-0.5 pt-0.5">
          {category.tabs.map((tab, idx) => {
            const TabIcon = tab.icon;
            const isActive =
              normalizedActiveTab === tab.id ||
              activeTab === tab.id ||
              (tab.id === 'kundali-remedies' && activeTab === 'upay-remedies');

            return (
              <div
                key={tab.id}
                onClick={() => onSelectTab(tab.id)}
                className={`group relative flex-1 min-w-[145px] sm:min-w-[170px] rounded-lg py-1.5 px-2 transition-all duration-150 cursor-pointer border flex flex-col justify-center text-left select-none ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-50/95 via-white to-orange-50/60 border-amber-400 ring-1 ring-amber-300 shadow-2xs'
                    : 'bg-white/95 border-stone-200/85 hover:border-amber-300 hover:bg-[#FAF8F5] shadow-3xs'
                }`}
              >
                {/* Header Row: Icon + Title + Active dot */}
                <div className="flex items-center space-x-1.5">
                  <div
                    className={`w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors ${
                      isActive
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : 'bg-stone-100 text-stone-500 group-hover:bg-amber-50 group-hover:text-amber-800'
                    }`}
                  >
                    <TabIcon className="w-3 h-3" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <h3
                        className={`font-vedic font-bold text-[12px] leading-tight truncate ${
                          isActive ? 'text-amber-950 font-black' : 'text-stone-900 group-hover:text-stone-950'
                        }`}
                      >
                        {tab.label}
                      </h3>
                      {isActive && (
                        <div className="w-1.5 h-1.5 rounded-full bg-amber-600 shadow-2xs shrink-0" />
                      )}
                    </div>
                  </div>
                </div>

                {/* Subtitle & Hindi Label */}
                <div className="flex items-center space-x-1 text-[9.5px] text-stone-500 truncate mt-0.5 pl-6.5">
                  <span className="text-amber-800/90 font-medium shrink-0">{tab.hindiLabel}</span>
                  <span className="text-stone-300">•</span>
                  <span className="truncate">{tab.description}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

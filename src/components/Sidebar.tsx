import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Clock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { NAVIGATION_CATEGORIES } from '../navigationConfig';
import { UserProfile } from '../types';

interface SidebarProps {
  activeCategory: string;
  activeTab: string;
  onSelectCategory: (categoryId: string) => void;
  onSelectTab: (tabId: string) => void;
  currentProfile?: UserProfile;
  profiles?: UserProfile[];
  onProfileChange?: (id: string) => void;
  onOpenProfileModal: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  currentTransitTime: string;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function Sidebar({
  activeCategory,
  activeTab,
  onSelectCategory,
  onSelectTab,
  isMobileOpen,
  onCloseMobile,
  currentTransitTime,
  isCollapsed = false,
  onToggleCollapse,
}: SidebarProps) {
  // Keep only the active/open category expanded and collapse all other sub-menus
  const [openCategoryId, setOpenCategoryId] = useState<string | null>(activeCategory);

  useEffect(() => {
    setOpenCategoryId(activeCategory);
  }, [activeCategory]);

  const toggleCategoryExpand = (catId: string) => {
    setOpenCategoryId((prev) => (prev === catId ? null : catId));
  };

  // Resolve historical tab aliases for highlighting
  const normalizeTabId = (id: string) => {
    if (id === 'kundali') return 'birth-predictions';
    if (id === 'graha-effects' || id === 'planets') return 'planetary-effects';
    if (id === 'wheel') return 'celestial-wheel';
    if (id === 'sarva-bhavas' || id === 'all-life-aspects') return 'north-indian-life';
    if (id === 'queries' || id === 'faq') return 'common-queries';
    if (id === 'upay-remedies' || id === 'remedies') return 'kundali-remedies';
    if (id === 'kaal-sarp' || id === 'kalsarp') return 'kaalsarp-dosha';
    return id;
  };

  const normalizedActiveTab = normalizeTabId(activeTab);

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between bg-[#FFFCFA] border-r border-[#F3E3E0] text-stone-900 select-none">
      {/* 1. BRAND HEADER */}
      <div className={`p-3 border-b border-[#F3E3E0] flex items-center bg-[#FFF8F6]/70 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#D96B62] via-[#B8463F] to-[#7A1C24] text-[#FFFDFB] flex items-center justify-center font-serif font-bold text-[16px] shadow-2xs border border-[#F5D0CA]/60 shrink-0">
            ॐ
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <span className="font-vedic font-black text-[#7A1C24] text-[15px] uppercase tracking-wide block leading-tight whitespace-nowrap truncate">
                Astrov | Jotishveda
              </span>
              <span className="text-[11px] text-[#9E2A33]/80 font-semibold block whitespace-nowrap truncate">
                Vedic Astrology &amp; Ephemeris
              </span>
            </div>
          )}
        </div>

        {/* Mobile Close Button */}
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1 rounded-md text-[#7A1C24] hover:bg-[#FFF1EE] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 2. LEFT-HAND NAVIGATION PANE */}
      <div className="flex-1 overflow-y-auto py-2.5 px-2 space-y-1.5 scrollbar-thin">
        {!isCollapsed && (
          <div className="px-2 pb-1 text-[10.5px] font-bold uppercase tracking-wider text-[#9E2A33]/75">
            Navigation &amp; Readings
          </div>
        )}

        {NAVIGATION_CATEGORIES.map((category) => {
          const CategoryIcon = category.icon;
          const isCatActive = activeCategory === category.id;
          const isExpanded = openCategoryId === category.id;

          return (
            <div key={category.id} className="space-y-0.5">
              {/* Category Group Header */}
              <button
                type="button"
                onClick={() => {
                  if (isCollapsed) {
                    onSelectCategory(category.id);
                    setOpenCategoryId(category.id);
                  } else if (!isCatActive) {
                    setOpenCategoryId(category.id);
                    onSelectCategory(category.id);
                  } else {
                    toggleCategoryExpand(category.id);
                  }
                }}
                title={isCollapsed ? category.label : undefined}
                className={`w-full group rounded-lg px-2 py-2 flex items-center transition-all cursor-pointer text-left border ${
                  isCollapsed ? 'justify-center' : ''
                } ${
                  isCatActive
                    ? 'bg-[#FFF5F3] text-[#7A1C24] border-[#F5D0C9] font-bold'
                    : 'bg-transparent hover:bg-[#FFF7F5] border-transparent text-stone-800 hover:text-[#7A1C24]'
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                    isCatActive
                      ? 'bg-[#FFE6E0] text-[#9E2A33] border border-[#EAB1A8]'
                      : 'bg-[#FFF7F5] text-[#9E2A33]/80 group-hover:bg-[#FFEBE7]'
                  }`}
                >
                  <CategoryIcon className="w-4 h-4" />
                </div>

                {!isCollapsed && (
                  <>
                    <div className="ml-2.5 flex-1 min-w-0">
                      <span
                        className={`text-[13px] font-vedic leading-tight truncate block ${
                          isCatActive ? 'font-bold text-[#7A1C24]' : 'font-semibold text-stone-900'
                        }`}
                      >
                        {category.label}
                      </span>
                      <span className="text-[10.5px] font-vedic text-[#9E2A33]/70 font-medium truncate block">
                        {category.hindiLabel}
                      </span>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-[#9E2A33]/80 shrink-0 ml-1" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-stone-400 shrink-0 ml-1" />
                    )}
                  </>
                )}
              </button>

              {/* Sub-tabs inside the Left-Hand Navigation Pane */}
              {!isCollapsed && isExpanded && (
                <div className="ml-4 pl-2.5 border-l border-[#F3E3E0] space-y-0.5 py-0.5">
                  {category.tabs.map((tab) => {
                    const TabIcon = tab.icon;
                    const isTabActive =
                      normalizedActiveTab === tab.id || activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          onSelectTab(tab.id);
                          onCloseMobile();
                        }}
                        className={`w-full rounded-md px-2.5 py-1.5 flex items-center space-x-2 text-left transition-all cursor-pointer border ${
                          isTabActive
                            ? 'bg-[#FFEBE7]/75 border-[#F1BEB6] text-[#7A1C24] font-bold'
                            : 'border-transparent text-stone-800 hover:bg-[#FFF7F5] hover:text-[#7A1C24] font-medium'
                        }`}
                      >
                        <TabIcon
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isTabActive ? 'text-[#9E2A33]' : 'text-[#9E2A33]/65'
                          }`}
                        />
                        <span className="text-[12.5px] truncate whitespace-nowrap">
                          {tab.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 3. FOOTER STATUS & AYANAMSHA */}
      {!isCollapsed && (
        <div className="p-2.5 border-t border-[#F3E3E0] bg-[#FFF8F6]/70 space-y-1.5 text-[11px] text-stone-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1.5">
              <Clock className="w-3.5 h-3.5 text-[#9E2A33] shrink-0" />
              <span className="font-mono text-[10.5px] font-medium text-stone-800 truncate">
                {currentTransitTime || 'Gochar Synced'}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10.5px] text-stone-600 pt-1 border-t border-[#F3E3E0]">
            <span>NC Lahiri Ayanamsha</span>
            <span className="text-emerald-800 font-bold flex items-center space-x-1">
              <ShieldCheck className="w-3 h-3" />
              <span>Calibrated</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar with Edge Collapse Button */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          isCollapsed ? 'w-16' : 'w-68'
        } h-screen sticky top-0 z-30`}
      >
        {sidebarContent}

        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={isCollapsed ? 'Expand navigation pane' : 'Collapse navigation pane'}
            aria-label={isCollapsed ? 'Expand navigation pane' : 'Collapse navigation pane'}
            className="absolute -right-3 top-11 z-40 w-6 h-6 rounded-full bg-white border border-[#EACDC8] hover:bg-[#FFF1EE] hover:border-[#D96B62]/60 text-[#7A1C24] shadow-xs flex items-center justify-center cursor-pointer transition-colors"
          >
            {isCollapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronLeft className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl z-50 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}

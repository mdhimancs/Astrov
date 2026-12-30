import React, { useState, useEffect, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { ProfileModal } from './components/ProfileModal';
import { ContentRenderer } from './components/ContentRenderer';
import { UserProfile } from './types';
import {
  getSavedProfiles,
  saveProfiles,
  getActiveProfileId,
  setActiveProfileId as saveActiveId,
  upsertProfile,
  deleteProfile,
  getPersistedSetting,
  setPersistedSetting,
} from './utils/profileStorage';
import {
  calculatePlanetaryPositions,
  buildHouseStructure,
  calculateYogas,
  calculateAshtakavarga,
} from './vedicMath';
import {
  NAVIGATION_CATEGORIES,
  getCategoryForTab,
} from './navigationConfig';
import { Menu, User } from 'lucide-react';
import { FontSwitcher, FontOptionId, FontSizeOptionId } from './components/FontSwitcher';

const TOP_NAV_SHORT_LABELS: Record<string, string> = {
  charts: 'Charts',
  predictive: 'Predictive & Transits',
  remedies: 'Remedies & Upay',
  ephemeris: 'Ephemeris',
  guidance: 'Life Guidance',
  tools: 'Tools',
};

export default function App() {
  const [activeTab, setActiveTabState] = useState(() =>
    getPersistedSetting<string>('active_tab', 'birth-predictions')
  );
  const [currentTimeStr, setCurrentTimeStr] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() =>
    getPersistedSetting<boolean>('sidebar_collapsed', false)
  );
  const [selectedFont, setSelectedFont] = useState<FontOptionId>(() =>
    getPersistedSetting<FontOptionId>('font_theme', 'inter')
  );
  const [selectedFontSize, setSelectedFontSize] = useState<FontSizeOptionId>(() =>
    getPersistedSetting<FontSizeOptionId>('font_size', 'comfortable')
  );

  useEffect(() => {
    document.documentElement.dataset.font = selectedFont;
    setPersistedSetting('font_theme', selectedFont);
  }, [selectedFont]);

  useEffect(() => {
    document.documentElement.dataset.fontSize = selectedFontSize;
    setPersistedSetting('font_size', selectedFontSize);
  }, [selectedFontSize]);

  const toggleSidebarCollapse = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      setPersistedSetting('sidebar_collapsed', next);
      return next;
    });
  };

  const activeCategoryObj = useMemo(() => {
    return getCategoryForTab(activeTab);
  }, [activeTab]);

  const [activeCategoryId, setActiveCategoryId] = useState<string>(
    () => activeCategoryObj.id
  );

  // Sync category state when activeTab changes
  useEffect(() => {
    const cat = getCategoryForTab(activeTab);
    setActiveCategoryId(cat.id);
  }, [activeTab]);

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    setPersistedSetting('active_tab', tab);
  };

  const handleSelectCategory = (categoryId: string) => {
    setActiveCategoryId(categoryId);
    const cat = NAVIGATION_CATEGORIES.find((c) => c.id === categoryId);
    if (cat) {
      const isAlreadyInCat = cat.tabs.some((t) => t.id === activeTab);
      if (!isAlreadyInCat) {
        setActiveTab(cat.defaultTab);
      }
    }
  };

  // Global Profile State
  const [profiles, setProfiles] = useState<UserProfile[]>(() => getSavedProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string>(() => getActiveProfileId());

  const currentProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];

  // Calculate Data for the current profile
  const birthDateTime = currentProfile
    ? new Date(`${currentProfile.birthDate}T${currentProfile.birthTime}:00`)
    : new Date();
  const natalCalc = calculatePlanetaryPositions(
    birthDateTime,
    currentProfile?.latitude || 28.61,
    currentProfile?.longitude || 77.20
  );
  const natalHouses = buildHouseStructure(natalCalc.lagnaRasi, natalCalc.planets);
  const yogas = calculateYogas(natalCalc.planets, natalCalc.lagnaRasi);
  const ashtakavarga = calculateAshtakavarga(natalCalc.planets);

  const handleProfileChange = (id: string) => {
    setActiveProfileId(id);
    saveActiveId(id);
  };

  const handleUpdateProfiles = (updated: UserProfile[]) => {
    setProfiles(updated);
    saveProfiles(updated);
  };

  const handleSaveProfile = (profile: UserProfile) => {
    const updated = upsertProfile(profile);
    setProfiles(updated);
    setActiveProfileId(profile.id);
    saveActiveId(profile.id);
  };

  const handleDeleteProfile = (id: string) => {
    const updated = deleteProfile(id);
    setProfiles(updated);
    if (activeProfileId === id && updated.length > 0) {
      setActiveProfileId(updated[0].id);
      saveActiveId(updated[0].id);
    }
  };

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTimeStr(
        now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
          ' ' +
          now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  const currentTabInfo = activeCategoryObj.tabs.find((t) => t.id === activeTab) || activeCategoryObj.tabs[0];

  return (
    <div className="min-h-screen bg-[#FFFDFB] text-stone-900 flex flex-col lg:flex-row relative overflow-x-hidden selection:bg-[#FFE8E3] selection:text-[#7A1C24] font-sans">
      {/* 1. LEFT-HAND NAVIGATION PANE (SIDEBAR WITH MOVED SUB-TABS) */}
      <Sidebar
        activeCategory={activeCategoryId}
        activeTab={activeTab}
        onSelectCategory={handleSelectCategory}
        onSelectTab={setActiveTab}
        currentProfile={currentProfile}
        profiles={profiles}
        onProfileChange={handleProfileChange}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        currentTransitTime={currentTimeStr}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapse}
      />

      {/* 2. MAIN CONTENT WRAPPER */}
      <div className="flex-1 flex flex-col min-w-0 max-w-full">
        {/* TOP NAVIGATION HEADER (Single Clean Row with Breadcrumb in Place of Brand) */}
        <header className="sticky top-0 z-20 bg-[#FFFCFA]/95 backdrop-blur-md border-b border-[#F3E3E0]">
          <div className="px-4 py-2 flex items-center justify-between gap-4">
            {/* Zone 1: Mobile Menu Trigger + Active Page Breadcrumb */}
            <div className="flex items-center gap-2 min-w-0 shrink-0">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-1.5 rounded-lg border border-[#F3E3E0] bg-white text-[#7A1C24] hover:bg-[#FFF3F1] cursor-pointer"
                title="Open Navigation Menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-1.5 text-[13px] whitespace-nowrap">
                <span className="font-semibold text-[#9E2A33]">{activeCategoryObj.label}</span>
                <span aria-hidden="true" className="text-[#DFAEA7]">/</span>
                <span className="font-bold text-stone-950">{currentTabInfo?.label}</span>
              </div>
            </div>

            {/* Zone 2: Horizontal Top Navigation Tabs */}
            <nav className="hidden md:flex items-end gap-1 overflow-x-auto scrollbar-none">
              {NAVIGATION_CATEGORIES.map((cat) => {
                const isActive = activeCategoryId === cat.id;
                return (
                  <a
                    key={cat.id}
                    href={`#${cat.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSelectCategory(cat.id);
                    }}
                    className={`text-[12.5px] whitespace-nowrap shrink-0 px-2.5 py-1 transition-colors border rounded-t-lg rounded-b-none ${
                      isActive
                        ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                        : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                    }`}
                  >
                    {TOP_NAV_SHORT_LABELS[cat.id] || cat.label}
                  </a>
                );
              })}
            </nav>

            {/* Zone 3: Font Switcher + Profile Action */}
            <div className="flex items-center gap-2 shrink-0">
              <FontSwitcher
                selectedFont={selectedFont}
                onSelectFont={setSelectedFont}
                selectedSize={selectedFontSize}
                onSelectSize={setSelectedFontSize}
              />
              <button
                type="button"
                onClick={() => setIsProfileModalOpen(true)}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-[#F0D6D1] bg-white hover:bg-[#FFF3F1] text-[12.5px] font-bold text-[#7A1C24] cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <User className="w-3.5 h-3.5 text-[#C4554D]" />
                <span className="truncate max-w-[120px]">{currentProfile?.name || 'Seeker'}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Content Column */}
        <div className="flex-1 px-2.5 sm:px-4 lg:px-5 py-3 w-full max-w-7xl mx-auto flex flex-col justify-between">
          <div>
            {/* Main Application Feature Content */}
            <main className="w-full">
              <ContentRenderer
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                currentProfile={currentProfile}
                profiles={profiles}
                handleProfileChange={handleProfileChange}
                handleUpdateProfiles={handleUpdateProfiles}
                handleSaveProfile={handleSaveProfile}
                natalCalc={natalCalc}
                natalHouses={natalHouses}
                yogas={yogas}
                ashtakavarga={ashtakavarga}
              />
            </main>
          </div>

          {/* Footer (Website Sitemap Removed) */}
          <footer className="mt-5 border-t border-[#F2E7DF] pt-2.5 pb-3 text-[11.5px] text-stone-700">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-1">
              <div className="flex items-center space-x-2">
                <div className="w-5 h-5 rounded bg-gradient-to-br from-[#D95D24] to-[#7C2D12] text-[#FFFDFB] flex items-center justify-center font-bold text-[11px]">
                  ॐ
                </div>
                <span className="font-vedic font-bold text-[#7C2D12] text-[12px]">
                  Astrov | Jotishveda
                </span>
                <span className="text-[#D9B6A3]">•</span>
                <span>Chitra Paksha Ayanamsha</span>
              </div>
              <p className="text-stone-600 text-center sm:text-right text-[11.5px]">
                Parashari &amp; Jaimini Classical Jyotish calculations.
              </p>
            </div>
          </footer>
        </div>
      </div>

      {/* Global Profile Management Modal */}
      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        currentProfile={currentProfile}
        profiles={profiles}
        onSaveProfile={handleSaveProfile}
        onDeleteProfile={handleDeleteProfile}
        onSelectProfile={handleProfileChange}
      />
    </div>
  );
}

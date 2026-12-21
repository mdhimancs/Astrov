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
    <div className="min-h-screen bg-[#FFFDFB] text-stone-900 flex flex-col lg:flex-row relative overflow-x-hidden selection:bg-[#FFF3EC] selection:text-[#7C2D12] font-sans">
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
        {/* TOP NAVIGATION HEADER (Clean 3-Zone Top Bar with Navigation Links) */}
        <header className="sticky top-0 z-20 bg-[#FFFCFA]/95 backdrop-blur-md border-b border-[#F2E7DF] px-4 py-2.5 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark + Mobile Menu Trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-[#F2E7DF] bg-white text-[#7C2D12] hover:bg-[#FFF6F0] cursor-pointer"
              title="Open Navigation Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('birth-predictions');
              }}
              className="font-vedic font-black text-[17px] tracking-tight text-[#7C2D12] whitespace-nowrap shrink-0"
            >
              Astrov
            </a>
          </div>

          {/* Zone 2: Horizontal Top Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 overflow-x-auto scrollbar-none">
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
                  className={`text-[13.5px] whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    isActive
                      ? 'text-[#9A3412] font-bold border-[#C2410C]'
                      : 'text-stone-700 hover:text-[#9A3412] font-medium border-transparent hover:border-[#EFE0D6]'
                  }`}
                >
                  {TOP_NAV_SHORT_LABELS[cat.id] || cat.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Profile Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsProfileModalOpen(true)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-[#EFE0D6] bg-white hover:bg-[#FFF7F2] text-[12.5px] font-bold text-[#7C2D12] cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            >
              <User className="w-3.5 h-3.5 text-[#C2410C]" />
              <span className="truncate max-w-[120px]">{currentProfile?.name || 'Seeker'}</span>
            </button>
          </div>
        </header>

        {/* Content Column */}
        <div className="flex-1 px-2.5 sm:px-4 lg:px-5 py-3 w-full max-w-7xl mx-auto flex flex-col justify-between">
          <div>
            {/* Subtle Breadcrumb Header showing current active section & tab */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-[#F2E7DF] text-[12.5px] text-stone-700">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[#9A3412]">{activeCategoryObj.label}</span>
                <span aria-hidden="true" className="text-[#D9B6A3]">/</span>
                <span className="font-bold text-stone-950">{currentTabInfo?.label}</span>
              </div>
              <div className="text-[11.5px] text-stone-600 hidden sm:flex items-center gap-2">
                <span>Seeker: <strong className="text-[#7C2D12]">{currentProfile?.name}</strong></span>
                {currentTimeStr && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[11px]">{currentTimeStr}</span>
                  </>
                )}
              </div>
            </div>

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

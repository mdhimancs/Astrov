import React, { useState, useEffect, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { SubMenuCardDeck } from './components/SubMenuCardDeck';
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
import { Menu, User, Sparkles } from 'lucide-react';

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

  const handleAddProfile = (newProfile: UserProfile) => {
    const updated = upsertProfile(newProfile);
    setProfiles(updated);
    setActiveProfileId(newProfile.id);
    saveActiveId(newProfile.id);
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

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-stone-900 flex flex-col lg:flex-row relative overflow-x-hidden selection:bg-amber-200 selection:text-amber-950 font-sans">
      <div className="fixed inset-0 bg-white/30 pointer-events-none" />

      {/* 1. LEFT-HAND NAVIGATION PANE (SIDEBAR) */}
      <Sidebar
        activeCategory={activeCategoryId}
        onSelectCategory={handleSelectCategory}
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
        {/* Mobile Top Header */}
        <header className="lg:hidden sticky top-0 z-20 bg-[#FBF9F5]/95 backdrop-blur-md border-b border-[#E8DEC8] px-3 py-2 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-1.5 rounded-lg border border-amber-200 bg-white text-stone-800 hover:bg-amber-50 cursor-pointer shadow-3xs"
              title="Open Navigation Menu"
            >
              <Menu className="w-5 h-5 text-amber-900" />
            </button>
            <div className="flex items-center space-x-1.5">
              <div className="w-6 h-6 rounded bg-gradient-to-br from-amber-600 to-orange-700 text-amber-100 flex items-center justify-center font-bold text-[12px]">
                ॐ
              </div>
              <span className="font-vedic font-black text-[13px] text-stone-900 uppercase">
                Astrov
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsProfileModalOpen(true)}
            className="flex items-center space-x-1 px-2 py-1 rounded-md border border-amber-300 bg-amber-50/80 text-[11px] font-bold text-amber-950 shadow-3xs cursor-pointer"
          >
            <User className="w-3 h-3 text-amber-700" />
            <span className="truncate max-w-[100px]">{currentProfile?.name || 'Seeker'}</span>
          </button>
        </header>

        {/* Content Column */}
        <div className="flex-1 px-2 sm:px-3 lg:px-4 py-2 w-full max-w-7xl mx-auto flex flex-col justify-between">
          <div>
            {/* 3. SUB MENU AS A DECK OF CARDS ON TOP OF EACH MENU ITEM */}
            <SubMenuCardDeck
              category={activeCategoryObj}
              activeTab={activeTab}
              onSelectTab={setActiveTab}
              seekerName={currentProfile?.name}
              currentTransitTime={currentTimeStr}
            />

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

          {/* Footer */}
          <footer className="mt-4 border-t border-[#E8DEC8] pt-2 pb-2 text-[11px] text-stone-600">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-1">
              <div className="flex items-center space-x-1.5">
                <div className="w-5 h-5 rounded bg-gradient-to-br from-amber-600 to-orange-700 text-amber-100 flex items-center justify-center font-bold text-[11px]">
                  ॐ
                </div>
                <span className="font-vedic font-bold text-stone-900 text-[12px]">
                  Astrov | Jotishveda
                </span>
                <span className="text-stone-400">•</span>
                <span>Chitra Paksha Ayanamsha</span>
              </div>
              <p className="text-stone-500 text-center sm:text-right text-[11px]">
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


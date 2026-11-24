import React, { useState } from 'react';
import {
  Compass,
  Calendar,
  Sparkles,
  Orbit,
  Users,
  Calculator,
  User,
  ChevronRight,
  ChevronDown,
  Plus,
  Clock,
  ShieldCheck,
  X,
  Menu,
  Settings,
  Flame,
  Layers,
} from 'lucide-react';
import { NAVIGATION_CATEGORIES, NavigationCategory } from '../navigationConfig';
import { UserProfile } from '../types';

interface SidebarProps {
  activeCategory: string;
  onSelectCategory: (categoryId: string) => void;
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
  onSelectCategory,
  currentProfile,
  profiles = [],
  onProfileChange,
  onOpenProfileModal,
  isMobileOpen,
  onCloseMobile,
  currentTransitTime,
  isCollapsed = false,
  onToggleCollapse,
}: SidebarProps) {
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between bg-[#FBF9F5] border-r border-[#E8DEC8] text-stone-900 select-none">
      {/* 1. BRAND HEADER & SACRED EMBLEM */}
      <div className="p-3 border-b border-[#E8DEC8] flex items-center justify-between">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-600 via-orange-700 to-stone-900 text-amber-100 flex items-center justify-center font-serif font-bold text-[16px] shadow-2xs border border-amber-400/60 shrink-0">
            ॐ
          </div>
          {!isCollapsed && (
            <div>
              <span className="font-vedic font-black bg-gradient-to-r from-amber-950 via-orange-900 to-stone-900 bg-clip-text text-transparent text-[15px] uppercase tracking-wide block leading-tight">
                Astrov | Jotishveda
              </span>
              <span className="text-[10px] text-stone-500 font-semibold block">
                Vedic Astrology &amp; Ephemeris
              </span>
            </div>
          )}
        </div>

        {/* Mobile Close Button */}
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1 rounded-md text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 2. ACTIVE SEEKER PROFILE WIDGET */}
      {!isCollapsed && (
        <div className="px-2.5 py-2 border-b border-[#E8DEC8]/80 bg-white/60">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[9.5px] font-mono font-bold uppercase tracking-wider text-stone-500 flex items-center space-x-1">
              <User className="w-2.5 h-2.5 text-amber-700" />
              <span>Active Seeker</span>
            </span>
            <button
              type="button"
              onClick={onOpenProfileModal}
              className="text-[10px] font-bold text-amber-800 hover:text-amber-950 flex items-center space-x-0.5 cursor-pointer"
              title="Add or Edit Profiles"
            >
              <Plus className="w-2.5 h-2.5" />
              <span>Manage</span>
            </button>
          </div>

          {/* Profile Card & Switcher Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
              className="w-full bg-white hover:bg-[#FAF8F5] border border-amber-200/90 rounded-lg p-1.5 flex items-center justify-between transition-colors shadow-3xs cursor-pointer text-left"
            >
              <div className="flex items-center space-x-2 min-w-0">
                <div className="w-6 h-6 rounded-full bg-amber-100 border border-amber-300 text-amber-900 flex items-center justify-center font-vedic font-bold text-[11px] shrink-0">
                  {currentProfile?.name ? currentProfile.name.charAt(0).toUpperCase() : 'ॐ'}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center space-x-1">
                    <span className="font-vedic font-bold text-stone-900 text-[12px] truncate block leading-tight">
                      {currentProfile?.name || 'Munish Sharma'}
                    </span>
                    {currentProfile?.label && (
                      <span className="text-[9px] px-1 py-0.2 rounded bg-amber-50 text-amber-800 font-semibold">
                        {currentProfile.label}
                      </span>
                    )}
                  </div>
                  <span className="text-[9.5px] text-stone-500 truncate block">
                    {currentProfile?.place || 'New Delhi, India'}
                  </span>
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-stone-400 shrink-0 ml-1" />
            </button>

            {/* Dropdown Menu */}
            {isProfileDropdownOpen && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-stone-200 rounded-lg shadow-lg z-50 py-1 divide-y divide-stone-100 max-h-56 overflow-y-auto animate-in fade-in">
                <div className="px-2 py-1 text-[10px] font-bold text-stone-400 uppercase tracking-wider">
                  Switch Seeker Profile
                </div>
                {profiles.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onProfileChange?.(p.id);
                      setIsProfileDropdownOpen(false);
                    }}
                    className={`w-full px-2.5 py-1.5 text-left text-[11.5px] flex items-center justify-between hover:bg-amber-50/60 cursor-pointer ${
                      p.id === currentProfile?.id
                        ? 'bg-amber-50 text-amber-950 font-bold'
                        : 'text-stone-700 font-medium'
                    }`}
                  >
                    <div className="truncate">
                      <span>{p.name}</span>
                      {p.label && (
                        <span className="text-[9.5px] text-stone-400 ml-1.5">
                          ({p.label})
                        </span>
                      )}
                    </div>
                    {p.id === currentProfile?.id && (
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0" />
                    )}
                  </button>
                ))}
                <div className="p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileDropdownOpen(false);
                      onOpenProfileModal();
                    }}
                    className="w-full text-center py-1 text-[11px] font-bold text-amber-800 hover:text-amber-950 hover:bg-amber-50 rounded cursor-pointer"
                  >
                    + Add New Profile
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. MAIN NAVIGATION MENU (VERTICAL LIST ON LEFT PANE) */}
      <div className="flex-1 overflow-y-auto py-2 px-2 space-y-1">
        <div className="px-2 py-0.5 text-[9.5px] font-mono font-bold uppercase tracking-wider text-stone-500">
          Main Menu
        </div>

        {NAVIGATION_CATEGORIES.map((category) => {
          const CategoryIcon = category.icon;
          const isActive = activeCategory === category.id;
          const isRemedies = category.id === 'remedies';

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => {
                onSelectCategory(category.id);
                onCloseMobile();
              }}
              className={`w-full group rounded-lg p-2 flex items-center transition-all cursor-pointer text-left border ${
                isActive
                  ? 'bg-gradient-to-r from-amber-100/90 via-amber-50 to-white text-amber-950 border-amber-300 shadow-3xs font-bold'
                  : 'bg-transparent hover:bg-white/80 border-transparent text-stone-700 hover:text-stone-950'
              }`}
            >
              {/* Category Icon */}
              <div
                className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                  isActive
                    ? 'bg-gradient-to-br from-amber-600 to-orange-700 text-amber-100 shadow-2xs'
                    : isRemedies
                    ? 'bg-amber-100/80 text-amber-800 group-hover:bg-amber-200'
                    : 'bg-stone-200/70 text-stone-600 group-hover:bg-stone-300/80 group-hover:text-stone-900'
                }`}
              >
                <CategoryIcon className="w-4 h-4" />
              </div>

              {!isCollapsed && (
                <div className="ml-2.5 flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[13px] font-vedic leading-tight truncate block ${
                        isActive ? 'font-black text-amber-950' : 'font-bold text-stone-900'
                      }`}
                    >
                      {category.label}
                    </span>
                    {isRemedies && !isActive && (
                      <span className="text-[9px] px-1 py-0.2 rounded bg-amber-100 text-amber-900 font-bold border border-amber-300">
                        Upay
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-1 text-[10.5px] text-stone-500">
                    <span className="font-vedic text-amber-900/80 font-medium truncate">
                      {category.hindiLabel}
                    </span>
                  </div>
                </div>
              )}

              {!isCollapsed && isActive && (
                <ChevronRight className="w-4 h-4 text-amber-700 shrink-0 ml-1" />
              )}
            </button>
          );
        })}
      </div>

      {/* 4. FOOTER STATUS & AYANAMSHA */}
      <div className="p-2.5 border-t border-[#E8DEC8] bg-[#F7F2E7]/80 space-y-1.5 text-[11px] text-stone-600">
        {!isCollapsed && (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span className="font-mono text-[10.5px] font-medium text-stone-800 truncate">
                  {currentTransitTime || 'Gochar Synced'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[10px] text-stone-500 pt-1 border-t border-stone-200/60">
              <span>NC Lahiri Ayanamsha</span>
              <span className="text-emerald-700 font-bold flex items-center space-x-1">
                <ShieldCheck className="w-3 h-3" />
                <span>Calibrated</span>
              </span>
            </div>
          </>
        )}

        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="w-full text-center py-1 text-[10px] font-bold text-stone-500 hover:text-stone-900 hover:bg-stone-200/60 rounded cursor-pointer hidden lg:block"
          >
            {isCollapsed ? 'Expand Menu →' : '← Collapse Sidebar'}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky / Fixed Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          isCollapsed ? 'w-16' : 'w-64'
        } h-screen sticky top-0 z-30`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (Slide-in from Left) */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          {/* Drawer content */}
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl z-50 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}

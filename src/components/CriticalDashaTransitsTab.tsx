import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Sparkles,
  Calendar,
  Clock,
  Compass,
  Briefcase,
  GraduationCap,
  Coins,
  Heart,
  Globe2,
  ShieldAlert,
  Award,
  ChevronRight,
  Filter,
  Layers,
  CheckCircle2,
  Zap,
  Target,
  Crown,
  AlertTriangle,
  Flame,
  Star,
  BookOpen,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { PlaceValue } from './PlaceOfBirthInput';
import { UserProfile } from '../types';
import {
  generateLifeMilestonesAndCriticalTransits,
  LifeMilestoneDomain,
  CriticalDashaTransitMilestone,
} from '../utils/dashaTransitMilestones';

interface CriticalDashaTransitsTabProps {
  activeProfileId: string;
  profiles: UserProfile[];
  onNavigateToDasha?: () => void;
  onNavigateToMonthWise?: () => void;
}

export function CriticalDashaTransitsTab({
  activeProfileId,
  profiles,
  onNavigateToDasha,
  onNavigateToMonthWise,
}: CriticalDashaTransitsTabProps) {
  const currentProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];

  // Seeker parameters
  const [name, setName] = useState(currentProfile?.name || 'Munish Sharma');
  const [birthDate, setBirthDate] = useState(currentProfile?.birthDate || '1990-05-18');
  const [birthTime, setBirthTime] = useState(currentProfile?.birthTime || '07:30');
  const [selectedCity, setSelectedCity] = useState<PlaceValue>(() => {
    if (currentProfile?.place) {
      return {
        name: currentProfile.place,
        lat: currentProfile.latitude ?? 28.6139,
        lng: currentProfile.longitude ?? 77.209,
        tz: currentProfile.timezone ?? 5.5,
      };
    }
    return {
      name: 'New Delhi, India',
      lat: 28.6139,
      lng: 77.209,
      tz: 5.5,
    };
  });

  // Sync state when profile changes
  useEffect(() => {
    if (currentProfile) {
      setName(currentProfile.name);
      setBirthDate(currentProfile.birthDate);
      setBirthTime(currentProfile.birthTime);
      setSelectedCity({
        name: currentProfile.place,
        lat: currentProfile.latitude ?? 28.6139,
        lng: currentProfile.longitude ?? 77.209,
        tz: currentProfile.timezone ?? 5.5,
      });
    }
  }, [currentProfile]);

  // Generate All Critical Transits and Life Milestones + Cheiro's Blueprint
  const {
    milestones,
    bestCareerPeriods,
    bestEducationPeriods,
    bestWealthPeriods,
    currentPeriod,
    cheiroSummary,
    vimshottariDasha,
  } = useMemo(() => {
    return generateLifeMilestonesAndCriticalTransits(
      birthDate,
      birthTime,
      selectedCity.lat,
      selectedCity.lng
    );
  }, [birthDate, birthTime, selectedCity.lat, selectedCity.lng]);

  // Find active Mahadasha cycle item and its Tri-Bhaga stage
  const activeMahadashaCycleItem = useMemo(() => {
    if (!vimshottariDasha || !currentPeriod) return null;
    return vimshottariDasha.cycle.find((c) => c.planet === currentPeriod.mahadashaLord) || null;
  }, [vimshottariDasha, currentPeriod]);

  const activeDashaPart = useMemo(() => {
    if (!activeMahadashaCycleItem?.parts) return null;
    return activeMahadashaCycleItem.parts.find((p) => p.isCurrent) || activeMahadashaCycleItem.parts[0];
  }, [activeMahadashaCycleItem]);

  // Filter States
  const [selectedDomain, setSelectedDomain] = useState<LifeMilestoneDomain | 'All'>('All');
  const [selectedTiming, setSelectedTiming] = useState<'All' | 'Past' | 'Current' | 'Future'>('All');

  // Selected Milestone for Detailed Reading in the Reading Panel (defaults to Current Active Dasha)
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string | null>(() => currentPeriod?.id || null);
  const readingPanelRef = useRef<HTMLDivElement>(null);
  const activeYearTabRef = useRef<HTMLButtonElement>(null);
  const horizontalTabsContainerRef = useRef<HTMLDivElement>(null);
  const activeDeckCardRef = useRef<HTMLDivElement>(null);
  const deckContainerRef = useRef<HTMLDivElement>(null);

  const handleSelectMilestone = (id: string) => {
    setSelectedMilestoneId(id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024 && readingPanelRef.current) {
      readingPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetToActiveDasha = () => {
    if (currentPeriod) {
      setSelectedDomain('All');
      setSelectedTiming('All');
      handleSelectMilestone(currentPeriod.id);
    }
  };

  // Sync state when profile changes
  useEffect(() => {
    if (currentProfile) {
      setName(currentProfile.name);
      setBirthDate(currentProfile.birthDate);
      setBirthTime(currentProfile.birthTime);
      setSelectedCity({
        name: currentProfile.place,
        lat: currentProfile.latitude ?? 28.6139,
        lng: currentProfile.longitude ?? 77.209,
        tz: currentProfile.timezone ?? 5.5,
      });
      setSelectedMilestoneId(null);
    }
  }, [currentProfile]);

  // Filtered Milestones
  const filteredMilestones = useMemo(() => {
    return milestones.filter((m) => {
      // Domain filter
      if (selectedDomain !== 'All') {
        if (m.primaryDomain !== selectedDomain && m.secondaryDomain !== selectedDomain) {
          return false;
        }
      }

      // Timing filter
      if (selectedTiming === 'Past' && m.status !== 'Past Best') return false;
      if (selectedTiming === 'Current' && !m.isCurrent) return false;
      if (selectedTiming === 'Future' && m.status !== 'Future Best') return false;

      return true;
    });
  }, [milestones, selectedDomain, selectedTiming]);

  // Ensure default selected milestone is always the Current Active Dasha
  useEffect(() => {
    if (currentPeriod?.id) {
      if (!selectedMilestoneId) {
        setSelectedMilestoneId(currentPeriod.id);
      } else if (!filteredMilestones.some((m) => m.id === selectedMilestoneId)) {
        // If current selected milestone is not in current filter, pick currentPeriod if available in filter, otherwise first in filter
        const currentInFilter = filteredMilestones.find((m) => m.id === currentPeriod.id);
        if (currentInFilter) {
          setSelectedMilestoneId(currentPeriod.id);
        } else if (filteredMilestones.length > 0) {
          setSelectedMilestoneId(filteredMilestones[0].id);
        }
      }
    } else if (filteredMilestones.length > 0 && !selectedMilestoneId) {
      setSelectedMilestoneId(filteredMilestones[0].id);
    }
  }, [currentPeriod?.id, filteredMilestones, selectedMilestoneId]);

  // Auto-scroll horizontal tabs & vertical deck to current active dasha
  useEffect(() => {
    if (activeYearTabRef.current && horizontalTabsContainerRef.current) {
      activeYearTabRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
    if (activeDeckCardRef.current && deckContainerRef.current) {
      activeDeckCardRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [currentPeriod?.id, selectedDomain, selectedTiming]);

  const activeMilestone = useMemo(() => {
    if (selectedMilestoneId) {
      const found = milestones.find((m) => m.id === selectedMilestoneId);
      if (found) return found;
    }
    return (
      currentPeriod ||
      milestones.find((m) => m.isCurrent) ||
      filteredMilestones.find((m) => m.isCurrent) ||
      filteredMilestones[0] ||
      milestones[0]
    );
  }, [milestones, filteredMilestones, selectedMilestoneId, currentPeriod]);

  // Key Top Recommendations
  const topEducationEra = bestEducationPeriods[0];
  const topCareerEra = bestCareerPeriods.find((m) => m.isCurrent) || bestCareerPeriods[0];
  const topWealthEra = bestWealthPeriods.find((m) => m.status === 'Future Best') || bestWealthPeriods[0];

  const getDomainIcon = (domain: LifeMilestoneDomain) => {
    switch (domain) {
      case 'Career': return Briefcase;
      case 'Education': return GraduationCap;
      case 'Wealth & Property': return Coins;
      case 'Marriage & Family': return Heart;
      case 'Spiritual & Foreign': return Globe2;
      case 'Health & Restructuring': return ShieldAlert;
      default: return Award;
    }
  };

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-4">
      {/* Minimal Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
        <div>
          <h1 className="font-vedic font-bold text-stone-900">
            Life Milestones &amp; Critical Transits
          </h1>
          <p className="text-[12.5px] text-stone-600">
            Vimshottari Dasha, Double-Transit timing, and Cheiro blueprint · Root {cheiroSummary.birthNumber} ({cheiroSummary.rulingPlanet}) · Destiny {cheiroSummary.destinyNumber}
          </p>
        </div>

        {onNavigateToDasha && (
          <button
            type="button"
            onClick={onNavigateToDasha}
            className="text-[12.5px] font-semibold text-[#9E2A33] hover:text-[#7A1C24] underline cursor-pointer"
          >
            Vimshottari Dasha →
          </button>
        )}
      </div>

      {/* Current Active Dasha — Single Summary Table */}
      {currentPeriod && (
        <div className="space-y-1.5">
          <h2 className="font-vedic font-bold text-stone-900 text-[13.5px]">
            Active Dasha Summary
          </h2>
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <tr>
                  <th className="py-2 px-3">Period</th>
                  <th className="py-2 px-3">Maha – Antar</th>
                  <th className="py-2 px-3">Domain &amp; Rating</th>
                  <th className="py-2 px-3">Headline</th>
                  <th className="py-2 px-3">Double-Transit &amp; Advice</th>
                  <th className="py-2 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-[#FFF5F3]">
                  <td className="py-2 px-3 font-mono whitespace-nowrap">
                    {currentPeriod.periodStartMonthYear} – {currentPeriod.periodEndMonthYear}
                    <div className="text-[11px] text-stone-500">Age {currentPeriod.startAge}–{currentPeriod.endAge}</div>
                  </td>
                  <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">
                    {currentPeriod.mahadashaLord} – {currentPeriod.antardashaLord}
                    {activeMahadashaCycleItem?.strengthInfo && (
                      <div className="text-[11px] font-normal text-stone-600">
                        {activeMahadashaCycleItem.strengthInfo.rating} ({activeMahadashaCycleItem.strengthInfo.score}/10)
                      </div>
                    )}
                  </td>
                  <td className="py-2 px-3 whitespace-nowrap">
                    <div className="font-medium text-stone-900">{currentPeriod.primaryDomain}</div>
                    <div className="text-[11px] text-stone-600">{currentPeriod.ratingLabel}</div>
                  </td>
                  <td className="py-2 px-3 text-stone-800 max-w-xs">
                    <div className="font-semibold text-stone-900">{currentPeriod.verdictHeadline}</div>
                    {activeDashaPart && (
                      <div className="text-[11px] text-stone-600">Stage: {activeDashaPart.stage}</div>
                    )}
                  </td>
                  <td className="py-2 px-3 text-stone-700 max-w-sm">
                    {currentPeriod.doubleTransitVerdict}
                  </td>
                  <td className="py-2 px-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleSelectMilestone(currentPeriod.id)}
                      className="text-[12px] font-semibold text-[#9E2A33] hover:text-[#7A1C24] underline cursor-pointer"
                    >
                      {selectedMilestoneId === currentPeriod.id ? 'Viewing' : 'Open Reading'}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-[12.5px] text-stone-700 leading-relaxed">
            <strong>Cheiro Turning Ages:</strong> {cheiroSummary.fatefulTurningAges.slice(0, 6).join(', ')} · <em>“{cheiroSummary.corePredictiveMotto}”</em>
          </p>
        </div>
      )}

      {/* Folder-Style Filter Tabs */}
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-stone-300">
        <div className="flex items-end gap-1 overflow-x-auto">
          {[
            { id: 'All', label: 'All Domains' },
            { id: 'Career', label: 'Career' },
            { id: 'Wealth & Property', label: 'Wealth' },
            { id: 'Marriage & Family', label: 'Family' },
          ].map((d) => {
            const isActive = selectedDomain === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelectedDomain(d.id as any)}
                className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                    : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                }`}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-end gap-1 overflow-x-auto">
          {(['All', 'Past', 'Current', 'Future'] as const).map((timing) => {
            const isActive = selectedTiming === timing;
            return (
              <button
                key={timing}
                type="button"
                onClick={() => setSelectedTiming(timing)}
                className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                    : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                }`}
              >
                {timing}
              </button>
            );
          })}
          {currentPeriod && selectedMilestoneId !== currentPeriod.id && (
            <button
              type="button"
              onClick={handleResetToActiveDasha}
              className="px-2.5 py-1.5 text-[#9E2A33] hover:text-[#7A1C24] font-semibold underline cursor-pointer whitespace-nowrap"
            >
              Jump to Active
            </button>
          )}
        </div>
      </div>

      {/* Selected Milestone Full Reading Table */}
      <div ref={readingPanelRef}>
        {activeMilestone && (
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-vedic font-bold text-stone-900 text-[14px]">
                {activeMilestone.verdictHeadline}
                {activeMilestone.isCurrent && (
                  <span className="ml-2 text-[11px] font-semibold text-emerald-800">(Active Now)</span>
                )}
              </h2>
              <span className="text-[12px] text-stone-600 font-mono">
                {activeMilestone.periodStartMonthYear} – {activeMilestone.periodEndMonthYear} · {activeMilestone.mahadashaLord}–{activeMilestone.antardashaLord} · Age {activeMilestone.startAge}–{activeMilestone.endAge}
              </span>
            </div>

            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <tr>
                    <th className="py-2 px-3 w-48">Aspect</th>
                    <th className="py-2 px-3">Reading Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  <tr>
                    <td className="py-2 px-3 font-semibold text-stone-800 align-top">Key Predictions</td>
                    <td className="py-2 px-3 text-stone-800 space-y-1">
                      {activeMilestone.predictivePoints.map((pt, i) => (
                        <div key={i}>• {pt}</div>
                      ))}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold text-stone-800 align-top">Cheiro Turning Point</td>
                    <td className="py-2 px-3 text-stone-700">{activeMilestone.cheiroTurningPoint}</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold text-stone-800 align-top">Double-Transit Law</td>
                    <td className="py-2 px-3 text-stone-700">{activeMilestone.doubleTransitVerdict}</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold text-stone-800 align-top">Astrological Mechanism</td>
                    <td className="py-2 px-3 text-stone-700">{activeMilestone.astrologicalMechanism}</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold text-stone-800 align-top">Strategic Action Plan</td>
                    <td className="py-2 px-3 text-stone-800">{activeMilestone.strategicAdvice}</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 font-semibold text-stone-800 align-top">Gochar Summary</td>
                    <td className="py-2 px-3 text-stone-600">{activeMilestone.criticalTransits.summary}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* All Milestone Periods Table */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <h2 className="font-vedic font-bold text-stone-900 text-[13.5px]">
            All Periods ({filteredMilestones.length})
          </h2>
          <span className="text-[12px] text-stone-500">Click any row to read details above</span>
        </div>

        <div className="overflow-x-auto border border-stone-200 rounded-lg max-h-[460px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-[12.5px]">
            <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold sticky top-0">
              <tr>
                <th className="py-2 px-3">Sub-Period</th>
                <th className="py-2 px-3">Maha – Antar</th>
                <th className="py-2 px-3">Age</th>
                <th className="py-2 px-3">Domain</th>
                <th className="py-2 px-3">Status</th>
                <th className="py-2 px-3">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredMilestones.map((m) => {
                const isSelected = selectedMilestoneId === m.id;
                return (
                  <tr
                    key={m.id}
                    ref={m.isCurrent ? activeDeckCardRef : undefined}
                    onClick={() => handleSelectMilestone(m.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#FFE6E0]/80 font-medium'
                        : m.isCurrent
                        ? 'bg-[#FFF5F3] hover:bg-[#FFEBE7]'
                        : 'hover:bg-[#FFF8F6]'
                    }`}
                  >
                    <td className="py-2 px-3 font-mono whitespace-nowrap">
                      {m.periodStartMonthYear} – {m.periodEndMonthYear}
                    </td>
                    <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">
                      {m.mahadashaLord} – {m.antardashaLord}
                    </td>
                    <td className="py-2 px-3 font-mono whitespace-nowrap text-stone-600">
                      {m.startAge}–{m.endAge}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap text-stone-700">
                      {m.primaryDomain}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap text-stone-700">
                      {m.isCurrent ? <strong className="text-emerald-800">Active</strong> : m.status}
                    </td>
                    <td className="py-2 px-3 text-stone-700">
                      {m.verdictHeadline}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

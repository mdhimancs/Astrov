import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Sparkles,
  Calendar,
  Clock,
  User,
  Compass,
  ArrowRight,
  Loader2,
  Award,
  Layers,
  BookOpen,
  CheckCircle2,
  ShieldCheck,
  Activity,
  Globe,
  Moon,
  Heart,
  AlertCircle,
  ShieldAlert,
  MapPin,
  Edit3,
  Plus,
  Check,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { NorthIndianChart } from './NorthIndianChart';
import { SouthIndianChart } from './SouthIndianChart';
import { CelestialSkyMapWheel } from './CelestialSkyMapWheel';
import { NatalZodiacWheel } from './NatalZodiacWheel';
import { AspectStrengthTrajectoryGraph } from './AspectStrengthTrajectoryGraph';
import { ProfileSelector } from './ProfileSelector';
import { PlaceOfBirthInput, PlaceValue } from './PlaceOfBirthInput';
import { BhriguLalKitabSection } from './BhriguLalKitabSection';
import { ShadbalaD3Chart } from './ShadbalaD3Chart';
import { NorthIndianLifeAspectsTab } from './NorthIndianLifeAspectsTab';
import { DailyMoonTransitGuidance } from './DailyMoonTransitGuidance';
import { generateConciseLifeReading } from '../utils/conciseLifeReading';
import { ConciseLifeReadingCard } from './ConciseLifeReadingCard';
import {
  calculatePlanetaryPositions,
  buildHouseStructure,
  calculateBirthTimeHousePredictions,
  calculateBhriguAndLalKitab,
  calculateNatalYogas,
  calculateVimshottariDasha,
  calculateChandraEmotionalSignificance,
  calculateShadbala,
} from '../vedicMath';
import {
  HouseInfo,
  PlanetPosition,
  UserProfile,
  BirthTimeHousePrediction,
  NatalYoga,
  VimshottariDashaInfo,
  ChandraEmotionalSignificance,
} from '../types';
import { POPULAR_CITIES, VEDIC_RASIS } from '../data';
import {
  getSavedProfiles,
  upsertProfile,
  deleteProfile,
  getActiveProfileId,
  setActiveProfileId,
  getPersistedSetting,
  setPersistedSetting,
} from '../utils/profileStorage';

interface BirthTimePredictionsTabProps {
  profiles: UserProfile[];
  activeProfileId: string;
  onProfileChange: (id: string) => void;
  onUpdateProfiles: (updated: UserProfile[]) => void;
  onSaveProfile?: (profile: UserProfile) => void;
  onNavigateToMonthWise?: () => void;
  onNavigateToDasha?: () => void;
}

export function BirthTimePredictionsTab({
  profiles,
  activeProfileId,
  onProfileChange,
  onUpdateProfiles,
  onSaveProfile,
  onNavigateToMonthWise,
  onNavigateToDasha
}: BirthTimePredictionsTabProps) {
  const currentProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];

  // Birth details state
  const [name, setName] = useState(currentProfile?.name || 'Munish Sharma');
  const [birthDate, setBirthDate] = useState(currentProfile?.birthDate || '1990-05-18');
  const [birthTime, setBirthTime] = useState(currentProfile?.birthTime || '07:30');
  const [selectedCity, setSelectedCity] = useState<PlaceValue>(() => {
    if (currentProfile?.place) {
      return {
        name: currentProfile.place,
        lat: currentProfile.latitude ?? 28.6139,
        lng: currentProfile.longitude ?? 77.2090,
        tz: currentProfile.timezone ?? 5.5,
      };
    }
    return {
      name: 'New Delhi, India',
      lat: 28.6139,
      lng: 77.2090,
      tz: 5.5,
    };
  });

  // Inline Profile Edit Drawer State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editLabel, setEditLabel] = useState(currentProfile?.label || '');
  const [editName, setEditName] = useState(currentProfile?.name || 'Munish Sharma');
  const [editBirthDate, setEditBirthDate] = useState(currentProfile?.birthDate || '1990-05-18');
  const [editBirthTime, setEditBirthTime] = useState(currentProfile?.birthTime || '07:30');
  const [editCity, setEditCity] = useState<PlaceValue>(selectedCity);
  const [editGender, setEditGender] = useState<string>(currentProfile?.gender || 'Male');
  const [editNotes, setEditNotes] = useState<string>(currentProfile?.notes || '');
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  // Sync state when profile changes
  useEffect(() => {
    if (currentProfile) {
      setName(currentProfile.name);
      setBirthDate(currentProfile.birthDate);
      setBirthTime(currentProfile.birthTime);
      const city: PlaceValue = {
        name: currentProfile.place,
        lat: currentProfile.latitude ?? 28.6139,
        lng: currentProfile.longitude ?? 77.2090,
        tz: currentProfile.timezone ?? 5.5,
      };
      setSelectedCity(city);
      setEditLabel(currentProfile.label || '');
      setEditName(currentProfile.name);
      setEditBirthDate(currentProfile.birthDate);
      setEditBirthTime(currentProfile.birthTime);
      setEditCity(city);
      setEditGender(currentProfile.gender || 'Male');
      setEditNotes(currentProfile.notes || '');
    }
  }, [currentProfile]);

  const [selectedHouse, setSelectedHouse] = useState<HouseInfo | null>(null);
  const [selectedHouseNumber, setSelectedHouseNumber] = useState<number>(1);

  const [birthChartLayout, setBirthChartLayoutState] = useState<'north' | 'south' | 'wheel'>(() =>
    getPersistedSetting<'north' | 'south' | 'wheel'>('birth_chart_layout', 'north')
  );
  const setBirthChartLayout = (layout: 'north' | 'south' | 'wheel') => {
    setBirthChartLayoutState(layout);
    setPersistedSetting('birth_chart_layout', layout);
  };

  const [houseDomainFilter, setHouseDomainFilter] = useState<string>('ALL');
  const [shadbalaSubTab, setShadbalaSubTab] = useState<string>('chart');

  const [activeBirthSectionTab, setActiveBirthSectionTabState] = useState<
    | 'kundali'
    | 'life-reading'
    | 'moon-sign'
    | 'aspects'
    | 'coordinates'
    | 'shadbala'
    | 'celestial-wheel'
    | 'bhava-deck'
    | 'bhrigu-samhita'
    | 'lal-kitab'
    | 'sarva-bhavas'
  >(() => {
    const saved = getPersistedSetting<any>('birth_section_tab', 'kundali');
    if (saved === 'houses-summary' || saved === 'dasha-timing') return 'kundali';
    return saved;
  });
  const setActiveBirthSectionTab = (tab: any) => {
    setActiveBirthSectionTabState(tab);
    setPersistedSetting('birth_section_tab', tab);
  };

  // AI Birth Reading state
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiReading, setAiReading] = useState<string | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  // Calculated astrological state
  const [natalPlanets, setNatalPlanets] = useState<PlanetPosition[]>([]);
  const [natalHouses, setNatalHouses] = useState<HouseInfo[]>([]);
  const [natalLagnaRasi, setNatalLagnaRasi] = useState<number>(5);
  const [natalMoonRasi, setNatalMoonRasi] = useState<number>(5);
  const [natalMoonDeg, setNatalMoonDeg] = useState<number>(0);
  const [natalMoonPada, setNatalMoonPada] = useState<number>(1);
  const [natalNakshatra, setNatalNakshatra] = useState<string>('Magha');
  const [chandraEmotional, setChandraEmotional] = useState<ChandraEmotionalSignificance | null>(null);
  const [selectedExplorationMoonSign, setSelectedExplorationMoonSign] = useState<number | null>(null);

  const [housePredictions, setHousePredictions] = useState<BirthTimeHousePrediction[]>([]);
  const [natalYogas, setNatalYogas] = useState<NatalYoga[]>([]);
  const [vimshottariDasha, setVimshottariDasha] = useState<VimshottariDashaInfo | null>(null);

  // Compute Janam Kundali and Birth Time Predictions
  const computeBirthPredictions = useCallback((
    targetDate: string = birthDate,
    targetTime: string = birthTime,
    targetCity = selectedCity
  ) => {
    const [year, month, day] = targetDate.split('-').map(Number);
    const [hour, minute] = targetTime.split(':').map(Number);
    const birthDateTime = new Date(year, month - 1, day, hour, minute);

    const natalCalc = calculatePlanetaryPositions(
      birthDateTime,
      targetCity.lat,
      targetCity.lng
    );

    const natalMoon = natalCalc.planets.find((p) => p.name === 'Chandra') || natalCalc.planets[1];
    const nHouses = buildHouseStructure(natalCalc.lagnaRasi, natalCalc.planets);
    const hPredictions = calculateBirthTimeHousePredictions(natalCalc.lagnaRasi, natalCalc.planets);
    const yogas = calculateNatalYogas(natalCalc.lagnaRasi, natalCalc.planets);

    // Calculate Moon total degree across 360
    const moonTotalDeg = (natalMoon.rasiNumber - 1) * 30 + natalMoon.degree + natalMoon.minute / 60;
    const dasha = calculateVimshottariDasha(moonTotalDeg, targetDate, natalCalc.planets, natalCalc.lagnaRasi);

    setNatalPlanets(natalCalc.planets);
    setNatalHouses(nHouses);
    setNatalLagnaRasi(natalCalc.lagnaRasi);
    setNatalMoonRasi(natalCalc.moonRasi);
    setNatalMoonDeg(natalCalc.moonDeg);
    setNatalMoonPada(natalCalc.moonPada);
    setNatalNakshatra(natalCalc.moonNakshatra);
    setChandraEmotional(natalCalc.moonEmotionalSignificance);
    setHousePredictions(hPredictions);
    setNatalYogas(yogas);
    setVimshottariDasha(dasha);

    setSelectedHouse((prev) => {
      const match = prev ? nHouses.find((h) => h.houseNumber === prev.houseNumber) : nHouses[0];
      return match || nHouses[0];
    });
    setSelectedHouseNumber((prev) => prev || 1);
  }, [birthDate, birthTime, selectedCity]);

  const handleSelectHouse = (h: HouseInfo) => {
    setSelectedHouse(h);
    setSelectedHouseNumber(h.houseNumber);
  };

  const handleSelectHouseNumber = (num: number) => {
    setSelectedHouseNumber(num);
    const found = natalHouses.find((h) => h.houseNumber === num);
    if (found) setSelectedHouse(found);
  };

  const conciseLifeReading = useMemo(() => {
    if (natalPlanets.length === 0) return null;
    return generateConciseLifeReading(
      natalPlanets,
      natalHouses,
      natalLagnaRasi,
      currentProfile?.label || currentProfile?.name || 'Seeker',
      vimshottariDasha?.currentLord
    );
  }, [natalPlanets, natalHouses, natalLagnaRasi, currentProfile, vimshottariDasha]);

  // Profile Switching
  const handleSelectProfile = (profile: UserProfile) => {
    onProfileChange(profile.id);
    setAiReading(null);
  };

  const handleSaveProfile = (profileToSave: UserProfile) => {
    const updated = upsertProfile(profileToSave);
    if (onSaveProfile) {
      onSaveProfile(profileToSave);
    } else {
      onUpdateProfiles(updated);
      if (profileToSave.id === activeProfileId) {
        onProfileChange(profileToSave.id);
      }
    }
    setSaveSuccessMsg(`Profile "${profileToSave.name}" details and location saved.`);
    setTimeout(() => setSaveSuccessMsg(null), 4000);
  };

  const handleSaveInlineProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    const updatedProfile: UserProfile = {
      id: currentProfile.id,
      label: editLabel.trim(),
      name: editName.trim(),
      birthDate: editBirthDate,
      birthTime: editBirthTime,
      place: editCity.name,
      latitude: editCity.lat,
      longitude: editCity.lng,
      timezone: editCity.tz,
      gender: editGender,
      notes: editNotes.trim(),
      updatedAt: new Date().toISOString(),
    };
    handleSaveProfile(updatedProfile);
    setIsEditingProfile(false);
  };

  const handleCreateNewProfile = () => {
    const newIndex = profiles.length + 1;
    const newId = `profile-${Date.now()}`;
    const newProfile: UserProfile = {
      id: newId,
      label: `Profile ${newIndex}`,
      name: `Seeker ${newIndex}`,
      birthDate: '1995-01-01',
      birthTime: '12:00',
      place: POPULAR_CITIES[0]?.name || 'New Delhi, India',
      latitude: POPULAR_CITIES[0]?.lat ?? 28.6139,
      longitude: POPULAR_CITIES[0]?.lng ?? 77.2090,
      timezone: POPULAR_CITIES[0]?.tz ?? 5.5,
      gender: 'Male',
      notes: '',
      updatedAt: new Date().toISOString(),
    };
    handleSaveProfile(newProfile);
    onProfileChange(newId);
    setIsEditingProfile(true);
  };

  const handleDeleteProfile = (id: string) => {
    const updated = deleteProfile(id);
    onUpdateProfiles(updated);
    if (activeProfileId === id && updated.length > 0) {
      onProfileChange(updated[0].id);
    }
  };

  useEffect(() => {
    computeBirthPredictions();
  }, [computeBirthPredictions]);

  // AI Birth Kundali Deep Synthesis
  const fetchAiBirthPrediction = async () => {
    setIsLoadingAi(true);
    setAiError(null);
    try {
      const natalLagnaName = VEDIC_RASIS[natalLagnaRasi - 1]?.sanskritName || 'Mesha';
      const natalMoonName = VEDIC_RASIS[natalMoonRasi - 1]?.sanskritName || 'Mesha';

      const res = await fetch('/api/astrology/vedic-prediction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          birthDate,
          birthTime,
          birthPlace: selectedCity.name,
          lagnaRasi: natalLagnaName,
          moonRasi: natalMoonName,
          nakshatra: natalNakshatra,
          activeDasha: vimshottariDasha?.currentLord,
          mode: 'birth-time-reading',
        }),
      });

      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate reading');
      }
      
      setAiReading(data.reading || 'Birth chart synthesis calculated.');
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('503') || err.message?.includes('demand')) {
        setAiError('The cosmic channels are currently busy (High API Demand). Please try again in a few moments.');
      } else {
        setAiError('The stars are temporarily obscured. Please check your connection and try again.');
      }
    } finally {
      setIsLoadingAi(false);
    }
  };

  const filteredPredictions = houseDomainFilter === 'ALL'
    ? housePredictions
    : housePredictions.filter((p) => {
        if (houseDomainFilter === 'CAREER') return p.houseNumber === 10 || p.houseNumber === 6;
        if (houseDomainFilter === 'WEALTH') return p.houseNumber === 2 || p.houseNumber === 11 || p.houseNumber === 5;
        if (houseDomainFilter === 'MARRIAGE') return p.houseNumber === 7 || p.houseNumber === 4;
        if (houseDomainFilter === 'HEALTH') return p.houseNumber === 1 || p.houseNumber === 6 || p.houseNumber === 8;
        if (houseDomainFilter === 'DHARMA') return p.houseNumber === 9 || p.houseNumber === 12;
        return true;
      });

  return (
    <div className="w-full space-y-2">


      {/* FOLDER-STYLE TAB BAR */}
      <div className="border-b border-stone-300 flex items-end gap-1 overflow-x-auto scrollbar-none px-0.5">
        {[
          { id: 'kundali', title: 'Summary' },
          { id: 'life-reading', title: 'Concise Life Reading' },
          { id: 'sarva-bhavas', title: '12 Bhavas' },
          { id: 'moon-sign', title: 'Moon Sign' },
          { id: 'aspects', title: 'Aspects & Guidance' },
          { id: 'shadbala', title: 'Shadbala' },
          { id: 'celestial-wheel', title: '360° Wheel' },
          { id: 'bhava-deck', title: '12 Houses' },
        ].map((tab) => {
          const isActive =
            activeBirthSectionTab === tab.id ||
            (tab.id === 'shadbala' && activeBirthSectionTab === 'coordinates');
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveBirthSectionTab(tab.id as any)}
              className={`px-2.5 py-1 text-[12.5px] whitespace-nowrap shrink-0 cursor-pointer transition-colors border rounded-t-lg rounded-b-none -mb-px ${
                isActive
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              {tab.title}
            </button>
          );
        })}
      </div>

      {/* TAB 1: JANAM KUNDALI (D1) — CLEAN CHART + SIMPLE TABLES */}
      {activeBirthSectionTab === 'kundali' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
            {/* Left: Birth Chart */}
            <div className={`${birthChartLayout === 'wheel' ? 'lg:col-span-12' : 'lg:col-span-6'} flex flex-col items-center space-y-2`}>
              <div className="flex flex-wrap items-center justify-between w-full max-w-[600px] px-1 gap-1">
                <span className="text-[13.5px] font-bold text-stone-700">Chart Layout:</span>
                <div className="flex items-end gap-1">
                  {[
                    { id: 'north', label: 'North' },
                    { id: 'south', label: 'South' },
                    { id: 'wheel', label: '360° Wheel' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setBirthChartLayout(opt.id as any)}
                      className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                        birthChartLayout === opt.id
                          ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                          : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {birthChartLayout === 'north' ? (
                <NorthIndianChart
                  houses={natalHouses}
                  title="Janam Kundali"
                  subtitle="Sidereal D1"
                  showTransitsTogether={false}
                  onSelectHouse={handleSelectHouse}
                  selectedHouseNumber={selectedHouseNumber}
                />
              ) : birthChartLayout === 'south' ? (
                <SouthIndianChart
                  houses={natalHouses}
                  title="Janam Kundali"
                  subtitle="Sidereal D1"
                  onSelectHouse={handleSelectHouse}
                  selectedHouseNumber={selectedHouseNumber}
                />
              ) : (
                <div className="w-full flex justify-center py-1 overflow-x-auto">
                  <NatalZodiacWheel
                    planets={natalPlanets}
                    houses={natalHouses}
                    lagnaRasi={natalLagnaRasi}
                  />
                </div>
              )}
            </div>

            {/* Right: Simple Summary & Yogas Tables */}
            <div className={`${birthChartLayout === 'wheel' ? 'lg:col-span-12' : 'lg:col-span-6'} space-y-3`}>
              <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
                <table className="w-full text-left text-[13.5px] border-collapse">
                  <thead>
                    <tr className="bg-stone-50 border-b border-stone-200">
                      <th colSpan={2} className="px-3.5 py-2 font-vedic font-black text-stone-900 text-[15px]">
                        Birth Summary
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-800">
                    <tr>
                      <td className="px-3.5 py-2 font-semibold text-stone-500 w-2/5">Ascendant (Lagna)</td>
                      <td className="px-3.5 py-2 font-bold">
                        {VEDIC_RASIS[natalLagnaRasi - 1]?.sanskritName} ({VEDIC_RASIS[natalLagnaRasi - 1]?.lord})
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2 font-semibold text-stone-500">Moon Sign (Chandra)</td>
                      <td className="px-3.5 py-2">
                        <button
                          type="button"
                          onClick={() => setActiveBirthSectionTab('moon-sign')}
                          className="font-bold text-sky-800 hover:underline cursor-pointer"
                        >
                          {VEDIC_RASIS[natalMoonRasi - 1]?.sanskritName} ({chandraEmotional?.englishName || ''})
                        </button>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2 font-semibold text-stone-500">Birth Nakshatra</td>
                      <td className="px-3.5 py-2 font-bold">{natalNakshatra} (Pada {natalMoonPada})</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2 font-semibold text-stone-500">Current Dasha</td>
                      <td className="px-3.5 py-2 font-bold text-[#9E2A33]">{vimshottariDasha?.currentLord} Mahadasha</td>
                    </tr>
                    <tr>
                      <td className="px-3.5 py-2 font-semibold text-stone-500">Selected House</td>
                      <td className="px-3.5 py-2 font-semibold">
                        H{selectedHouseNumber} — {selectedHouse?.vedicName} ({selectedHouse?.rasiName}, Lord: {selectedHouse?.signLord})
                      </td>
                    </tr>
                    {chandraEmotional && (
                      <tr>
                        <td className="px-3.5 py-2 font-semibold text-stone-500">Mind Archetype</td>
                        <td className="px-3.5 py-2">{chandraEmotional.coreEmotionalArchetype}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {natalYogas.length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
                  <table className="w-full text-left text-[13.5px] border-collapse">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200 text-stone-700 font-bold">
                        <th className="px-3.5 py-2">Natal Yoga</th>
                        <th className="px-3.5 py-2">Strength</th>
                        <th className="px-3.5 py-2">Effect</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 text-stone-800">
                      {natalYogas.map((yoga) => (
                        <tr key={yoga.name}>
                          <td className="px-3.5 py-2 font-bold text-[#7A1C24] whitespace-nowrap">{yoga.name}</td>
                          <td className="px-3.5 py-2 whitespace-nowrap">{yoga.auspiciousness}</td>
                          <td className="px-3.5 py-2 text-stone-700">{yoga.effect}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* All Planets Quick Table */}
          <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table className="w-full text-left text-[13.5px] border-collapse">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-stone-700 font-bold">
                  <th className="px-3.5 py-2">Planet</th>
                  <th className="px-3.5 py-2">Sign</th>
                  <th className="px-3.5 py-2">Degree</th>
                  <th className="px-3.5 py-2">House</th>
                  <th className="px-3.5 py-2">Nakshatra</th>
                  <th className="px-3.5 py-2">Dignity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {natalPlanets.map((p) => (
                  <tr key={p.name} className="hover:bg-stone-50">
                    <td className="px-3.5 py-1.5 font-bold whitespace-nowrap">{p.symbol} {p.name}</td>
                    <td className="px-3.5 py-1.5">{p.rasiName}</td>
                    <td className="px-3.5 py-1.5 font-mono">{p.degree}°{String(p.minute).padStart(2, '0')}&apos;</td>
                    <td className="px-3.5 py-1.5">H{p.house}</td>
                    <td className="px-3.5 py-1.5">{p.nakshatra} (P{p.pada})</td>
                    <td className="px-3.5 py-1.5">{p.dignity || 'Neutral'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Concise Life Reading Snapshot */}
          {conciseLifeReading && (
            <div className="rounded-xl border border-[#F0D6D1] bg-gradient-to-r from-[#FFF9F8] to-[#FFFDFB] p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-[#9E2A33]" />
                  <h3 className="font-vedic font-bold text-stone-950 text-[15px]">
                    Concise Life Reading Snapshot (संक्षिप्त जीवन फलादेश)
                  </h3>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono font-bold text-[11.5px]">
                    {conciseLifeReading.overallLifeScore}/100 Score
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveBirthSectionTab('life-reading')}
                  className="px-2.5 py-1 rounded-lg bg-[#FFE6E0] hover:bg-[#FFD6CE] text-[#7A1C24] border border-[#DF8A7E] text-[12px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <span>Read Full 7-Pillar Life Reading</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[13px] text-stone-700 leading-relaxed">
                {conciseLifeReading.executiveSummary}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-stone-600 pt-1">
                <span>
                  <strong className="text-stone-800">Atmakaraka:</strong> {conciseLifeReading.atmakaraka.planet} (H{conciseLifeReading.atmakaraka.house})
                </span>
                <span>•</span>
                <span>
                  <strong className="text-stone-800">Ishta Devata:</strong> {conciseLifeReading.karmicRemedies.ishtaDevata}
                </span>
                <span>•</span>
                <span>
                  <strong className="text-stone-800">Dominant Element:</strong> {conciseLifeReading.dominantElement}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: CONCISE LIFE READING */}
      {activeBirthSectionTab === 'life-reading' && conciseLifeReading && (
        <ConciseLifeReadingCard
          reading={conciseLifeReading}
          onNavigateToDasha={onNavigateToDasha}
        />
      )}

      {/* TAB: CHANDRA RASI (MOON SIGN) — SIMPLE TABLE VIEW */}
      {activeBirthSectionTab === 'moon-sign' && (() => {
        const displayedSignNum = selectedExplorationMoonSign || natalMoonRasi;
        const currentChandraData = calculateChandraEmotionalSignificance(displayedSignNum);
        const isCurrentNative = displayedSignNum === natalMoonRasi;

        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-50 rounded-xl border border-stone-200 px-3.5 py-2">
              <span className="font-vedic font-black text-stone-900 text-[16px]">
                Moon Sign (Chandra Rasi)
              </span>
              <select
                value={displayedSignNum}
                onChange={(e) => setSelectedExplorationMoonSign(Number(e.target.value))}
                className="bg-white border border-stone-300 rounded-md px-2.5 py-1 text-[13.5px] font-bold text-stone-900 cursor-pointer"
              >
                {VEDIC_RASIS.map((rasi) => (
                  <option key={rasi.number} value={rasi.number}>
                    {rasi.sanskritName} ({rasi.englishName}){rasi.number === natalMoonRasi ? ' ★ Natal' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
              <table className="w-full text-left text-[13.5px] border-collapse">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200">
                    <th colSpan={2} className="px-3.5 py-2.5 font-vedic font-black text-stone-900 text-[15.5px]">
                      {currentChandraData.symbol} {currentChandraData.sanskritName} ({currentChandraData.englishName})
                      {isCurrentNative ? ' — ★ Your Natal Moon Sign' : ''}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-800">
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500 w-1/3">Element / Ruler / Dignity</td>
                    <td className="px-3.5 py-2 font-semibold">
                      {currentChandraData.element} • {currentChandraData.rulingPlanet} • {currentChandraData.dignity}
                    </td>
                  </tr>
                  {isCurrentNative && (
                    <tr>
                      <td className="px-3.5 py-2 font-semibold text-stone-500">Longitude &amp; Nakshatra</td>
                      <td className="px-3.5 py-2">{natalMoonDeg.toFixed(2)}° • {natalNakshatra} (Pada {natalMoonPada})</td>
                    </tr>
                  )}
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Core Archetype</td>
                    <td className="px-3.5 py-2 font-bold text-stone-900">{currentChandraData.coreEmotionalArchetype}</td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Emotional Mindset</td>
                    <td className="px-3.5 py-2 leading-relaxed">{currentChandraData.emotionalMindset}</td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Inner Needs</td>
                    <td className="px-3.5 py-2">{currentChandraData.innerNeeds}</td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Under Pressure</td>
                    <td className="px-3.5 py-2">{currentChandraData.instinctiveReactions}</td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Strengths</td>
                    <td className="px-3.5 py-2">{currentChandraData.emotionalStrengths.join(' • ')}</td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Triggers</td>
                    <td className="px-3.5 py-2">{currentChandraData.stressTriggers.join(' • ')}</td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Shadow Patterns</td>
                    <td className="px-3.5 py-2">{currentChandraData.shadowPatterns.join(' • ')}</td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Relationships</td>
                    <td className="px-3.5 py-2">{currentChandraData.intimacyAndAttachment}</td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Remedy (Chandra Shanti)</td>
                    <td className="px-3.5 py-2">
                      {currentChandraData.vedicPsychologicalRemedy} (Day: Monday • Metal: Silver • Mantra: Om Som Somaya Namaha)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        );
      })()}

      {/* TAB 2: ASPECT DIPS & RISES (HEALTH, EDUCATION, WEALTH, CAREER, RELATIONSHIPS, MENTAL PEACE) */}
      {activeBirthSectionTab === 'aspects' && (
        <AspectStrengthTrajectoryGraph
          natalPlanets={natalPlanets}
          natalHouses={natalHouses}
          lagnaRasi={natalLagnaRasi}
          userName={name}
          currentTransitPlanets={natalPlanets}
        />
      )}

      {/* TAB: 360° GRAPHICAL CELESTIAL WHEEL & PLANET SKY MAP */}
      {activeBirthSectionTab === 'celestial-wheel' && (
        <div className="w-full py-1">
          <CelestialSkyMapWheel
            livePlanets={natalPlanets}
            natalPlanets={natalPlanets}
            lagnaRasi={natalLagnaRasi}
            seekerName=""
            locationName={selectedCity.name}
          />
        </div>
      )}

      {/* TAB: SHADBALA (SIX-FOLD PLANETARY STRENGTH) & ALL 9 PLANETS */}
      {(activeBirthSectionTab === 'shadbala' || activeBirthSectionTab === 'coordinates') && (
        <div className="space-y-4">
          <div className="flex items-end gap-1 border-b border-stone-300 overflow-x-auto scrollbar-none">
            <button
              type="button"
              onClick={() => setShadbalaSubTab('chart')}
              className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                shadbalaSubTab === 'chart' || !['chart', 'planets'].includes(shadbalaSubTab)
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              6-Fold Chart (Shadbala)
            </button>
            <button
              type="button"
              onClick={() => setShadbalaSubTab('planets')}
              className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                shadbalaSubTab === 'planets'
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              9 Planets Table
            </button>
          </div>

          {/* Subtab 1: Shadbala D3 Chart */}
          {(shadbalaSubTab === 'chart' || !['chart', 'planets'].includes(shadbalaSubTab)) && natalPlanets.length > 0 && (
            <ShadbalaD3Chart
              planets={natalPlanets}
              birthTime={birthTime}
              natalLagnaRasi={natalLagnaRasi}
              latitude={selectedCity.lat}
              longitude={selectedCity.lng}
              selectedPlanet={
                natalPlanets.some((p) => p.name === shadbalaSubTab)
                  ? (shadbalaSubTab as any)
                  : undefined
              }
              onSelectPlanet={(p) => setShadbalaSubTab(p)}
            />
          )}

          {/* Subtab 2: All 9 Planets Natal Planetary Coordinates Table */}
          {shadbalaSubTab === 'planets' && (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-[15.5px] font-vedic font-bold text-stone-900">
                  All 9 Planets Coordinates &amp; Placements (Sidereal Lahiri)
                </h3>
                <span className="text-[13px] text-stone-600">
                  Lagna: <strong className="text-stone-900">{VEDIC_RASIS[natalLagnaRasi - 1]?.sanskritName}</strong> · Moon: <strong className="text-stone-900">{VEDIC_RASIS[natalMoonRasi - 1]?.sanskritName}</strong>
                </span>
              </div>

              <div className="overflow-x-auto border border-stone-200 rounded-lg">
                <table className="w-full text-left text-[13.5px] border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 bg-[#FAF8F5] text-stone-700 font-semibold">
                      <th className="py-2 px-3">Graha</th>
                      <th className="py-2 px-3">Rasi</th>
                      <th className="py-2 px-3">Deg</th>
                      <th className="py-2 px-3">Nakshatra</th>
                      <th className="py-2 px-3">Star Lord</th>
                      <th className="py-2 px-3">KP Sub-Lord</th>
                      <th className="py-2 px-3">House</th>
                      <th className="py-2 px-3">Dignity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {natalPlanets.map((planet) => (
                      <tr key={planet.name} className="hover:bg-stone-50/70">
                        <td className="py-2 px-3 font-semibold text-stone-950 whitespace-nowrap">
                          {planet.symbol} {planet.name} ({planet.englishName})
                        </td>
                        <td className="py-2 px-3 text-stone-900 whitespace-nowrap">
                          {planet.rasiName}
                        </td>
                        <td className="py-2 px-3 text-stone-900 font-mono whitespace-nowrap">
                          {planet.degree}° {planet.minute}&apos;
                        </td>
                        <td className="py-2 px-3 text-stone-900 whitespace-nowrap">
                          {planet.nakshatra} (Pada {planet.pada})
                        </td>
                        <td className="py-2 px-3 text-stone-700 whitespace-nowrap">
                          {planet.nakshatraLord || '—'}
                        </td>
                        <td className="py-2 px-3 font-semibold text-[#9E2A33] whitespace-nowrap">
                          {planet.subLord || '—'}
                        </td>
                        <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">
                          H{planet.house}
                        </td>
                        <td className={`py-2 px-3 font-semibold whitespace-nowrap ${
                          planet.dignity === 'Exalted' || planet.dignity === 'Moolatrikona' || planet.dignity === 'Own'
                            ? 'text-emerald-800'
                            : planet.dignity === 'Debilitated' || planet.dignity === 'Enemy'
                            ? 'text-rose-800'
                            : 'text-stone-700'
                        }`}>
                          {planet.dignity || 'Neutral'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}



      {/* TAB 4: BHAVA DECK — SIMPLE 12 HOUSES TABLE */}
      {activeBirthSectionTab === 'bhava-deck' && (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-left text-[13.5px] border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-stone-700 font-bold">
                <th className="px-3.5 py-2.5">House</th>
                <th className="px-3.5 py-2.5">Bhava</th>
                <th className="px-3.5 py-2.5">Sign &amp; Lord</th>
                <th className="px-3.5 py-2.5">Planets</th>
                <th className="px-3.5 py-2.5">Key Reading</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {natalHouses.map((h) => {
                const pred = housePredictions.find((p) => p.houseNumber === h.houseNumber);
                return (
                  <tr
                    key={h.houseNumber}
                    onClick={() => handleSelectHouseNumber(h.houseNumber)}
                    className={`cursor-pointer ${
                      h.houseNumber === selectedHouseNumber ? 'bg-[#FFF1EE] font-semibold' : 'hover:bg-[#FFF8F6]'
                    }`}
                  >
                    <td className="px-3.5 py-2 font-bold text-[#9E2A33] whitespace-nowrap">H{h.houseNumber}</td>
                    <td className="px-3.5 py-2 font-semibold whitespace-nowrap">{h.vedicName}</td>
                    <td className="px-3.5 py-2 whitespace-nowrap">{h.rasiName} ({h.signLord})</td>
                    <td className="px-3.5 py-2 whitespace-nowrap">
                      {h.planets.length > 0 ? h.planets.map((p) => p.name).join(', ') : '—'}
                    </td>
                    <td className="px-3.5 py-2 text-stone-700">{pred?.prediction || pred?.summary || h.description || '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 5: ALL 12 BHAVAS (NORTH INDIAN COMPREHENSIVE SUITE) */}
      {activeBirthSectionTab === 'sarva-bhavas' && (
        <NorthIndianLifeAspectsTab
          activeProfile={currentProfile}
          profiles={profiles}
          natalPlanets={natalPlanets}
          natalHouses={natalHouses}
          lagnaRasi={natalLagnaRasi}
          onNavigateToMonthly={onNavigateToMonthWise}
          onNavigateToDasha={onNavigateToDasha}
        />
      )}




    </div>
  );
}

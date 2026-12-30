import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { UserProfile, GrahaName } from '../types';
import { calculatePlanetaryPositions, AyanamshaSystem } from '../vedicMath';
import { VEDIC_RASIS } from '../data';
import { PlaceOfBirthInput, PlaceValue } from './PlaceOfBirthInput';
import { CelestialSkyMapWheel } from './CelestialSkyMapWheel';
import { LunarPhaseWidget } from './LunarPhaseWidget';
import {
  getSavedLocation,
  saveLocation,
  getPersistedSetting,
  setPersistedSetting,
} from '../utils/profileStorage';
import {
  generateMonthlyEphemerisGrid,
  generateYearlyAstronomicalMilestones,
  getFixedStarForNakshatra,
  NAKSHATRA_ASTRONOMICAL_DATA,
} from '../utils/ephemerisHelper';
import { getPlanetDirectionInfo } from '../utils/planetDirection';

export interface RetrogradeGuidanceItem {
  title: string;
  sanskritName: string;
  significance: string;
  advice: string;
  chestaBala: string;
}

export const RETROGRADE_GUIDANCE: Record<string, RetrogradeGuidanceItem> = {
  Shani: {
    title: 'Saturn Retrograde (Shani Vakri)',
    sanskritName: 'शनि वक्री',
    significance: 'Heightened karmic accountability and structural re-evaluation. Saturn brings unfinished duties to the forefront.',
    advice: 'Practice patience. Reorganize long-term disciplines, fulfill lingering duties, and avoid cutting corners in commitments.',
    chestaBala: 'Maximum Chesta Bala (Motional Strength) — deep karmic scrutiny.',
  },
  Guru: {
    title: 'Jupiter Retrograde (Guru Vakri)',
    sanskritName: 'गुरु वक्री',
    significance: 'Internalized wisdom and moral discernment. Spiritual expansion shifts from external rituals to philosophical introspection.',
    advice: 'Revisit higher principles, educational pursuits, and financial strategies. Trust intuitive philosophical understanding.',
    chestaBala: 'Elevated Chesta Bala — profound spiritual and ethical contemplation.',
  },
  Mangal: {
    title: 'Mars Retrograde (Mangal Vakri)',
    sanskritName: 'मंगल वक्री',
    significance: 'Intense internal energy drive. Physical assertiveness turns inwards, requiring conscious emotional calibration.',
    advice: 'Channel ambition constructively through discipline and structured efforts. Avoid rash confrontations or hasty physical ventures.',
    chestaBala: 'Elevated Chesta Bala — intense, concentrated psychic and physical energy.',
  },
  Budha: {
    title: 'Mercury Retrograde (Budha Vakri)',
    sanskritName: 'बुध वक्री',
    significance: 'Reflective cognitive processing. Mental speed turns inward, favoring research, editing, and reassessment.',
    advice: 'Double-check communications, travel arrangements, and contracts. Ideal for revising past works and reconnecting with contacts.',
    chestaBala: 'High Chesta Bala — intuitive perception and non-linear logic.',
  },
  Shukra: {
    title: 'Venus Retrograde (Shukra Vakri)',
    sanskritName: 'शुक्र वक्री',
    significance: 'Re-examination of relationship dynamics, aesthetic tastes, and value systems. Past associations often re-emerge.',
    advice: 'Reassess heart-centered boundaries and self-worth. Postpone non-essential lavish expenditures or impulsive relationship ultimatums.',
    chestaBala: 'Elevated Chesta Bala — deep re-evaluation of love, art, and values.',
  },
  Rahu: {
    title: 'Rahu (North Node - Permanent Reverse Motion)',
    sanskritName: 'राहु वक्री',
    significance: 'Continuous reverse motion (Pratikula). Directs evolutionary hunger and unconventional pathways in its transit house.',
    advice: 'Maintain mental clarity against illusions. Discern authentic personal destiny from superficial obsessions.',
    chestaBala: 'Permanent reverse orbit — intensifies worldly desire and innovation.',
  },
  Ketu: {
    title: 'Ketu (South Node - Permanent Reverse Motion)',
    sanskritName: 'केतु वक्री',
    significance: 'Continuous reverse motion (Pratikula). Prompts spiritual detachment and release of past-life karmic burdens.',
    advice: 'Cultivate non-attachment, deep meditation, and surrender rigid expectations in transited domains.',
    chestaBala: 'Permanent reverse orbit — facilitates inner liberation and spiritual insight.',
  },
};

interface AstronomicalEphemerisTabProps {
  activeProfile?: UserProfile;
  profiles?: UserProfile[];
  onProfileChange?: (id: string) => void;
}

export type EphemerisViewMode = 'current' | 'monthly' | 'yearly' | 'multidecade';

export function AstronomicalEphemerisTab({
  activeProfile,
  profiles = [],
  onProfileChange,
}: AstronomicalEphemerisTabProps) {
  const today = new Date();
  
  // Location State
  const [selectedCity, setSelectedCity] = useState<PlaceValue>(() => {
    return getSavedLocation('ephemeris', {
      name: activeProfile?.place || 'New Delhi, India',
      lat: activeProfile?.latitude || 28.6139,
      lng: activeProfile?.longitude || 77.209,
      tz: activeProfile?.timezone || 5.5,
    });
  });

  const handleCityChange = (newCity: PlaceValue) => {
    setSelectedCity(newCity);
    saveLocation('ephemeris', newCity);
  };

  // Controls
  const [viewMode, setViewModeState] = useState<EphemerisViewMode>(() =>
    getPersistedSetting<EphemerisViewMode>('ephemeris_view_mode', 'current')
  );
  const setViewMode = (mode: EphemerisViewMode) => {
    setViewModeState(mode);
    setPersistedSetting('ephemeris_view_mode', mode);
  };

  const [ayanamshaSystem, setAyanamshaSystemState] = useState<AyanamshaSystem>(() =>
    getPersistedSetting<AyanamshaSystem>('ephemeris_ayanamsha', 'Lahiri')
  );
  const setAyanamshaSystem = (sys: AyanamshaSystem) => {
    setAyanamshaSystemState(sys);
    setPersistedSetting('ephemeris_ayanamsha', sys);
  };
  
  // Monthly State
  const [selectedYear, setSelectedYear] = useState<number>(today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(today.getMonth()); // 0 - 11
  const [planetFilter, setPlanetFilter] = useState<GrahaName | 'All'>('All');

  // Multi-Decade Custom Date Picker State
  const [customDateStr, setCustomDateStr] = useState<string>(
    today.toISOString().split('T')[0]
  );

  // Natal Chart Coordinates
  const seekerName = activeProfile?.name || 'Seeker';
  const birthDate = activeProfile?.birthDate || '1990-05-18';
  const birthTime = activeProfile?.birthTime || '07:30';

  const natalCalc = useMemo(() => {
    const d = new Date(`${birthDate}T${birthTime}:00`);
    return calculatePlanetaryPositions(
      d,
      activeProfile?.latitude || 28.6139,
      activeProfile?.longitude || 77.209,
      ayanamshaSystem
    );
  }, [birthDate, birthTime, activeProfile, ayanamshaSystem]);

  // Current Live Ephemeris
  const liveCalc = useMemo(() => {
    return calculatePlanetaryPositions(
      today,
      selectedCity.lat,
      selectedCity.lng,
      ayanamshaSystem
    );
  }, [selectedCity, ayanamshaSystem]);

  // Retrograde Banner Expansion State
  const [isRetrogradeBannerExpanded, setIsRetrogradeBannerExpanded] = useState<boolean>(true);

  // Retrograde calculations based on current date
  const retrogradePlanets = useMemo(() => {
    return liveCalc.planets.filter((p) => p.isRetrograde && p.name !== 'Lagna');
  }, [liveCalc.planets]);

  const majorRetrogradePlanets = useMemo(() => {
    return retrogradePlanets.filter((p) => p.name !== 'Rahu' && p.name !== 'Ketu');
  }, [retrogradePlanets]);

  const nodalRetrogradePlanets = useMemo(() => {
    return retrogradePlanets.filter((p) => p.name === 'Rahu' || p.name === 'Ketu');
  }, [retrogradePlanets]);

  // Keep reference to seekerName & nodalRetrogradePlanets for clean usage
  const _retrogradeSummaryText =
    majorRetrogradePlanets.length > 0
      ? `${majorRetrogradePlanets.length} major graha(s) Vakri (${majorRetrogradePlanets.map((p) => p.name).join(', ')})`
      : `All major grahas direct (${nodalRetrogradePlanets.map((p) => p.name).join(' & ')} always retrograde)`;

  // Monthly Grid Calculation
  const monthlyEphemerisData = useMemo(() => {
    return generateMonthlyEphemerisGrid(
      selectedYear,
      selectedMonth,
      selectedCity.lat,
      selectedCity.lng,
      ayanamshaSystem,
      natalCalc.lagnaRasi
    );
  }, [selectedYear, selectedMonth, selectedCity, ayanamshaSystem, natalCalc.lagnaRasi]);

  // Yearly Astronomical Milestones
  const yearlyMilestones = useMemo(() => {
    return generateYearlyAstronomicalMilestones(
      selectedYear,
      selectedCity.lat,
      selectedCity.lng,
      natalCalc.lagnaRasi
    );
  }, [selectedYear, selectedCity, natalCalc.lagnaRasi]);

  // Custom Scrubber Ephemeris Date Calculation
  const customScrubberCalc = useMemo(() => {
    const targetDate = new Date(`${customDateStr}T12:00:00`);
    if (isNaN(targetDate.getTime())) return null;
    return {
      date: targetDate,
      calc: calculatePlanetaryPositions(
        targetDate,
        selectedCity.lat,
        selectedCity.lng,
        ayanamshaSystem
      ),
    };
  }, [customDateStr, selectedCity, ayanamshaSystem]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const grahaOptions: { id: GrahaName | 'All'; label: string }[] = [
    { id: 'All', label: 'All 9 Grahas' },
    { id: 'Surya', label: 'Surya (Sun)' },
    { id: 'Chandra', label: 'Chandra (Moon)' },
    { id: 'Mangal', label: 'Mangal (Mars)' },
    { id: 'Budha', label: 'Budha (Mercury)' },
    { id: 'Guru', label: 'Guru (Jupiter)' },
    { id: 'Shukra', label: 'Shukra (Venus)' },
    { id: 'Shani', label: 'Shani (Saturn)' },
    { id: 'Rahu', label: 'Rahu (North Node)' },
    { id: 'Ketu', label: 'Ketu (South Node)' },
  ];

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-5 text-stone-800">
      {/* Minimal Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-stone-200 pb-3">
        <div>
          <h1 className="font-vedic font-bold text-[18px] text-stone-950">
            Astronomical Ephemeris &amp; Nakshatra Transits ({seekerName})
          </h1>
          <p className="text-[13px] text-stone-600">
            Sidereal coordinates, fixed star nakshatras, and daily/monthly/yearly transits ({selectedCity.name}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            value={ayanamshaSystem}
            onChange={(e) => setAyanamshaSystem(e.target.value as AyanamshaSystem)}
            className="bg-white border border-stone-300 text-stone-900 font-semibold text-[12px] rounded px-2.5 py-1.5 focus:outline-none cursor-pointer"
          >
            <option value="Lahiri">NC Lahiri (Chitra Paksha)</option>
            <option value="KP">KP (Krishnamurti)</option>
            <option value="Raman">BV Raman</option>
            <option value="TrueChitra">True Chitra</option>
          </select>

          <div className="w-60">
            <PlaceOfBirthInput
              id="ephemeris-city-search"
              value={selectedCity.name}
              latitude={selectedCity.lat}
              longitude={selectedCity.lng}
              timezone={selectedCity.tz}
              onChange={handleCityChange}
              label=""
              placeholder="Observation Point..."
              compact
            />
          </div>
        </div>
      </div>

      {/* Folder-Style View Mode Switcher */}
      <div className="flex items-end gap-1.5 border-b border-stone-300 overflow-x-auto scrollbar-none">
        {[
          { id: 'current', label: 'Current Sky & Nakshatra' },
          { id: 'monthly', label: 'Monthly Ephemeris Grid' },
          { id: 'yearly', label: 'Yearly Ingresses & Eclipses' },
          { id: 'multidecade', label: 'Multi-Decade Timeline' },
        ].map((tab) => {
          const isActive = viewMode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewMode(tab.id as any)}
              className={`px-3 py-1.5 rounded-t-lg rounded-b-none border -mb-px text-[12.5px] font-vedic transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Retrograde Motion Summary (Toggleable) */}
      <section className="space-y-2.5 border-b border-stone-200 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-[13.5px]">
            <strong className="text-stone-950">Retrograde Status (Vakri):</strong>{' '}
            <span className="text-stone-700">{_retrogradeSummaryText}</span>
          </div>
          <button
            type="button"
            onClick={() => setIsRetrogradeBannerExpanded(!isRetrogradeBannerExpanded)}
            className="px-2.5 py-1 rounded border border-stone-300 bg-white hover:bg-stone-50 text-stone-700 text-[12px] font-medium flex items-center gap-1 cursor-pointer"
          >
            <span>{isRetrogradeBannerExpanded ? 'Hide Retrograde Details' : 'Show Retrograde Details'}</span>
            {isRetrogradeBannerExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {isRetrogradeBannerExpanded && (
          <div className="space-y-2">
            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                    <th className="px-3.5 py-2">Graha</th>
                    <th className="px-3.5 py-2">Sign &amp; Position</th>
                    <th className="px-3.5 py-2">Nakshatra / House</th>
                    <th className="px-3.5 py-2">Astrological Impact &amp; Guidance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-800">
                  {retrogradePlanets.map((p) => {
                    const guidance = RETROGRADE_GUIDANCE[p.name];
                    const dirInfo = getPlanetDirectionInfo(p.name);
                    const houseFromNatal = natalCalc.lagnaRasi
                      ? ((p.rasiNumber - natalCalc.lagnaRasi + 12) % 12) + 1
                      : p.house;
                    return (
                      <tr key={p.name}>
                        <td className="px-3.5 py-2 font-bold whitespace-nowrap">
                          {p.symbol} {p.name} ({p.englishName})
                        </td>
                        <td className="px-3.5 py-2 whitespace-nowrap">
                          {p.rasiName} {p.degree}°{p.minute}&apos; ({dirInfo.compassDirection})
                        </td>
                        <td className="px-3.5 py-2 whitespace-nowrap">
                          {p.nakshatra} (P{p.pada}) • Natal H{houseFromNatal}
                        </td>
                        <td className="px-3.5 py-2 text-stone-700">
                          {guidance ? `${guidance.significance} ${guidance.advice}` : 'Retrograde motion active.'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-[12.5px] text-stone-600">
              Retrograde planets are closer to Earth (Perigee), gaining high <em>Chesta Bala</em> (motional strength) and encouraging internal review rather than hasty external action.
            </p>
          </div>
        )}
      </section>

      {/* MODE 1: CURRENT LIVE SKY & NAKSHATRA */}
      {viewMode === 'current' && (
        <div className="space-y-5">
          <CelestialSkyMapWheel
            livePlanets={liveCalc.planets}
            natalPlanets={natalCalc.planets}
            lagnaRasi={natalCalc.lagnaRasi}
            seekerName=""
            locationName={selectedCity.name}
          />

          <LunarPhaseWidget
            currentPlanets={liveCalc.planets}
            natalPlanets={natalCalc.planets}
            natalLagnaRasi={natalCalc.lagnaRasi}
            currentDate={today}
            locationName={selectedCity.name}
          />

          <section className="space-y-2.5">
            <h3 className="font-vedic font-bold text-stone-950 text-[15px]">
              Today&apos;s Astronomical Placements ({today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })})
            </h3>
            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                    <th className="px-3.5 py-2">Graha</th>
                    <th className="px-3.5 py-2">Sign (Rasi)</th>
                    <th className="px-3.5 py-2">Degree</th>
                    <th className="px-3.5 py-2">Nakshatra &amp; Fixed Star</th>
                    <th className="px-3.5 py-2">KP Sub-Lord</th>
                    <th className="px-3.5 py-2">Direction / Digbala</th>
                    <th className="px-3.5 py-2">Natal House</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-800">
                  {liveCalc.planets.map((p) => {
                    const fixedStar = getFixedStarForNakshatra(p.nakshatra);
                    const houseFromNatal = natalCalc.lagnaRasi
                      ? ((p.rasiNumber - natalCalc.lagnaRasi + 12) % 12) + 1
                      : p.house;
                    const dirInfo = getPlanetDirectionInfo(p.name);

                    return (
                      <tr key={p.name}>
                        <td className="px-3.5 py-2 font-bold whitespace-nowrap">
                          {p.symbol} {p.name} ({p.englishName}){p.isRetrograde ? ' (R)' : ''}
                        </td>
                        <td className="px-3.5 py-2 whitespace-nowrap">
                          {p.rasiName} ({VEDIC_RASIS[p.rasiNumber - 1]?.westernEquivalent})
                        </td>
                        <td className="px-3.5 py-2 font-mono whitespace-nowrap">
                          {p.degree}° {p.minute}&apos;
                        </td>
                        <td className="px-3.5 py-2">
                          {p.nakshatra} (P{p.pada}, Lord: {p.nakshatraLord || '—'})
                          {fixedStar ? ` • Star: ${fixedStar.fixedStar}` : ''}
                        </td>
                        <td className="px-3.5 py-2 whitespace-nowrap">{p.subLord || '—'}</td>
                        <td className="px-3.5 py-2 whitespace-nowrap">
                          {dirInfo.compassDirection} (Digbala H{dirInfo.digbalaHouse})
                        </td>
                        <td className="px-3.5 py-2 font-semibold whitespace-nowrap">H{houseFromNatal}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* MODE 2: MONTHLY EPHEMERIS GRID */}
      {viewMode === 'monthly' && (
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (selectedMonth === 0) {
                    setSelectedMonth(11);
                    setSelectedYear((y) => y - 1);
                  } else {
                    setSelectedMonth((m) => m - 1);
                  }
                }}
                className="p-1.5 rounded bg-white border border-stone-300 text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(parseInt(e.target.value, 10))}
                className="bg-white border border-stone-300 text-stone-900 text-[12px] font-semibold rounded px-2 py-1 cursor-pointer"
              >
                {monthNames.map((mName, idx) => (
                  <option key={mName} value={idx}>{mName}</option>
                ))}
              </select>

              <input
                type="number"
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value, 10) || today.getFullYear())}
                className="w-20 bg-white border border-stone-300 text-stone-900 text-[12px] font-semibold rounded px-2 py-1 text-center"
              />

              <button
                type="button"
                onClick={() => {
                  if (selectedMonth === 11) {
                    setSelectedMonth(0);
                    setSelectedYear((y) => y + 1);
                  } else {
                    setSelectedMonth((m) => m + 1);
                  }
                }}
                className="p-1.5 rounded bg-white border border-stone-300 text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedYear(today.getFullYear());
                  setSelectedMonth(today.getMonth());
                }}
                className="px-2.5 py-1 rounded bg-[#FFE6E0] hover:bg-[#FFD6CE] text-[#7A1C24] border border-[#DF8A7E] text-[12px] font-semibold cursor-pointer"
              >
                Current Month
              </button>
            </div>

            <div className="flex items-center gap-2 text-[12.5px]">
              <span className="font-semibold text-stone-600">Planet:</span>
              <select
                value={planetFilter}
                onChange={(e) => setPlanetFilter(e.target.value as any)}
                className="bg-white border border-stone-300 text-stone-900 font-semibold text-[12px] rounded px-2 py-1 cursor-pointer"
              >
                {grahaOptions.map((g) => (
                  <option key={g.id} value={g.id}>{g.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto max-h-[580px] overflow-y-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left border-collapse text-[12px]">
              <thead className="sticky top-0 bg-[#FAF8F5] z-10 border-b border-stone-200 text-stone-800 font-semibold">
                <tr>
                  <th className="py-2 px-2.5">Date</th>
                  <th className="py-2 px-2.5">Day</th>
                  {(planetFilter === 'All' ? ['Surya', 'Chandra', 'Mangal', 'Budha', 'Guru', 'Shukra', 'Shani', 'Rahu', 'Ketu'] : [planetFilter]).map((p) => (
                    <th key={p} className="py-2 px-2.5">{p}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {monthlyEphemerisData.map((row) => (
                  <tr key={row.dayOfMonth} className="hover:bg-stone-50">
                    <td className="py-1.5 px-2.5 font-semibold text-stone-950 whitespace-nowrap">
                      {row.dayOfMonth} {monthNames[selectedMonth].slice(0, 3)}
                    </td>
                    <td className="py-1.5 px-2.5 text-stone-600">{row.dayOfWeek}</td>
                    {(planetFilter === 'All' ? ['Surya', 'Chandra', 'Mangal', 'Budha', 'Guru', 'Shukra', 'Shani', 'Rahu', 'Ketu'] : [planetFilter]).map((pName) => {
                      const pData = row.planets[pName as GrahaName];
                      if (!pData) return <td key={pName} className="py-1.5 px-2.5">—</td>;
                      return (
                        <td key={pName} className="py-1.5 px-2.5 whitespace-nowrap">
                          <div className="font-semibold text-stone-900">
                            {pData.rasiName} {pData.degree}°{pData.minute}&apos;{pData.isRetrograde ? ' (R)' : ''}
                          </div>
                          <div className="text-[10.5px] text-stone-500">
                            {pData.nakshatra} (P{pData.pada})
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* MODE 3: YEARLY INGRESSES & CELESTIAL EVENTS */}
      {viewMode === 'yearly' && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-vedic font-bold text-stone-950 text-[15px]">
              Annual Ingresses &amp; Eclipse Events — {selectedYear}
            </h3>
            <div className="flex items-center gap-2 text-[12.5px]">
              <span className="font-semibold text-stone-600">Year:</span>
              <input
                type="number"
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value, 10) || today.getFullYear())}
                className="w-20 bg-white border border-stone-300 text-stone-900 text-[12px] font-semibold rounded px-2 py-1 text-center"
              />
            </div>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="px-3.5 py-2">Date</th>
                  <th className="px-3.5 py-2">Graha</th>
                  <th className="px-3.5 py-2">Event</th>
                  <th className="px-3.5 py-2">Description &amp; Natal House</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {yearlyMilestones.map((evt, idx) => (
                  <tr key={idx}>
                    <td className="px-3.5 py-2 font-semibold whitespace-nowrap">{evt.dateStr}</td>
                    <td className="px-3.5 py-2 font-bold whitespace-nowrap">{evt.planet} ({evt.planetEnglish})</td>
                    <td className="px-3.5 py-2 whitespace-nowrap">{evt.eventType}</td>
                    <td className="px-3.5 py-2">
                      {evt.description}
                      {evt.natalHouseImpact ? ` (${evt.natalHouseImpact})` : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* MODE 4: MULTI-DECADE TIMELINE NAVIGATOR */}
      {viewMode === 'multidecade' && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
              {[
                { label: 'Birth Date', date: birthDate },
                { label: '1980', date: '1980-01-01' },
                { label: '1990', date: '1990-01-01' },
                { label: '2000', date: '2000-01-01' },
                { label: '2010', date: '2010-01-01' },
                { label: '2020', date: '2020-01-01' },
                { label: 'Today', date: today.toISOString().split('T')[0] },
                { label: '2030', date: '2030-01-01' },
                { label: '2040', date: '2040-01-01' },
                { label: '2050', date: '2050-01-01' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setCustomDateStr(preset.date)}
                  className={`px-2.5 py-1 rounded border font-medium cursor-pointer ${
                    customDateStr === preset.date
                      ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                      : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3]'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-[12.5px]">
              <span className="font-semibold text-stone-700">Date:</span>
              <input
                type="date"
                value={customDateStr}
                onChange={(e) => setCustomDateStr(e.target.value)}
                className="bg-white border border-stone-300 text-stone-900 font-semibold rounded px-2 py-1 text-[12px]"
              />
            </div>
          </div>

          {customScrubberCalc && (
            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                    <th className="px-3.5 py-2">Graha</th>
                    <th className="px-3.5 py-2">Sign</th>
                    <th className="px-3.5 py-2">Degree</th>
                    <th className="px-3.5 py-2">Nakshatra</th>
                    <th className="px-3.5 py-2">Motion</th>
                    <th className="px-3.5 py-2">Natal House</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-800">
                  {customScrubberCalc.calc.planets.map((p) => {
                    const houseFromNatal = natalCalc.lagnaRasi
                      ? ((p.rasiNumber - natalCalc.lagnaRasi + 12) % 12) + 1
                      : p.house;
                    return (
                      <tr key={p.name}>
                        <td className="px-3.5 py-2 font-bold">{p.symbol} {p.name} ({p.englishName})</td>
                        <td className="px-3.5 py-2">{p.rasiName}</td>
                        <td className="px-3.5 py-2 font-mono">{p.degree}° {p.minute}&apos;</td>
                        <td className="px-3.5 py-2">{p.nakshatra} (P{p.pada})</td>
                        <td className="px-3.5 py-2">{p.isRetrograde ? 'Vakri (R)' : 'Margi'}</td>
                        <td className="px-3.5 py-2 font-semibold">H{houseFromNatal}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* 27 Nakshatras & Fixed Astronomical Stars Reference Table */}
      <section className="space-y-2.5 pt-2 border-t border-stone-200">
        <div className="flex items-center justify-between">
          <h3 className="font-vedic font-bold text-stone-950 text-[15px]">
            27 Nakshatras &amp; Fixed Stars Reference
          </h3>
          <span className="text-[12px] text-stone-500">360° Sidereal Zodiac • 13°20&apos; per Nakshatra</span>
        </div>

        <div className="overflow-x-auto max-h-72 overflow-y-auto border border-stone-200 rounded-lg">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead className="sticky top-0 bg-[#FAF8F5] z-10 border-b border-stone-200 text-stone-700 font-semibold">
              <tr>
                <th className="px-3.5 py-2">#</th>
                <th className="px-3.5 py-2">Nakshatra</th>
                <th className="px-3.5 py-2">Lord</th>
                <th className="px-3.5 py-2">Fixed Star</th>
                <th className="px-3.5 py-2">Constellation &amp; Deity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {NAKSHATRA_ASTRONOMICAL_DATA.map((nak) => (
                <tr key={nak.id}>
                  <td className="px-3.5 py-1.5 font-mono text-stone-500">{nak.id}</td>
                  <td className="px-3.5 py-1.5 font-bold whitespace-nowrap">{nak.name} ({nak.sanskritName})</td>
                  <td className="px-3.5 py-1.5 whitespace-nowrap">{nak.lord}</td>
                  <td className="px-3.5 py-1.5">{nak.fixedStar}</td>
                  <td className="px-3.5 py-1.5 text-stone-600">{nak.constellation} • {nak.deity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

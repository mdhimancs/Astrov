import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Calendar,
  Sparkles,
  ArrowRight,
  Compass,
  Loader2,
  Clock,
  User,
  ShieldAlert,
  BookOpen,
} from 'lucide-react';
import { ProfileSelector } from './ProfileSelector';
import { MonthWisePredictions } from './MonthWisePredictions';
import { WeeklyPredictions } from './WeeklyPredictions';
import { YearlyPredictions } from './YearlyPredictions';
import { UnifiedPlanetaryImpactTable } from './UnifiedPlanetaryImpactTable';
import { VedicReadingsObservations } from './VedicReadingsObservations';
import {
  calculatePlanetaryPositions,
  checkSadeSati,
  calculateDetailedPlanetaryMovements,
  generateMonthWiseTransitPredictions,
  generateWeeklyPredictions,
  calculateYearlyPredictions,
  generateCategorizedDosAndDonts,
  calculateUnifiedPlanetaryTable,
} from '../vedicMath';
import {
  PlanetPosition,
  UserProfile,
  MonthWiseTransitPrediction,
  YearlyPrediction,
  PlanetaryMovementDetail,
  TransitDosAndDonts,
  PlanetaryImpactRecord,
} from '../types';
import { POPULAR_CITIES, VEDIC_RASIS } from '../data';
import { PlaceOfBirthInput, PlaceValue } from './PlaceOfBirthInput';
import {
  getSavedProfiles,
  upsertProfile,
  deleteProfile,
  getActiveProfileId,
  setActiveProfileId,
} from '../utils/profileStorage';

interface MonthWisePredictionsTabProps {
  activeProfileId: string;
  profiles: UserProfile[];
  onNavigateToBirthTime?: () => void;
}

export function MonthWisePredictionsTab({
  activeProfileId,
  profiles,
  onNavigateToBirthTime
}: MonthWisePredictionsTabProps) {
  const currentProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];

  // Seeker details state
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

  // Sync state when profile changes
  useEffect(() => {
    if (currentProfile) {
      setName(currentProfile.name);
      setBirthDate(currentProfile.birthDate);
      setBirthTime(currentProfile.birthTime);
      setSelectedCity({
        name: currentProfile.place,
        lat: currentProfile.latitude ?? 28.6139,
        lng: currentProfile.longitude ?? 77.2090,
        tz: currentProfile.timezone ?? 5.5,
      });
    }
  }, [currentProfile]);

  // Current date helpers for dynamic default selection
  const now = new Date();
  const currentActualMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const currentActualYear = now.getFullYear();

  // Selected Month Key for Month-wise Predictions dropdown & Selected Year for Yearly Predictions (defaults to current month & year)
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  const [selectedYear, setSelectedYear] = useState<number>(() => new Date().getFullYear());
  const [readingScope, setReadingScope] = useState<
    'weekly' | 'monthly' | 'yearly' | 'observations' | 'impacts'
  >('weekly');

  const [sadeSati, setSadeSati] = useState<{
    inSadeSati: boolean;
    phase: string;
    description: string;
  }>({
    inSadeSati: false,
    phase: 'None',
    description: 'Saturn transit is supportive.',
  });

  const [natalLagnaRasi, setNatalLagnaRasi] = useState<number>(1);
  const [natalMoonRasi, setNatalMoonRasi] = useState<number>(1);
  const [natalNakshatra, setNatalNakshatra] = useState<string>('Ashwini');
  const [natalPlanets, setNatalPlanets] = useState<PlanetPosition[]>([]);
  const [transitPlanets, setTransitPlanets] = useState<PlanetPosition[]>([]);
  const [detailedMovements, setDetailedMovements] = useState<PlanetaryMovementDetail[]>([]);
  const [monthlyPredictions, setMonthlyPredictions] = useState<MonthWiseTransitPrediction[]>([]);
  const [yearlyPredictions, setYearlyPredictions] = useState<YearlyPrediction[]>([]);
  const [dosAndDonts, setDosAndDonts] = useState<TransitDosAndDonts | null>(null);
  const [unifiedImpactRecords, setUnifiedImpactRecords] = useState<PlanetaryImpactRecord[]>([]);

  const weeklyPredictions = useMemo(() => {
    return generateWeeklyPredictions(selectedMonthKey, natalMoonRasi, natalLagnaRasi, sadeSati.inSadeSati);
  }, [selectedMonthKey, natalMoonRasi, natalLagnaRasi, sadeSati.inSadeSati]);

  // Compute Transits & Month-wise Predictions
  const computeTransitsAndMonthly = useCallback((
    targetDate: string = birthDate,
    targetTime: string = birthTime,
    targetCity = selectedCity,
    targetMonth: string = selectedMonthKey
  ) => {
    if (!targetDate || !targetTime) return;

    const [year, month, day] = targetDate.split('-').map(Number);
    const [hour, minute] = targetTime.split(':').map(Number);
    if (isNaN(year) || isNaN(month) || isNaN(day)) return;
    const birthDateTime = new Date(year, month - 1, day, hour, minute);

    const natalCalc = calculatePlanetaryPositions(
      birthDateTime,
      targetCity.lat,
      targetCity.lng
    );

    // Calculate transit for the 15th of the selected month so planetary positions & houses reflect the chosen month
    const fallbackMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
    const [tYear, tMonth] = (targetMonth || fallbackMonth).split('-').map(Number);
    const transitDate = new Date(tYear, tMonth - 1, 15, 12, 0, 0);

    const transitCalc = calculatePlanetaryPositions(
      transitDate,
      targetCity.lat,
      targetCity.lng
    );

    const natalMoon = natalCalc.planets.find((p) => p.name === 'Chandra') || natalCalc.planets[1];
    const transitSaturn = transitCalc.planets.find((p) => p.name === 'Shani') || transitCalc.planets[7];

    const sadeSatiResult = checkSadeSati(natalMoon.rasiNumber, transitSaturn.rasiNumber);
    const detailedMovs = calculateDetailedPlanetaryMovements(natalCalc.lagnaRasi, natalMoon.rasiNumber, transitCalc.planets);
    const mPredictions = generateMonthWiseTransitPredictions(
      natalMoon.rasiNumber,
      natalCalc.lagnaRasi,
      sadeSatiResult.inSadeSati,
      targetMonth
    );
    const yPredictions = calculateYearlyPredictions(
      natalCalc.lagnaRasi,
      natalMoon.rasiNumber,
      targetDate,
      sadeSatiResult.inSadeSati,
      natalCalc.planets
    );
    const dAndDonts = generateCategorizedDosAndDonts(transitCalc.planets, sadeSatiResult.inSadeSati);
    const uRecords = calculateUnifiedPlanetaryTable(natalCalc.lagnaRasi, natalMoon.rasiNumber, transitCalc.planets, targetMonth);

    setNatalLagnaRasi(natalCalc.lagnaRasi);
    setNatalMoonRasi(natalMoon.rasiNumber);
    setNatalNakshatra(natalMoon.nakshatra);
    setNatalPlanets(natalCalc.planets);

    setTransitPlanets(transitCalc.planets);
    setDetailedMovements(detailedMovs);
    setMonthlyPredictions(mPredictions);
    setYearlyPredictions(yPredictions);
    setDosAndDonts(dAndDonts);
    setUnifiedImpactRecords(uRecords);
    setSadeSati(sadeSatiResult);
  }, [birthDate, birthTime, selectedCity, selectedMonthKey]);

  useEffect(() => {
    computeTransitsAndMonthly();
  }, [computeTransitsAndMonthly]);

  const handleMonthChange = (monthKey: string) => {
    setSelectedMonthKey(monthKey);
    const yr = parseInt(monthKey.split('-')[0] || '2026', 10);
    if (!isNaN(yr)) {
      setSelectedYear(yr);
    }
    computeTransitsAndMonthly(birthDate, birthTime, selectedCity, monthKey);
  };

  const handleYearChange = (year: number) => {
    setSelectedYear(year);
    const matchingMonth = monthlyPredictions.find((m) => m.monthKey.startsWith(String(year)));
    if (matchingMonth) {
      setSelectedMonthKey(matchingMonth.monthKey);
      computeTransitsAndMonthly(birthDate, birthTime, selectedCity, matchingMonth.monthKey);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-4">
      {/* Minimal Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
        <div>
          <h2 className="font-vedic font-bold text-stone-900">
            Monthly &amp; Yearly Readings
          </h2>
          <p className="text-stone-600 text-[12.5px]">
            {name} · Lagna: <strong>{VEDIC_RASIS[natalLagnaRasi - 1]?.sanskritName}</strong> · Moon: <strong>{VEDIC_RASIS[natalMoonRasi - 1]?.sanskritName}</strong>
          </p>
        </div>

        {onNavigateToBirthTime && (
          <button
            type="button"
            onClick={onNavigateToBirthTime}
            className="text-[12.5px] font-semibold text-[#9E2A33] hover:text-[#7A1C24] flex items-center gap-1 cursor-pointer"
          >
            <span>Birth Charts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Folder-Style Tab Bar */}
      <div className="flex flex-nowrap items-end gap-1 overflow-x-auto scrollbar-none border-b border-stone-300 text-[13px]">
        {[
          { id: 'weekly', title: 'Weekly Forecast' },
          { id: 'monthly', title: 'Monthly Reading' },
          { id: 'yearly', title: 'Yearly & Life-Path' },
          { id: 'observations', title: 'Observations' },
          { id: 'impacts', title: 'Planetary Impacts' },
        ].map((card) => {
          const isActive = readingScope === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setReadingScope(card.id as any)}
              className={`px-3.5 py-2 border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isActive
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              {card.title}
            </button>
          );
        })}
      </div>

      {/* CARD 0: WEEKLY PREDICTIONS COMPONENT */}
      {readingScope === 'weekly' && (
        <WeeklyPredictions
          weeklyPredictions={weeklyPredictions}
          userName={name}
          selectedMonthKey={selectedMonthKey}
        />
      )}

      {/* CARD 1: MONTH-WISE PREDICTIONS COMPONENT */}
      {readingScope === 'monthly' && (
        <MonthWisePredictions
          monthlyPredictions={monthlyPredictions}
          userName={name}
          selectedMonthKey={selectedMonthKey}
          onSelectMonthKey={handleMonthChange}
        />
      )}

      {/* CARD 2: YEARLY PREDICTIONS & COMPREHENSIVE LIFE-PATH FORECAST MODULE */}
      {readingScope === 'yearly' && (
        <YearlyPredictions
          yearlyPredictions={yearlyPredictions}
          selectedYear={selectedYear}
          onSelectYear={handleYearChange}
          userName={name}
          birthDate={birthDate}
          birthTime={birthTime}
          birthPlace={selectedCity.name}
          natalLagnaRasi={natalLagnaRasi}
          natalMoonRasi={natalMoonRasi}
          natalNakshatra={natalNakshatra}
          natalPlanets={natalPlanets}
          monthlyPredictions={monthlyPredictions}
          selectedMonthKey={selectedMonthKey}
          onSelectMonthKey={handleMonthChange}
        />
      )}

      {/* CARD 3: VEDIC READINGS & OBSERVATIONS (Family, Relatives, Home, Health/Wealth, Education) */}
      {readingScope === 'observations' && (
        <VedicReadingsObservations
          natalPlanets={natalPlanets}
          natalLagnaRasi={natalLagnaRasi}
          natalMoonRasi={natalMoonRasi}
          userName={name}
        />
      )}

      {/* CARD 4: THE SINGLE UNIFIED MASTER TABLE: PLANETARY CHANGES & IMPACTS */}
      {readingScope === 'impacts' && (
        <UnifiedPlanetaryImpactTable
          records={unifiedImpactRecords}
          title="Important Changes"
          subtitle="Specific effects of key planetary transits across health, career, and life pillars"
        />
      )}
    </div>
  );
}

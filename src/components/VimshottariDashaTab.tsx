import React, { useState, useEffect, useMemo } from 'react';
import { GlossaryTerm } from './GlossaryTerm';
import {
  Sparkles,
  Calendar,
  Clock,
  MapPin,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Compass,
  ArrowRight,
  Flame,
  ShieldCheck,
  Layers,
  Heart,
  Briefcase,
  Activity,
  Feather,
  Award,
  Loader2,
  BookOpen,
} from 'lucide-react';
import {
  calculateVimshottariDasha,
  calculateAntardashas,
  calculatePlanetaryPositions,
  getDashaMonthlyPlanetaryGuidance,
  calculateYoginiDasha,
  ALL_MONTH_WISE_PREDICTIONS,
  getPlanetFavorability,
} from '../vedicMath';
import { VEDIC_RASIS, NAKSHATRAS } from '../data';
import { ProfileSelector } from './ProfileSelector';
import { CurrentVimshottariEventTimingView } from './CurrentVimshottariEventTimingView';
import { PlaceValue } from './PlaceOfBirthInput';
import { GrahaName, UserProfile } from '../types';
import {
  getSavedProfiles,
  upsertProfile,
  deleteProfile,
  getActiveProfileId,
  setActiveProfileId,
} from '../utils/profileStorage';

interface VimshottariDashaTabProps {
  activeProfileId: string;
  profiles: UserProfile[];
  onNavigateToMonthWise?: () => void;
  onNavigateToBirthTime?: () => void;
  onNavigateToMilestones?: () => void;
}

export function VimshottariDashaTab({
  activeProfileId,
  profiles,
  onNavigateToMonthWise,
  onNavigateToBirthTime,
  onNavigateToMilestones,
}: VimshottariDashaTabProps) {
  const currentProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];

  // Seeker parameters
  const [name, setName] = useState(currentProfile?.name || 'Aarav Sharma');
  const [birthDate, setBirthDate] = useState(currentProfile?.birthDate || '1990-05-18');
  const [birthTime, setBirthTime] = useState(currentProfile?.birthTime || '14:35');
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

  // Selected Month for Monthly Planetary Changes & Guidance (defaults to current month)
  const [selectedMonthKey, setSelectedMonthKey] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  // Selected Mahadasha for Antardashas inspection
  const [selectedMahadashaPlanet, setSelectedMahadashaPlanet] = useState<GrahaName | null>(null);

  // Sub-tabs: 1. Vishmottari Dasha, 2. Interactive Dasha + Mahadasha + Rahu Sub Dasha + Dasha Interpretation
  const [activeSubTab, setActiveSubTab] = useState<'vishmottari' | 'interactive-mahadasha'>('vishmottari');

  // Deck of Cards selector for Dasha sections: 1. Dasha Interpretation, 2. Parts & Sub-Periods (Strength), 3. Monthly Guidance, 4. Yogini Dasha
  const [activeDashaDeck, setActiveDashaDeck] = useState<
    'interpretation' | 'parts-subperiods' | 'monthly' | 'yogini'
  >('interpretation');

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

  // 1. Calculate Natal Moon & Lagna
  const birthDateTime = new Date(`${birthDate}T${birthTime}:00`);
  const natalCalc = calculatePlanetaryPositions(
    birthDateTime,
    selectedCity.lat,
    selectedCity.lng
  );
  const natalMoon = natalCalc.planets.find((p) => p.name === 'Chandra');
  const natalMoonTotalDeg = natalMoon ? (natalMoon.rasiNumber - 1) * 30 + natalMoon.degree : 45;
  const natalMoonRasi = natalMoon?.rasiNumber || 2;
  const natalLagnaRasi = natalCalc.lagnaRasi || 1;
  const natalNakshatra = natalMoon?.nakshatra || 'Rohini';

  // 2. Calculate Vimshottari Mahadashas & Yogini Dasha
  const vimshottariDasha = calculateVimshottariDasha(
    natalMoonTotalDeg,
    birthDate,
    natalCalc.planets,
    natalLagnaRasi
  );
  const yoginiDasha = calculateYoginiDasha(natalMoonTotalDeg, birthDate);

  // Exact current age for accurate dasha progress calculation
  const currentAge = useMemo(() => {
    const parts = birthDate.split('-').map(Number);
    const bDate = new Date(parts[0] || 1990, (parts[1] || 5) - 1, parts[2] || 15);
    const now = new Date();
    const diffMonths = (now.getFullYear() - bDate.getFullYear()) * 12 + (now.getMonth() - bDate.getMonth());
    return Math.max(0, diffMonths / 12);
  }, [birthDate]);

  // Interactive Timeline Slider state (Age 0 to 100, defaults to currentAge)
  const [sliderAge, setSliderAge] = useState<number>(Math.round(currentAge * 10) / 10);

  const sliderMahadasha = useMemo(() => {
    return (
      vimshottariDasha.cycle.find((c) => sliderAge >= c.startAge && sliderAge < c.endAge) ||
      vimshottariDasha.cycle[vimshottariDasha.cycle.length - 1]
    );
  }, [vimshottariDasha, sliderAge]);

  const sliderAntardashas = useMemo(() => {
    return calculateAntardashas(
      sliderMahadasha.planet,
      sliderMahadasha.durationYears,
      sliderMahadasha.startAge,
      birthDate,
      natalCalc.planets,
      natalLagnaRasi
    );
  }, [sliderMahadasha, birthDate, natalCalc.planets, natalLagnaRasi]);

  const sliderAntardasha = useMemo(() => {
    return (
      sliderAntardashas.find((a) => sliderAge >= a.startAge && sliderAge < a.endAge) ||
      sliderAntardashas[0]
    );
  }, [sliderAntardashas, sliderAge]);

  const currentMahadasha = vimshottariDasha.cycle.find((c) => c.planet === vimshottariDasha.currentLord) || vimshottariDasha.cycle[0];
  const currentAntardashasList = calculateAntardashas(
    vimshottariDasha.currentLord,
    currentMahadasha.durationYears,
    currentMahadasha.startAge,
    birthDate,
    natalCalc.planets,
    natalLagnaRasi
  );
  const currentAntardasha = currentAntardashasList.find((a) => a.isCurrent) || currentAntardashasList[0];

  // Default selected Mahadasha to currently active one
  const activeDashaLord = selectedMahadashaPlanet || vimshottariDasha.currentLord;
  const currentMahadashaInfo =
    vimshottariDasha.cycle.find((c) => c.planet === activeDashaLord) ||
    vimshottariDasha.cycle[0];

  // 3. Calculate Antardashas for the chosen Mahadasha
  const antardashas = calculateAntardashas(
    activeDashaLord,
    currentMahadashaInfo.durationYears,
    currentMahadashaInfo.startAge,
    birthDate,
    natalCalc.planets,
    natalLagnaRasi
  );

  // Selected Antardasha planet (defaults to current Antardasha or first in list)
  const [selectedAntardashaPlanet, setSelectedAntardashaPlanet] = useState<GrahaName | null>(null);

  const activeMahaCardRef = React.useRef<HTMLDivElement | null>(null);
  const activeAntarCardRef = React.useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (activeSubTab === 'interactive-mahadasha') {
      const timer = setTimeout(() => {
        if (activeMahaCardRef.current) {
          activeMahaCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
        if (activeAntarCardRef.current) {
          activeAntarCardRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [activeSubTab, vimshottariDasha.currentLord, activeDashaLord, currentAntardasha?.planet]);

  const activeAntardashaInfo = useMemo(() => {
    if (selectedAntardashaPlanet) {
      const found = antardashas.find((a) => a.planet === selectedAntardashaPlanet);
      if (found) return found;
    }
    return antardashas.find((a) => a.isCurrent) || antardashas[0];
  }, [antardashas, selectedAntardashaPlanet]);

  // AI-Driven Dasha Interpretation state
  const [isLoadingDashaAi, setIsLoadingDashaAi] = useState(false);
  const [aiDashaReading, setAiDashaReading] = useState<{
    headline: string;
    spiritualSummary: string;
    practicalSummary: string;
    mahadashaCoreTheme: string;
    antardashaSubTheme: string;
    actionableSteps: string[];
    vedicRemedy: string;
  } | null>(null);
  const [dashaAiError, setDashaAiError] = useState<string | null>(null);

  // Reset custom AI override when Mahadasha/Antardasha or profile changes
  useEffect(() => {
    setAiDashaReading(null);
    setDashaAiError(null);
  }, [activeDashaLord, activeAntardashaInfo?.planet, activeProfileId]);

  // Build rich contextual Spiritual & Practical Dasha Interpretation based on Natal Chart + Mahadasha/Antardasha Lords
  const contextualDashaInterpretation = useMemo(() => {
    const mahaPlanetObj = natalCalc.planets.find((p) => p.name === activeDashaLord);
    const antarPlanetObj = natalCalc.planets.find((p) => p.name === activeAntardashaInfo?.planet);

    const mahaHouse = mahaPlanetObj?.house || 1;
    const mahaRasi = mahaPlanetObj?.rasiName || 'Mesha';
    const antarHouse = antarPlanetObj?.house || 1;
    const antarRasi = antarPlanetObj?.rasiName || 'Mesha';

    const mahaPlacementStr = `${activeDashaLord} in H${mahaHouse} (${mahaRasi})`;
    const antarPlacementStr = `${activeAntardashaInfo?.planet} in H${antarHouse} (${antarRasi})`;

    const houseDistance = ((antarHouse - mahaHouse + 12) % 12) + 1;
    const isKendraOrTrikona = [1, 4, 5, 7, 9, 10].includes(houseDistance);
    const isDhanaLabha = [2, 11].includes(houseDistance);
    const relationshipLabel = isKendraOrTrikona
      ? `Auspicious Kendra/Trikona Synergy (${houseDistance}th from Mahadasha Lord)`
      : isDhanaLabha
      ? `Constructive Dhana/Labha Alignment (${houseDistance}th from Mahadasha Lord)`
      : `Transformative Dasha-Pravesh (${houseDistance}th from Mahadasha Lord — Requires Mindful Balance)`;

    const spiritualThemesByGraha: Record<string, string> = {
      Surya: 'awakening of Atma-Bala (soul radiance), dharmic leadership, self-sovereignty, and clearing ancestral Pitri karma',
      Chandra: 'deepening emotional equanimity, maternal compassion, intuitive receptivity, and Manas purification',
      Mangal: 'focused willpower, fearless protection of dharma, disciplined vital energy (Prana), and overcoming inner inertia',
      Budha: 'discriminative wisdom (Viveka), sacred study (Svadhyaya), truthful speech, and intellectual clarity',
      Guru: 'expansion of Guru-Kripa (divine grace), higher philosophical truth, ethical generosity, and Purva-Punya fruition',
      Shukra: 'devotional bhakti, refined aesthetic harmony, sacred gratitude in relationships, and Ojas preservation',
      Shani: 'karmic maturity, humble Seva (selfless service), unshakeable patience (Titiksha), and detachment from ego',
      Rahu: 'breaking karmic illusions (Maya), mastering worldly ambition with mindfulness, and unconventional spiritual breakthroughs',
      Ketu: 'profound Moksha-oriented introspection, liberation from past-life attachments, and mystical intuition',
    };

    const practicalThemesByGraha: Record<string, string> = {
      Surya: 'executive career visibility, authority roles, government/institutional recognition, and vitality',
      Chandra: 'public relations, domestic peace, real estate/nurturing enterprises, and liquid cash flow',
      Mangal: 'decisive project execution, property/land matters, technical engineering, and competitive victory',
      Budha: 'commercial contracts, analytical skillsets, writing/communication, and financial accounting',
      Guru: 'wealth compounding, advisory/mentorship leadership, higher education, and family expansion',
      Shukra: 'financial prosperity, artistic/creative ventures, marital harmony, and material comforts',
      Shani: 'long-term institutional stability, organizational restructuring, disciplined savings, and endurance',
      Rahu: 'technological innovation, foreign/global expansion, rapid scaling, and out-of-the-box career pivots',
      Ketu: 'specialized research, auditing, spiritual/healing vocations, and decluttering unproductive commitments',
    };

    const remedyByGraha: Record<string, string> = {
      Surya: 'Offer Arghya to rising Surya in a copper vessel and chant Aditya Hridaya Stotra on Sundays.',
      Chandra: 'Practice evening meditation, offer water/milk to Shiva Lingam on Mondays, and respect maternal figures.',
      Mangal: 'Recite Hanuman Chalisa on Tuesdays and channel energy into disciplined physical fitness.',
      Budha: 'Chant Vishnu Sahasranama on Wednesdays and donate educational books or green gram.',
      Guru: 'Chant Guru Beej Mantra on Thursdays, honor teachers/elders, and donate turmeric or yellow gram.',
      Shukra: 'Recite Sri Suktam on Fridays, maintain harmonious domestic surroundings, and support women/artists.',
      Shani: 'Light a sesame/mustard oil lamp on Saturday evenings, recite Dasharatha Shani Stotra, and serve laborers.',
      Rahu: 'Chant Durga Chalisa, practice daily Anulom-Vilom Pranayama, and feed birds with seven grains.',
      Ketu: 'Worship Lord Ganesha with Durva grass on Wednesdays/Tuesdays and donate blankets to the needy.',
    };

    const mahaSpir = spiritualThemesByGraha[activeDashaLord] || 'karmic evolution and inner awareness';
    const antarSpir = spiritualThemesByGraha[activeAntardashaInfo?.planet || 'Guru'] || 'intuitive growth';
    const mahaPrac = practicalThemesByGraha[activeDashaLord] || 'career and life structure';
    const antarPrac = practicalThemesByGraha[activeAntardashaInfo?.planet || 'Guru'] || 'timely execution';

    return {
      mahaPlacementStr,
      antarPlacementStr,
      relationshipLabel,
      headline: `${activeDashaLord} Mahadasha • ${activeAntardashaInfo?.planet} Antardasha (${activeAntardashaInfo?.startMonthYear} – ${activeAntardashaInfo?.endMonthYear})`,
      spiritualSummary: `During the ${activeDashaLord} Mahadasha (${currentMahadashaInfo.startMonthYear} – ${currentMahadashaInfo.endMonthYear}) and ${activeAntardashaInfo?.planet} Antardasha (${activeAntardashaInfo?.startMonthYear} – ${activeAntardashaInfo?.endMonthYear}), your natal ${mahaPlacementStr} merges with ${antarPlacementStr}. Spiritually, this period centers on ${mahaSpir}, tempered by ${activeAntardashaInfo?.planet}’s emphasis on ${antarSpir}. With Janma Nakshatra ${natalNakshatra}, this alignment invites conscious inner stillness and dharmic integrity.`,
      practicalSummary: `On the practical plane, ${activeDashaLord} activates your ${mahaHouse}th house (${mahaRasi}) themes of ${mahaPrac}, while sub-lord ${activeAntardashaInfo?.planet} channels immediate momentum into your ${antarHouse}th house (${antarRasi}) domains of ${antarPrac}. Their ${houseDistance}th-house mutual alignment (${relationshipLabel}) indicates that disciplined planning, transparent communication, and ethical execution will yield durable worldly progress.`,
      mahadashaCoreTheme: `${activeDashaLord} (${mahaPlacementStr}) sets the macro ${currentMahadashaInfo.durationYears}-year foundation: ${currentMahadashaInfo.lifeTheme}`,
      antardashaSubTheme: `${activeAntardashaInfo?.planet} (${antarPlacementStr}) governs the active ${activeAntardashaInfo?.durationYearsStr} sub-period: ${activeAntardashaInfo?.theme}`,
      actionableSteps: [
        `Prioritize House ${mahaHouse} (${mahaRasi}) and House ${antarHouse} (${antarRasi}) initiatives during ${activeAntardashaInfo?.startMonthYear} – ${activeAntardashaInfo?.endMonthYear}.`,
        `Balance ${activeDashaLord}'s macro vision with ${activeAntardashaInfo?.planet}'s day-to-day tactical discipline.`,
        `Use favorable monthly transit windows to finalize high-impact career, wealth, and family decisions.`,
      ],
      vedicRemedy: `${remedyByGraha[activeDashaLord] || ''} ${
        activeAntardashaInfo?.planet && activeAntardashaInfo.planet !== activeDashaLord
          ? `Additionally for ${activeAntardashaInfo.planet}: ${remedyByGraha[activeAntardashaInfo.planet] || ''}`
          : ''
      }`,
    };
  }, [
    activeDashaLord,
    activeAntardashaInfo,
    currentMahadashaInfo,
    natalCalc.planets,
    natalNakshatra,
  ]);

  const handleGenerateAiDashaContext = async () => {
    setIsLoadingDashaAi(true);
    setDashaAiError(null);
    try {
      const lagnaName = VEDIC_RASIS[natalLagnaRasi - 1]?.sanskritName || 'Mesha';
      const moonName = VEDIC_RASIS[natalMoonRasi - 1]?.sanskritName || 'Mesha';

      const res = await fetch('/api/astrology/dasha-interpretation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          birthDate,
          birthTime,
          birthPlace: selectedCity.name,
          lagnaRasi: lagnaName,
          moonRasi: moonName,
          nakshatra: natalNakshatra,
          mahadashaLord: activeDashaLord,
          mahadashaPeriod: `${currentMahadashaInfo.startMonthYear} – ${currentMahadashaInfo.endMonthYear}`,
          antardashaLord: activeAntardashaInfo?.planet,
          antardashaPeriod: `${activeAntardashaInfo?.startMonthYear} – ${activeAntardashaInfo?.endMonthYear}`,
          mahaNatalPlacement: contextualDashaInterpretation.mahaPlacementStr,
          antarNatalPlacement: contextualDashaInterpretation.antarPlacementStr,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate AI Dasha interpretation');
      }
      setAiDashaReading(data);
    } catch (err: any) {
      console.error(err);
      setDashaAiError('Unable to reach AI cosmic channel right now; showing full Parashari context below.');
    } finally {
      setIsLoadingDashaAi(false);
    }
  };

  const displayedDashaReading = aiDashaReading || contextualDashaInterpretation;

  // 4. Calculate Planetary Positions for the 15th of the selected month
  const [tYear, tMonth] = (selectedMonthKey || '2026-09').split('-').map(Number);
  const transitDate = new Date(tYear, tMonth - 1, 15, 12, 0, 0);
  const transitCalc = calculatePlanetaryPositions(
    transitDate,
    selectedCity.lat,
    selectedCity.lng
  );

  // 5. Calculate Monthly Planetary Changes, Guidance, and Do's & Don'ts
  const monthlyGuidance = getDashaMonthlyPlanetaryGuidance(
    vimshottariDasha.currentLord,
    selectedMonthKey,
    natalMoonRasi,
    natalLagnaRasi,
    transitCalc.planets
  );

  const monthIndex = ALL_MONTH_WISE_PREDICTIONS.findIndex(
    (m) => m.monthKey === selectedMonthKey
  );
  const currentMonthIdx = monthIndex >= 0 ? monthIndex : 0;

  const handlePrevMonth = () => {
    if (currentMonthIdx > 0) {
      setSelectedMonthKey(ALL_MONTH_WISE_PREDICTIONS[currentMonthIdx - 1].monthKey);
    }
  };

  const handleNextMonth = () => {
    if (currentMonthIdx < ALL_MONTH_WISE_PREDICTIONS.length - 1) {
      setSelectedMonthKey(ALL_MONTH_WISE_PREDICTIONS[currentMonthIdx + 1].monthKey);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-4">
      {/* Minimal Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
        <div>
          <h1 className="font-vedic font-bold text-stone-900">
            Vimshottari Dasha
          </h1>
          <p className="text-[12px] text-stone-600">
            Moon Nakshatra: <strong className="text-stone-900">{natalNakshatra}</strong> ({vimshottariDasha.yearsRemainingAtBirth}y balance at birth) · Active: <strong className="text-stone-900">{vimshottariDasha.currentLord}</strong>
          </p>
        </div>

        {onNavigateToMilestones && (
          <button
            type="button"
            onClick={onNavigateToMilestones}
            className="text-[12.5px] font-semibold text-[#9E2A33] hover:text-[#7A1C24] underline cursor-pointer"
          >
            Milestones &amp; Transits →
          </button>
        )}
      </div>

      {/* Folder-Style 2-Tab Bar */}
      <div className="flex items-end gap-1 border-b border-stone-300">
        <button
          type="button"
          onClick={() => setActiveSubTab('vishmottari')}
          className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
            activeSubTab === 'vishmottari'
              ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
              : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
          }`}
        >
          120-Year Dasha Cycle
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('interactive-mahadasha')}
          className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
            activeSubTab === 'interactive-mahadasha'
              ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
              : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
          }`}
        >
          Interactive Explorer &amp; Interpretation
        </button>
      </div>

      {/* TAB 1: 120-YEAR CYCLE */}
      {activeSubTab === 'vishmottari' && (
        <div className="space-y-4">
          <CurrentVimshottariEventTimingView
            activeProfile={currentProfile}
            natalPlanets={natalCalc.planets}
            natalHouses={[]}
            lagnaRasi={natalLagnaRasi}
            onNavigateToFullDasha={() => setActiveSubTab('interactive-mahadasha')}
            onNavigateToMonthWise={onNavigateToMonthWise}
          />

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-vedic font-bold text-stone-900 text-[13.5px]">
                Classical 120-Year Mahadasha Sequence
              </h2>
              <button
                type="button"
                onClick={() => setActiveSubTab('interactive-mahadasha')}
                className="text-[12px] font-semibold text-[#9E2A33] hover:text-[#7A1C24] underline cursor-pointer"
              >
                Open Interactive Explorer →
              </button>
            </div>

            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[12.5px] border-collapse">
                <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <tr>
                    <th className="py-2 px-3">#</th>
                    <th className="py-2 px-3">Mahadasha</th>
                    <th className="py-2 px-3">Duration</th>
                    <th className="py-2 px-3">Age</th>
                    <th className="py-2 px-3">Dates</th>
                    <th className="py-2 px-3">Placement</th>
                    <th className="py-2 px-3">Strength</th>
                    <th className="py-2 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {vimshottariDasha.cycle.map((d, index) => {
                    const isCurrentlyActive = d.planet === vimshottariDasha.currentLord;
                    const isPast = currentAge > d.endAge;
                    const rating = d.strengthInfo?.rating || 'Moderate';
                    const score = d.strengthInfo?.score ?? 5.5;

                    return (
                      <tr
                        key={d.planet}
                        className={isCurrentlyActive ? 'bg-[#FFF1EE] font-medium' : 'hover:bg-[#FFF8F6]'}
                      >
                        <td className="py-2 px-3 font-mono text-stone-500">{index + 1}</td>
                        <td className="py-2 px-3 font-semibold text-stone-900">{d.planet}</td>
                        <td className="py-2 px-3 text-stone-700 whitespace-nowrap">{d.durationYears} yrs</td>
                        <td className="py-2 px-3 font-mono text-stone-600 whitespace-nowrap">
                          {d.startAge.toFixed(1)}–{d.endAge.toFixed(1)}
                        </td>
                        <td className="py-2 px-3 font-mono text-stone-800 whitespace-nowrap">
                          {d.startDate && d.endDate ? `${d.startDate} – ${d.endDate}` : `${d.startMonthYear} – ${d.endMonthYear}`}
                        </td>
                        <td className="py-2 px-3 text-stone-700 whitespace-nowrap">
                          {d.strengthInfo?.dignity || 'Neutral'} · {d.strengthInfo?.housePlacement || 'H1'}
                        </td>
                        <td className="py-2 px-3 whitespace-nowrap text-stone-800">
                          {rating} ({score}/10)
                        </td>
                        <td className="py-2 px-3 text-right whitespace-nowrap space-x-2">
                          <span className={isCurrentlyActive ? 'text-emerald-800 font-bold' : 'text-stone-500'}>
                            {isCurrentlyActive ? 'Current' : isPast ? 'Past' : 'Future'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedMahadashaPlanet(d.planet);
                              setActiveSubTab('interactive-mahadasha');
                            }}
                            className="text-[#9E2A33] hover:text-[#7A1C24] font-semibold underline cursor-pointer"
                          >
                            Explore
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE EXPLORER & INTERPRETATION */}
      {activeSubTab === 'interactive-mahadasha' && (
        <div className="space-y-4">
          {/* Flat Age & Time Slider */}
          <div className="pb-3 border-b border-stone-200 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
              <span className="font-semibold text-stone-900">
                Age &amp; Time Slider: <span className="font-mono">{sliderAge.toFixed(1)} yrs</span>
              </span>
              <span className="text-stone-700 font-mono text-[12px]">
                {sliderMahadasha.planet} Maha / {sliderAntardasha?.planet} Antar ({sliderAntardasha?.startDate || sliderAntardasha?.startMonthYear} – {sliderAntardasha?.endDate || sliderAntardasha?.endMonthYear})
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="0.5"
              value={sliderAge}
              onChange={(e) => setSliderAge(parseFloat(e.target.value))}
              className="w-full accent-[#C4554D] cursor-pointer h-1.5 bg-stone-200 rounded-lg appearance-none"
            />
          </div>

          {/* 9-Planet Mahadasha Table */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-vedic font-bold text-stone-900 text-[13.5px]">
                <GlossaryTerm term="Mahadasha">Mahadasha</GlossaryTerm> Periods (click row to inspect sub-periods)
              </h2>
              <span className="text-[12px] text-stone-600">Selected: <strong>{activeDashaLord}</strong></span>
            </div>

            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[12.5px] border-collapse">
                <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <tr>
                    <th className="py-2 px-3">Mahadasha</th>
                    <th className="py-2 px-3">Duration</th>
                    <th className="py-2 px-3">Dates</th>
                    <th className="py-2 px-3">Dignity</th>
                    <th className="py-2 px-3">Strength</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {vimshottariDasha.cycle.map((d) => {
                    const isCurrentlyActive = d.planet === vimshottariDasha.currentLord;
                    const isSelected = (selectedMahadashaPlanet || vimshottariDasha.currentLord) === d.planet;
                    const rating = d.strengthInfo?.rating || 'Moderate';
                    const score = d.strengthInfo?.score ?? 5.5;
                    const isPastDasha = currentAge > d.endAge;

                    return (
                      <tr
                        ref={isCurrentlyActive ? activeMahaCardRef : null}
                        key={`${d.planet}-${d.startMonthYear}`}
                        onClick={() => setSelectedMahadashaPlanet(d.planet)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#FFE6E0]/80 font-medium' : isCurrentlyActive ? 'bg-[#FFF5F3] hover:bg-[#FFEBE7]' : 'hover:bg-[#FFF8F6]'
                        }`}
                      >
                        <td className="py-1.5 px-3 font-semibold text-stone-900 whitespace-nowrap">
                          {d.planet}
                        </td>
                        <td className="py-1.5 px-3 whitespace-nowrap text-stone-700">{d.durationYears} yrs</td>
                        <td className="py-1.5 px-3 font-mono whitespace-nowrap text-stone-700">
                          {d.startDate && d.endDate ? `${d.startDate} – ${d.endDate}` : `${d.startMonthYear} – ${d.endMonthYear}`}
                        </td>
                        <td className="py-1.5 px-3 whitespace-nowrap text-stone-700">
                          {d.strengthInfo?.dignity || '—'} ({d.strengthInfo?.housePlacement || 'H1'})
                        </td>
                        <td className="py-1.5 px-3 whitespace-nowrap text-stone-800">
                          {rating} ({score}/10)
                        </td>
                        <td className="py-1.5 px-3 whitespace-nowrap">
                          {isCurrentlyActive ? <strong className="text-emerald-800">Current</strong> : isPastDasha ? 'Past' : 'Future'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Antardasha Sub-Periods Table */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-vedic font-bold text-stone-900 text-[13.5px]">
                {activeDashaLord} Sub-Periods (Antardasha)
              </h2>
              <span className="text-[12px] text-stone-600 font-mono">
                {currentMahadashaInfo.startMonthYear} – {currentMahadashaInfo.endMonthYear}
              </span>
            </div>

            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[12.5px] border-collapse">
                <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <tr>
                    <th className="py-2 px-3">Sub-Lord</th>
                    <th className="py-2 px-3">Duration</th>
                    <th className="py-2 px-3">Dates</th>
                    <th className="py-2 px-3">Placement</th>
                    <th className="py-2 px-3">Strength</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {antardashas.map((antar) => {
                    const isSelectedAntar = activeAntardashaInfo?.planet === antar.planet;
                    const ratingAntar = antar.strengthInfo?.rating || 'Moderate';
                    const scoreAntar = antar.strengthInfo?.score ?? 5.5;
                    const isPastAntar = currentAge > antar.endAge;

                    return (
                      <tr
                        ref={antar.isCurrent ? activeAntarCardRef : null}
                        key={`${activeDashaLord}-${antar.planet}-${antar.startMonthYear}`}
                        onClick={() => setSelectedAntardashaPlanet(antar.planet)}
                        className={`cursor-pointer transition-colors ${
                          isSelectedAntar ? 'bg-[#FFE6E0]/80 font-medium' : antar.isCurrent ? 'bg-[#FFF5F3] hover:bg-[#FFEBE7]' : 'hover:bg-[#FFF8F6]'
                        }`}
                      >
                        <td className="py-1.5 px-3 font-semibold text-stone-900 whitespace-nowrap">
                          {activeDashaLord} – {antar.planet}
                        </td>
                        <td className="py-1.5 px-3 whitespace-nowrap text-stone-700">{antar.durationYearsStr}</td>
                        <td className="py-1.5 px-3 font-mono whitespace-nowrap text-stone-700">
                          {antar.startDate && antar.endDate ? `${antar.startDate} – ${antar.endDate}` : `${antar.startMonthYear} – ${antar.endMonthYear}`}
                        </td>
                        <td className="py-1.5 px-3 whitespace-nowrap text-stone-700">
                          {antar.strengthInfo?.housePlacement || 'H1'}
                        </td>
                        <td className="py-1.5 px-3 whitespace-nowrap text-stone-800">
                          {ratingAntar} ({scoreAntar}/10)
                        </td>
                        <td className="py-1.5 px-3 whitespace-nowrap">
                          {antar.isCurrent ? <strong className="text-emerald-800">Current</strong> : isPastAntar ? 'Past' : 'Future'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Folder-Style Inner Sub-Tab Switcher */}
          <div className="flex items-end gap-1 border-b border-stone-300 overflow-x-auto">
            {[
              { id: 'interpretation', title: 'Dasha Interpretation' },
              { id: 'parts-subperiods', title: 'Parts & Sub-Periods' },
              { id: 'monthly', title: 'Monthly Guidance' },
              { id: 'yogini', title: 'Yogini Dasha (36y)' },
            ].map((card) => {
              const isActive = activeDashaDeck === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setActiveDashaDeck(card.id as any)}
                  className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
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

          {/* SUB-TAB 1: DASHA INTERPRETATION */}
          {activeDashaDeck === 'interpretation' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[12.5px] text-stone-700">
                  <strong>{displayedDashaReading.headline}</strong> · {contextualDashaInterpretation.mahaPlacementStr} &amp; {contextualDashaInterpretation.antarPlacementStr} ({contextualDashaInterpretation.relationshipLabel})
                </p>
                <button
                  type="button"
                  onClick={handleGenerateAiDashaContext}
                  disabled={isLoadingDashaAi}
                  className="inline-flex items-center gap-1.5 border border-stone-300 bg-white hover:bg-stone-50 text-stone-900 text-[12px] font-semibold py-1 px-2.5 rounded-md cursor-pointer disabled:opacity-50"
                >
                  {isLoadingDashaAi ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C4554D]" />
                      <span>Synthesizing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-[#C4554D]" />
                      <span>Context Synthesis</span>
                    </>
                  )}
                </button>
              </div>

              {dashaAiError && (
                <p className="text-[12px] text-[#9E2A33]">{dashaAiError}</p>
              )}

              <div className="overflow-x-auto border border-stone-200 rounded-lg">
                <table className="w-full text-left text-[12.5px] border-collapse">
                  <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                    <tr>
                      <th className="py-2 px-3 w-48">Dimension</th>
                      <th className="py-2 px-3">Interpretation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    <tr>
                      <td className="py-2 px-3 font-semibold text-stone-800 align-top">Mahadasha ({activeDashaLord})</td>
                      <td className="py-2 px-3 text-stone-700">{displayedDashaReading.mahadashaCoreTheme}</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-stone-800 align-top">Antardasha ({activeAntardashaInfo?.planet})</td>
                      <td className="py-2 px-3 text-stone-700">{displayedDashaReading.antardashaSubTheme}</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-stone-800 align-top">Spiritual &amp; Karmic</td>
                      <td className="py-2 px-3 text-stone-700">{displayedDashaReading.spiritualSummary}</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-stone-800 align-top">Practical &amp; Worldly</td>
                      <td className="py-2 px-3 text-stone-700">{displayedDashaReading.practicalSummary}</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-stone-800 align-top">Key Priorities</td>
                      <td className="py-2 px-3 text-stone-700">{displayedDashaReading.actionableSteps.join(' • ')}</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-stone-800 align-top">Remedy (Upay)</td>
                      <td className="py-2 px-3 text-stone-700">{displayedDashaReading.vedicRemedy}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SUB-TAB 2: PARTS & SUB-PERIODS */}
          {activeDashaDeck === 'parts-subperiods' && (
            <div className="space-y-4">
              <p className="text-[12.5px] text-stone-600">
                Strength Guide: <strong>Strong</strong> (7.2–10.0, Kendra/Trikona or dignified) · <strong>Moderate</strong> (4.8–7.1, steady pacing) · <strong>Weak</strong> (1.5–4.7, Dusthana or caution needed).
              </p>

              {/* Tri-Bhaga Table */}
              <div className="space-y-1.5">
                <h3 className="font-vedic font-bold text-stone-900 text-[13.5px]">
                  3 Classical Parts (Tri-Bhaga) of {activeDashaLord} Mahadasha
                </h3>
                <div className="overflow-x-auto border border-stone-200 rounded-lg">
                  <table className="w-full text-left text-[12.5px] border-collapse">
                    <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                      <tr>
                        <th className="py-2 px-3">Part / Stage</th>
                        <th className="py-2 px-3">Dates</th>
                        <th className="py-2 px-3">Strength</th>
                        <th className="py-2 px-3">Focus &amp; Pacing</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {currentMahadashaInfo.parts?.map((p) => (
                        <tr key={p.partNumber} className={p.isCurrent ? 'bg-[#FFF1EE] font-medium' : ''}>
                          <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">
                            Part {p.partNumber}: {p.stage} {p.isCurrent ? '(Current)' : ''}
                          </td>
                          <td className="py-2 px-3 font-mono whitespace-nowrap text-stone-700">
                            {p.startDate} – {p.endDate} ({p.durationYearsStr})
                          </td>
                          <td className="py-2 px-3 whitespace-nowrap text-stone-800">
                            {p.strengthInfo.rating} ({p.strengthInfo.score}/10)
                          </td>
                          <td className="py-2 px-3 text-stone-700">{p.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pratyantardasha Table */}
              <div className="space-y-1.5">
                <h3 className="font-vedic font-bold text-stone-900 text-[13.5px]">
                  9 Sub-Portions (Pratyantardasha) of {activeDashaLord}–{activeAntardashaInfo?.planet}
                </h3>
                <div className="overflow-x-auto border border-stone-200 rounded-lg">
                  <table className="w-full text-left text-[12.5px] border-collapse">
                    <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                      <tr>
                        <th className="py-2 px-3">Sequence</th>
                        <th className="py-2 px-3">Dates</th>
                        <th className="py-2 px-3">Strength</th>
                        <th className="py-2 px-3">Placement &amp; Angle</th>
                        <th className="py-2 px-3">Effect &amp; Guidance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {activeAntardashaInfo?.pratyantardashas?.map((prat, idx) => (
                        <tr key={`${prat.planet}-${idx}`} className={prat.isCurrent ? 'bg-[#FFF1EE] font-medium' : ''}>
                          <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">
                            {activeDashaLord}–{activeAntardashaInfo.planet}–{prat.planet}
                            {prat.isCurrent && <span className="ml-1 text-[11px] text-emerald-800">(Active)</span>}
                          </td>
                          <td className="py-2 px-3 font-mono whitespace-nowrap text-stone-700">
                            {prat.startDate} – {prat.endDate} ({prat.durationStr})
                          </td>
                          <td className="py-2 px-3 whitespace-nowrap text-stone-800">
                            {prat.strengthInfo.rating} ({prat.strengthInfo.score}/10)
                          </td>
                          <td className="py-2 px-3 whitespace-nowrap text-stone-700">
                            {prat.strengthInfo.dignity} · {prat.strengthInfo.housePlacement}
                            {prat.strengthInfo.mutualHouseAngle ? ` (${prat.strengthInfo.mutualHouseAngle})` : ''}
                          </td>
                          <td className="py-2 px-3 text-stone-700">
                            {prat.strengthInfo.primaryEffect} <span className="text-stone-600">— {prat.strengthInfo.guidanceTip}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Proportional Spectrum Bar */}
              <div className="space-y-1">
                <div className="text-[12px] font-semibold text-stone-700">
                  Sub-Period Spectrum ({activeDashaLord} Mahadasha)
                </div>
                <div className="w-full flex rounded-md overflow-hidden border border-stone-300 h-6">
                  {antardashas.map((antar) => {
                    const isSelectedAntar = activeAntardashaInfo?.planet === antar.planet;
                    const r = antar.strengthInfo?.rating || 'Moderate';
                    const col = r === 'Strong' ? 'bg-emerald-500 text-white' : r === 'Weak' ? 'bg-rose-500 text-white' : 'bg-[#FFD4CA] text-[#7A1C24]';
                    return (
                      <button
                        type="button"
                        key={`spectrum-${antar.planet}`}
                        onClick={() => setSelectedAntardashaPlanet(antar.planet)}
                        style={{ flex: antar.durationMonths }}
                        className={`${col} h-full text-[11px] font-bold flex items-center justify-center cursor-pointer border-r border-white/40 last:border-r-0 ${
                          isSelectedAntar ? 'ring-2 ring-stone-900 z-10' : 'hover:opacity-90'
                        }`}
                        title={`${antar.planet} (${antar.durationYearsStr})`}
                      >
                        <span className="truncate px-0.5">{antar.planet}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 3: MONTHLY GUIDANCE */}
          {activeDashaDeck === 'monthly' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-vedic font-bold text-stone-900 text-[13.5px]">Monthly Guidance</h3>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    disabled={currentMonthIdx === 0}
                    className="p-1 rounded border border-stone-300 bg-white text-stone-700 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <select
                    value={selectedMonthKey}
                    onChange={(e) => setSelectedMonthKey(e.target.value)}
                    className="bg-white border border-stone-300 text-stone-900 text-[12px] font-semibold rounded px-2 py-1 cursor-pointer"
                  >
                    {ALL_MONTH_WISE_PREDICTIONS.map((m) => (
                      <option key={m.monthKey} value={m.monthKey}>{m.monthName}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    disabled={currentMonthIdx === ALL_MONTH_WISE_PREDICTIONS.length - 1}
                    className="p-1 rounded border border-stone-300 bg-white text-stone-700 disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto border border-stone-200 rounded-lg">
                <table className="w-full text-left text-[12.5px] border-collapse">
                  <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                    <tr>
                      <th className="py-2 px-3 w-44">Area</th>
                      <th className="py-2 px-3">Guidance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    <tr>
                      <td className="py-2 px-3 font-semibold text-stone-800">Career &amp; Wealth</td>
                      <td className="py-2 px-3 text-stone-700">{monthlyGuidance.guidance.careerAndFinances}</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-stone-800">Relationships</td>
                      <td className="py-2 px-3 text-stone-700">{monthlyGuidance.guidance.relationshipsAndFamily}</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-stone-800">Health</td>
                      <td className="py-2 px-3 text-stone-700">{monthlyGuidance.guidance.healthAndVitality}</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-stone-800">Spiritual</td>
                      <td className="py-2 px-3 text-stone-700">{monthlyGuidance.guidance.spiritualAndKarmic}</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-emerald-800">Recommended Do&apos;s</td>
                      <td className="py-2 px-3 text-stone-700">{monthlyGuidance.dos.join(' • ')}</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 font-semibold text-rose-800">Precautions</td>
                      <td className="py-2 px-3 text-stone-700">{monthlyGuidance.donts.join(' • ')}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SUB-TAB 4: YOGINI DASHA */}
          {activeDashaDeck === 'yogini' && (
            <div className="space-y-3">
              <p className="text-[12.5px] text-stone-700">
                <strong>Active Yogini:</strong> {yoginiDasha.currentYogini.name} ({yoginiDasha.currentYogini.sanskrit}) · Lord: {yoginiDasha.currentYogini.lord} ({yoginiDasha.currentYogini.durationYears}y) · {yoginiDasha.currentYogini.startDate} – {yoginiDasha.currentYogini.endDate} — {yoginiDasha.currentYogini.theme}
              </p>

              <div className="overflow-x-auto border border-stone-200 rounded-lg">
                <table className="w-full text-left text-[12.5px] border-collapse">
                  <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                    <tr>
                      <th className="py-2 px-3">Yogini</th>
                      <th className="py-2 px-3">Sanskrit</th>
                      <th className="py-2 px-3">Lord</th>
                      <th className="py-2 px-3">Duration</th>
                      <th className="py-2 px-3">Start</th>
                      <th className="py-2 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {yoginiDasha.cycle.map((y) => (
                      <tr key={y.name} className={y.isActive ? 'bg-[#FFF1EE] font-medium' : ''}>
                        <td className="py-1.5 px-3 font-semibold text-stone-900">{y.name}</td>
                        <td className="py-1.5 px-3 text-stone-700">{y.sanskrit}</td>
                        <td className="py-1.5 px-3 text-stone-700">{y.lord}</td>
                        <td className="py-1.5 px-3 text-stone-700">{y.durationYears} yrs</td>
                        <td className="py-1.5 px-3 font-mono text-stone-700">{y.startDate}</td>
                        <td className="py-1.5 px-3">{y.isActive ? <strong className="text-emerald-800">Active</strong> : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

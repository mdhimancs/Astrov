import React, { useState, useEffect, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { Loader2, Sparkles } from 'lucide-react';
import { YearlyPrediction, PlanetPosition, MonthWiseTransitPrediction } from '../types';
import { VEDIC_RASIS } from '../data';
import { ALL_MONTH_WISE_PREDICTIONS } from '../monthlyTransitData';
import { calculateMonthGocharAspectScores } from '../vedicMath';

interface YearlyPredictionsProps {
  yearlyPredictions: YearlyPrediction[];
  selectedYear: number;
  onSelectYear: (year: number) => void;
  userName: string;
  birthDate?: string;
  birthTime?: string;
  birthPlace?: string;
  natalLagnaRasi?: number;
  natalMoonRasi?: number;
  natalNakshatra?: string;
  natalPlanets?: PlanetPosition[];
  monthlyPredictions?: MonthWiseTransitPrediction[];
  selectedMonthKey?: string;
  onSelectMonthKey?: (monthKey: string) => void;
}

interface AiYearlyLifePathResponse {
  destinyHeadline: string;
  lifePathOverview: string;
  careerWealthTrajectory: string;
  relationshipsFamilyPath: string;
  spiritualKarmicLesson: string;
  nameAndFameTrajectory?: string;
  propertyAssetsTrajectory?: string;
  childrenProgenyTrajectory?: string;
  keyMilestones: string[];
}

export function YearlyPredictions({
  yearlyPredictions,
  selectedYear,
  onSelectYear,
  userName,
  birthDate = '1990-05-18',
  birthTime = '07:30',
  birthPlace = 'New Delhi, India',
  natalLagnaRasi = 3,
  natalMoonRasi = 5,
  natalNakshatra = 'Magha',
  natalPlanets = [],
  monthlyPredictions = [],
  selectedMonthKey,
  onSelectMonthKey,
}: YearlyPredictionsProps) {
  const [activeSubView, setActiveSubView] = useState<'all' | '1month' | 'lifepath' | 'monthly' | 'pillars'>('all');
  const [graphViewMode, setGraphViewMode] = useState<'monthly' | 'annual'>('monthly');
  const [aiLifePath, setAiLifePath] = useState<AiYearlyLifePathResponse | null>(null);
  const [isLoadingAiLifePath, setIsLoadingAiLifePath] = useState(false);
  const [aiLifePathError, setAiLifePathError] = useState<string | null>(null);

  const now = new Date();
  const currentActualYear = now.getFullYear();
  const currentActualMonthKey = `${currentActualYear}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const [monthScopeMode, setMonthScopeMode] = useState<'rolling25' | 'year'>('rolling25');

  const [internalSelectedMonthKey, setInternalSelectedMonthKey] = useState<string>(() => {
    if (selectedMonthKey) return selectedMonthKey;
    if (selectedYear === currentActualYear) return currentActualMonthKey;
    return `${selectedYear}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  useEffect(() => {
    if (selectedMonthKey) {
      setInternalSelectedMonthKey(selectedMonthKey);
    }
  }, [selectedMonthKey]);

  const handleMonthSelect = (mKey: string) => {
    setInternalSelectedMonthKey(mKey);
    onSelectMonthKey?.(mKey);
  };

  const [graphPeriod, setGraphPeriod] = useState<1 | 5 | 10>(5);
  const birthYear = birthDate ? parseInt(birthDate.slice(0, 4), 10) || new Date(birthDate).getFullYear() || 1990 : 1990;
  const [activeAspects, setActiveAspects] = useState<string[]>(['Overall']);

  const toggleAspect = (aspect: string) => {
    setActiveAspects((prev) => {
      if (prev.includes(aspect)) {
        if (prev.length === 1) return prev;
        return prev.filter((a) => a !== aspect);
      }
      return [...prev, aspect];
    });
  };

  const aspectOptions = [
    { key: 'Overall', label: 'Overall', color: '#C4554D' },
    { key: 'Health', label: 'Health', color: '#0284C7' },
    { key: 'Job', label: 'Job', color: '#059669' },
    { key: 'Wealth', label: 'Wealth', color: '#CA8A04' },
    { key: 'Relations', label: 'Relations', color: '#E11D48' },
    { key: 'Education', label: 'Education', color: '#6366F1' },
    { key: 'Mental', label: 'Mental', color: '#9333EA' },
    { key: 'NameFame', label: 'Name & Fame', color: '#B45309' },
    { key: 'Property', label: 'Property', color: '#0D9488' },
    { key: 'Children', label: 'Children', color: '#EA580C' },
  ];

  const allYears = Array.from({ length: 100 }, (_, i) => birthYear + i);

  const chartData = allYears.map((year) => {
    const age = year - birthYear;
    const prediction = yearlyPredictions.find((yp) => yp.year === year);

    const munthaHouse = ((natalLagnaRasi - 1 + Math.max(1, age)) % 12) + 1;
    const guruWave = Math.sin(((age % 12) / 12) * 2 * Math.PI);
    const shaniWave = Math.sin(((age % 30) / 30) * 2 * Math.PI);
    const rahuWave = Math.cos(((age % 18) / 18) * 2 * Math.PI);

    let healthScore = 3.8 + shaniWave * 0.5 + guruWave * 0.3;
    if (age <= 22) healthScore += 0.4;
    if ([6, 8].includes(munthaHouse)) healthScore -= 0.6;
    if ([1, 9].includes(munthaHouse)) healthScore += 0.5;
    healthScore = Math.max(1.5, Math.min(5.0, Math.round(healthScore * 10) / 10));

    let jobScore = 2.0;
    if (age < 18) {
      jobScore = 1.2 + (age / 18) * 1.5;
    } else if (age >= 18 && age < 25) {
      jobScore = 3.2 + guruWave * 0.4;
    } else if (age >= 25 && age <= 60) {
      jobScore = 3.8 + guruWave * 0.5 + shaniWave * 0.4;
      if ([10, 11, 1].includes(munthaHouse)) jobScore += 0.6;
      if ([8, 12].includes(munthaHouse)) jobScore -= 0.5;
    } else {
      jobScore = 3.6 + guruWave * 0.3;
    }
    jobScore = Math.max(1.0, Math.min(5.0, Math.round(jobScore * 10) / 10));

    let wealthScore = 2.5;
    if (age < 20) {
      wealthScore = 2.2 + (age / 20) * 0.8;
    } else {
      wealthScore = 3.5 + guruWave * 0.6 + rahuWave * 0.3;
      if ([2, 11, 9].includes(munthaHouse)) wealthScore += 0.7;
      if (munthaHouse === 12) wealthScore -= 0.6;
    }
    wealthScore = Math.max(1.2, Math.min(5.0, Math.round(wealthScore * 10) / 10));

    let relationsScore = 3.6;
    if (age < 22) {
      relationsScore = 3.7 + guruWave * 0.3;
    } else if (age >= 22 && age <= 40) {
      relationsScore = 3.8 + guruWave * 0.6 - rahuWave * 0.3;
      if ([7, 4].includes(munthaHouse)) relationsScore += 0.6;
    } else {
      relationsScore = 3.6 + guruWave * 0.4;
    }
    relationsScore = Math.max(1.5, Math.min(5.0, Math.round(relationsScore * 10) / 10));

    let eduScore = 3.5;
    if (age >= 5 && age <= 24) {
      eduScore = 4.3 + guruWave * 0.5;
    } else {
      eduScore = 3.5 + guruWave * 0.4;
      if ([4, 5, 9].includes(munthaHouse)) eduScore += 0.6;
    }
    eduScore = Math.max(1.8, Math.min(5.0, Math.round(eduScore * 10) / 10));

    let mentalScore = 3.6 + guruWave * 0.5 - shaniWave * 0.3;
    if ([4, 5, 9, 12].includes(munthaHouse)) mentalScore += 0.5;
    if (munthaHouse === 8) mentalScore -= 0.6;
    mentalScore = Math.max(1.5, Math.min(5.0, Math.round(mentalScore * 10) / 10));

    let nameFameScore = 2.4;
    if (age < 20) {
      nameFameScore = 2.2 + (age / 20) * 1.0;
    } else if (age >= 20 && age <= 65) {
      nameFameScore = 3.7 + guruWave * 0.5 + Math.abs(shaniWave) * 0.3;
      if ([1, 10, 11, 5].includes(munthaHouse)) nameFameScore += 0.7;
    } else {
      nameFameScore = 4.0 + guruWave * 0.4;
    }
    nameFameScore = Math.max(1.5, Math.min(5.0, Math.round(nameFameScore * 10) / 10));

    let propertyScore = 1.8;
    if (age < 24) {
      propertyScore = 1.6 + (age / 24) * 1.2;
    } else if (age >= 24 && age <= 70) {
      propertyScore = 3.5 + Math.abs(guruWave) * 0.5 + shaniWave * 0.4;
      if ([4, 2, 11, 9].includes(munthaHouse)) propertyScore += 0.7;
      if (munthaHouse === 12) propertyScore -= 0.5;
    } else {
      propertyScore = 3.9 + guruWave * 0.3;
    }
    propertyScore = Math.max(1.2, Math.min(5.0, Math.round(propertyScore * 10) / 10));

    let childrenScore = 2.0;
    if (age < 22) {
      childrenScore = 2.1 + (age / 22) * 1.0;
    } else if (age >= 22 && age <= 48) {
      childrenScore = 3.7 + guruWave * 0.6;
      if ([5, 9, 1, 11].includes(munthaHouse)) childrenScore += 0.6;
    } else if (age > 48 && age <= 72) {
      childrenScore = 3.8 + guruWave * 0.5;
      if ([5, 9].includes(munthaHouse)) childrenScore += 0.5;
    } else {
      childrenScore = 3.7 + guruWave * 0.4;
    }
    childrenScore = Math.max(1.5, Math.min(5.0, Math.round(childrenScore * 10) / 10));

    const overallScore =
      Math.round(
        ((healthScore +
          jobScore +
          wealthScore +
          relationsScore +
          eduScore +
          mentalScore +
          nameFameScore +
          propertyScore +
          childrenScore) /
          9) *
          10
      ) / 10;

    const theme = prediction ? prediction.themeTitle : `Age ${age}: Muntha in House ${munthaHouse}`;
    let trigger = '';
    if ([10, 11].includes(munthaHouse)) {
      trigger = `Muntha in H${munthaHouse} activates professional authority and surplus.`;
    } else if ([4, 9].includes(munthaHouse)) {
      trigger = `Jupiter & 9th/4th house harmony elevates education, peace, and fortune.`;
    } else if ([6, 8, 12].includes(munthaHouse)) {
      trigger = `Trika House ${munthaHouse} transit prompts health vigilance and restructuring.`;
    } else {
      trigger = `Balanced Gochar configuration with steady Ashtakavarga energy.`;
    }

    return {
      year,
      age,
      Health: healthScore,
      Job: jobScore,
      Wealth: wealthScore,
      Relations: relationsScore,
      Education: eduScore,
      Mental: mentalScore,
      NameFame: nameFameScore,
      Property: propertyScore,
      Children: childrenScore,
      Overall: overallScore,
      theme,
      trigger,
    };
  });

  const primaryAspectKey = activeAspects[0] || 'Overall';

  const visibleChartData = useMemo(() => {
    const filtered = chartData.filter((d) => d.age % graphPeriod === 0);
    const hasCurrent = filtered.some((d) => d.year === currentActualYear);
    if (!hasCurrent) {
      const currentPoint = chartData.find((d) => d.year === currentActualYear);
      if (currentPoint) {
        return [...filtered, currentPoint].sort((a, b) => a.year - b.year);
      }
    }
    return filtered;
  }, [chartData, graphPeriod, currentActualYear]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const isMonthly = !!data.monthShort;
      return (
        <div className="bg-white p-2.5 rounded-lg border border-stone-300 shadow-lg text-[11.5px] max-w-xs z-50">
          <div className="flex items-center justify-between border-b border-stone-100 pb-1 mb-1">
            <span className="font-bold text-stone-900">
              {isMonthly ? data.monthName : `Age ${data.age} (${data.year})`}
            </span>
            <span className="font-bold text-[#9E2A33]">{`Overall: ${data.Overall}/5`}</span>
          </div>
          <p className="text-stone-700 font-medium mb-1 leading-tight">
            {isMonthly ? data.tagline : data.theme}
          </p>
          <div className="space-y-0.5 mb-1">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex justify-between items-center gap-2">
                <span style={{ color: entry.color }} className="font-semibold">
                  {entry.name}:
                </span>
                <span className="font-bold text-stone-900">{entry.value}/5</span>
              </div>
            ))}
          </div>
          {!isMonthly && (
            <div className="border-t border-stone-100 pt-1 text-stone-600 text-[10.5px]">
              <strong>Driver:</strong> {data.trigger}
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  if (!yearlyPredictions || yearlyPredictions.length === 0) return null;

  const currentYearPred =
    yearlyPredictions.find((y) => y.year === selectedYear) ||
    yearlyPredictions[1] ||
    yearlyPredictions[0];

  const lifePath = currentYearPred.lifePathSynthesis;
  const lagnaName = VEDIC_RASIS[natalLagnaRasi - 1]?.sanskritName || 'Mithuna';
  const moonName = VEDIC_RASIS[natalMoonRasi - 1]?.sanskritName || 'Simha';

  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const SOLAR_INGRESSES = [
    { sign: 'Makara (Capricorn)', day: 14, theme: 'Makar Sankranti & Solar Ambition' },
    { sign: 'Kumbha (Aquarius)', day: 13, theme: 'Aquarius Social Innovation' },
    { sign: 'Meena (Pisces)', day: 14, theme: 'Intuitive Wisdom & Spiritual Ingress' },
    { sign: 'Mesha (Aries)', day: 14, theme: 'Exalted Solar Radiance & Spring Renewal' },
    { sign: 'Vrishabha (Taurus)', day: 15, theme: 'Wealth Stabilization & Venusian Harmony' },
    { sign: 'Mithuna (Gemini)', day: 15, theme: 'Intellectual Expansion & Commercial Trade' },
    { sign: 'Karka (Cancer)', day: 16, theme: 'Karka Sankranti & Domestic Sanctuary' },
    { sign: 'Simha (Leo)', day: 17, theme: 'Royal Solar Splendor & Executive Authority' },
    { sign: 'Kanya (Virgo)', day: 17, theme: 'Analytical Precision & Practical Mastery' },
    { sign: 'Tula (Libra)', day: 17, theme: 'Equinox Balance & Diplomatic Harmony' },
    { sign: 'Vrischika (Scorpio)', day: 16, theme: 'Transformative Insight & Occult Research' },
    { sign: 'Dhanu (Sagittarius)', day: 16, theme: 'Philosophical Elevation & Dharmic Vision' },
  ];

  const yearMonths: MonthWiseTransitPrediction[] = useMemo(() => {
    if (monthScopeMode === 'rolling25' && monthlyPredictions && monthlyPredictions.length > 0) {
      return monthlyPredictions;
    }
    const list: MonthWiseTransitPrediction[] = [];
    const source =
      monthlyPredictions && monthlyPredictions.length > 0 ? monthlyPredictions : ALL_MONTH_WISE_PREDICTIONS;
    for (let m = 1; m <= 12; m++) {
      const mm = String(m).padStart(2, '0');
      const key = `${currentYearPred.year}-${mm}`;
      const found = source.find((item) => item.monthKey === key);
      if (found) {
        list.push(found);
      } else {
        const mName = `${MONTH_NAMES[m - 1]} ${currentYearPred.year}`;
        const ingress = SOLAR_INGRESSES[m - 1];
        const rating = [1, 4, 7, 10, 11].includes(m) ? 5 : [2, 5, 9].includes(m) ? 4 : 3;
        list.push({
          monthKey: key,
          monthName: mName,
          tagline: `${ingress.theme} — ${currentYearPred.themeTitle}`,
          overallRating: rating,
          planetaryMovements: [
            {
              planet: 'Surya' as any,
              event: `Surya enters ${ingress.sign} on ${MONTH_NAMES[m - 1].slice(0, 3)} ${ingress.day}`,
              date: `${MONTH_NAMES[m - 1].slice(0, 3)} ${ingress.day}, ${currentYearPred.year}`,
              impactSummary: `Activates executive authority and solar vitality in ${ingress.sign}.`,
            },
            {
              planet: 'Guru' as any,
              event: `Devaguru Gochar aspecting Kendra & Trikona houses in ${currentYearPred.year}`,
              date: `All Month`,
              impactSummary: `Bestows divine grace over professional rise, wisdom, and financial growth.`,
            },
            {
              planet: 'Shani' as any,
              event: `Shani disciplined transit progression in ${currentYearPred.year}`,
              date: `All Month`,
              impactSummary: `Rewards systematic execution, patient endurance, and ethical conduct.`,
            },
          ],
          careerWealthForecast: `In ${mName}, professional milestones align with Muntha in House ${currentYearPred.munthaHouse}. Focus on strategic deliverables, client retention, and disciplined budgeting.`,
          loveFamilyForecast: `Warm domestic equilibrium and supportive family discussions throughout ${mName}. Fosters mutual understanding and harmony.`,
          healthVitalityForecast: `Maintain regular hydration, balanced nutrition, and circadian sleep schedules during ${MONTH_NAMES[m - 1]}.`,
          spiritualForecast: `Auspicious monthly lunar tithis favor mantra japa, morning Surya Namaskar, and charitable seva.`,
          dos: [
            `Prioritize core annual goals and align with Varsheshwara ${currentYearPred.varsheshwara}.`,
            `Review monthly financial accounts and maintain disciplined savings.`,
            `Dedicate 15 minutes daily to quiet contemplation and pranayama.`,
          ],
          donts: [
            `Avoid impulsive financial commitments or hasty verbal promises.`,
            `Do not ignore physical fatigue during high-workload weeks.`,
          ],
          favorableDays: `${MONTH_NAMES[m - 1].slice(0, 3)} 3, 8, 14, 19, 24, 29`,
          cautionDays: `${MONTH_NAMES[m - 1].slice(0, 3)} ${ingress.day} (Sankranti day), 27`,
          remedyOfMonth: `Honor Lord Surya and Varsheshwara ${currentYearPred.varsheshwara}: offer morning Arghya in copper vessel and practice charitable donation on Thursdays.`,
        });
      }
    }
    return list;
  }, [monthScopeMode, currentYearPred, monthlyPredictions]);

  const activeMonthData = useMemo(() => {
    return (
      yearMonths.find((m) => m.monthKey === internalSelectedMonthKey) ||
      yearMonths.find((m) => m.monthKey === currentActualMonthKey) ||
      yearMonths[0]
    );
  }, [yearMonths, internalSelectedMonthKey, currentActualMonthKey]);

  const monthlyChartData = useMemo(() => {
    return yearMonths.map((m, idx) => {
      const monthNum = idx + 1;
      const parts = m.monthName.split(' ');
      const mNameShort = parts[0]?.slice(0, 3) || `M${monthNum}`;
      const yrShort = parts[1] ? `'${parts[1].slice(2)}` : '';
      const shortName = monthScopeMode === 'rolling25' ? `${mNameShort} ${yrShort}` : mNameShort;

      const aspectEffects = calculateMonthGocharAspectScores(natalLagnaRasi, natalMoonRasi, m.monthKey);

      return {
        monthKey: m.monthKey,
        monthName: m.monthName,
        monthShort: shortName,
        tagline: m.tagline,
        Health: aspectEffects.health,
        Job: aspectEffects.job,
        Wealth: aspectEffects.wealth,
        Relations: aspectEffects.relations,
        Education: aspectEffects.education,
        Mental: aspectEffects.mental,
        NameFame: aspectEffects.nameFame,
        Property: aspectEffects.property,
        Children: aspectEffects.children,
        Overall: aspectEffects.overall,
        healthDriver: aspectEffects.healthDriver,
        jobDriver: aspectEffects.jobDriver,
        wealthDriver: aspectEffects.wealthDriver,
        relationsDriver: aspectEffects.relationsDriver,
        educationDriver: aspectEffects.educationDriver,
        mentalDriver: aspectEffects.mentalDriver,
        nameFameDriver: aspectEffects.nameFameDriver,
        propertyDriver: aspectEffects.propertyDriver,
        childrenDriver: aspectEffects.childrenDriver,
      };
    });
  }, [yearMonths, monthScopeMode, natalLagnaRasi, natalMoonRasi]);

  const activeMonthDataPoint = useMemo(() => {
    return monthlyChartData.find((d) => d.monthKey === activeMonthData.monthKey) || monthlyChartData[0];
  }, [monthlyChartData, activeMonthData]);

  const selectedMonthScore = activeMonthDataPoint
    ? ((activeMonthDataPoint as any)[primaryAspectKey] as number) || activeMonthDataPoint.Overall
    : 4.0;

  useEffect(() => {
    setAiLifePath(null);
    setAiLifePathError(null);
  }, [currentYearPred.year, userName, birthDate]);

  const handleGenerateAiLifePath = async () => {
    setIsLoadingAiLifePath(true);
    setAiLifePathError(null);
    try {
      const natalSummary = natalPlanets
        .filter((p) => p.name !== 'Lagna')
        .map((p) => ({
          planet: p.name,
          englishName: p.englishName,
          rasi: p.rasiName,
          house: p.house,
          nakshatra: p.nakshatra,
        }));

      const res = await fetch('/api/astrology/yearly-lifepath', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: userName,
          birthDate,
          birthTime,
          birthPlace,
          year: currentYearPred.year,
          ageInYear: currentYearPred.ageInYear,
          lagnaRasi: lagnaName,
          moonRasi: moonName,
          nakshatra: natalNakshatra,
          munthaRasi: currentYearPred.munthaRasi,
          munthaHouse: currentYearPred.munthaHouse,
          varsheshwara: currentYearPred.varsheshwara,
          progressedHouse: lifePath.progressedHouse,
          progressedRasi: lifePath.progressedRasi,
          doubleTransitHouses: lifePath.doubleTransitHouses,
          natalSummary,
          annualTransits: currentYearPred.majorTransitsSummary,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate yearly life-path forecast');
      }
      setAiLifePath(data);
    } catch (err: any) {
      setAiLifePathError(err.message || 'Unable to generate life-path forecast right now.');
    } finally {
      setIsLoadingAiLifePath(false);
    }
  };

  const monthlyAspectRows = [
    {
      key: 'Job',
      label: 'Career & Work',
      score: activeMonthDataPoint.Job,
      driver: activeMonthDataPoint.jobDriver || 'Workplace stability supported by Shani & Surya Gochar.',
    },
    {
      key: 'Wealth',
      label: 'Wealth & Finance',
      score: activeMonthDataPoint.Wealth,
      driver: activeMonthDataPoint.wealthDriver || 'Dhana yoga flow and liquid reserve management.',
    },
    {
      key: 'Health',
      label: 'Health & Vitality',
      score: activeMonthDataPoint.Health,
      driver: activeMonthDataPoint.healthDriver || 'Solar Prana vitality and seasonal Ayurvedic balance.',
    },
    {
      key: 'Relations',
      label: 'Love & Family',
      score: activeMonthDataPoint.Relations,
      driver: activeMonthDataPoint.relationsDriver || 'Shukra-Kalatra harmony and mutual domestic respect.',
    },
    {
      key: 'Education',
      label: 'Intellect & Study',
      score: activeMonthDataPoint.Education,
      driver: activeMonthDataPoint.educationDriver || 'Budha-Buddhi acumen, exam retention, and cognitive agility.',
    },
    {
      key: 'Mental',
      label: 'Mental Peace',
      score: activeMonthDataPoint.Mental,
      driver: activeMonthDataPoint.mentalDriver || 'Composed emotional poise and lunar serenity.',
    },
    {
      key: 'NameFame',
      label: 'Name & Fame',
      score: activeMonthDataPoint.NameFame,
      driver: activeMonthDataPoint.nameFameDriver || 'Public prestige, leadership honor, and Kirti.',
    },
    {
      key: 'Property',
      label: 'Property & Assets',
      score: activeMonthDataPoint.Property,
      driver: activeMonthDataPoint.propertyDriver || 'Bhoomi yoga stability and real estate equity.',
    },
    {
      key: 'Children',
      label: 'Children & Progeny',
      score: activeMonthDataPoint.Children,
      driver: activeMonthDataPoint.childrenDriver || 'Putra-Bhava growth, schooling progress, and harmony.',
    },
  ];

  const scorecardRows = [
    { label: 'Dharma (Purpose & Luck)', score: lifePath.lifePathScorecard?.dharmaAlignment ?? 88 },
    { label: 'Artha (Career & Wealth)', score: lifePath.lifePathScorecard?.arthaMomentum ?? 85 },
    { label: 'Kama (Relationships & Goals)', score: lifePath.lifePathScorecard?.kamaHarmony ?? 82 },
    { label: 'Moksha (Inner Mastery)', score: lifePath.lifePathScorecard?.mokshaClarity ?? 86 },
    { label: 'Name & Fame (Kirti / Honor)', score: lifePath.lifePathScorecard?.nameAndFameScore ?? 92 },
    { label: 'Property & Real Estate (Bhumi)', score: lifePath.lifePathScorecard?.propertyScore ?? 89 },
    { label: 'Children & Progeny (Santan Sukh)', score: lifePath.lifePathScorecard?.childrenScore ?? 90 },
  ];

  const purusharthaRows = [
    { title: 'Dharma (H1 · H5 · H9)', subtitle: 'Life Purpose & Fortune', text: lifePath.purusharthaMatrix.dharma },
    { title: 'Artha (H2 · H6 · H10)', subtitle: 'Material Rise & Vocation', text: lifePath.purusharthaMatrix.artha },
    { title: 'Kama (H3 · H7 · H11)', subtitle: 'Alliances & Desires', text: lifePath.purusharthaMatrix.kama },
    { title: 'Moksha (H4 · H8 · H12)', subtitle: 'Peace & Inner Awakening', text: lifePath.purusharthaMatrix.moksha },
  ];

  const pillarRows = [
    { label: 'Career & Job', text: currentYearPred.pillars.careerAndJob },
    { label: 'Wealth & Business', text: currentYearPred.pillars.wealthAndBusiness },
    { label: 'Name & Fame', text: currentYearPred.pillars.nameAndFame },
    { label: 'Property & Assets', text: currentYearPred.pillars.propertyAndAssets },
    { label: 'Children & Progeny', text: currentYearPred.pillars.childrenAndProgeny },
    { label: 'Marriage & Family', text: currentYearPred.pillars.marriageAndFamily },
    { label: 'Health & Vitality', text: currentYearPred.pillars.healthAndVitality },
    { label: 'Education & Intellect', text: currentYearPred.pillars.educationAndIntellect },
    { label: 'Mental State & Spirit', text: currentYearPred.pillars.mentalStateAndSpirit },
  ];

  return (
    <div className="space-y-6 text-stone-800">
      {/* Year Selector & Sub-View Folder Tabs */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-vedic font-bold text-stone-900 text-[15px]">
              {currentYearPred.year} Yearly &amp; Life-Path Forecast — {userName}
            </h3>
            <p className="text-[12.5px] text-stone-600">
              Age {currentYearPred.ageInYear} · Varsheshwara: <strong>{currentYearPred.varsheshwara}</strong> · Muntha: House {currentYearPred.munthaHouse} ({currentYearPred.munthaRasi})
            </p>
          </div>

          <div className="flex items-center gap-2 text-[13px]">
            <label htmlFor="yearly-select" className="text-stone-600 font-medium">
              Year:
            </label>
            <select
              id="yearly-select"
              value={currentYearPred.year}
              onChange={(e) => onSelectYear(Number(e.target.value))}
              className="bg-white border border-stone-300 rounded-md px-2.5 py-1 font-semibold text-stone-900 cursor-pointer"
            >
              {yearlyPredictions.map((yp) => (
                <option key={yp.year} value={yp.year}>
                  {yp.year}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Folder Tabs */}
        <div className="flex items-end gap-1.5 border-b border-stone-300 overflow-x-auto scrollbar-none text-[13px]">
          {[
            { id: 'all', label: 'Complete Forecast' },
            { id: '1month', label: `Month Focus (${activeMonthData.monthName.split(' ')[0]})` },
            { id: 'lifepath', label: 'Life-Path & Birth Chart' },
            { id: 'monthly', label: 'Monthly Breakdown' },
            { id: 'pillars', label: '9 Pillars & Quarters' },
          ].map((mode) => {
            const isActive = activeSubView === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setActiveSubView(mode.id as any)}
                className={`px-3.5 py-2 border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                    : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 1: Trend Curve Chart + Validated Aspect Score Table */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[12.5px]">
            <button
              type="button"
              onClick={() => {
                setGraphViewMode('monthly');
                setMonthScopeMode('rolling25');
              }}
              className={`px-2.5 py-1 rounded border cursor-pointer ${
                graphViewMode === 'monthly' && monthScopeMode === 'rolling25'
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-semibold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3]'
              }`}
            >
              25-Month Rolling Curve
            </button>
            <button
              type="button"
              onClick={() => {
                setGraphViewMode('monthly');
                setMonthScopeMode('year');
              }}
              className={`px-2.5 py-1 rounded border cursor-pointer ${
                graphViewMode === 'monthly' && monthScopeMode === 'year'
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-semibold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3]'
              }`}
            >
              12-Month ({currentYearPred.year})
            </button>
            <button
              type="button"
              onClick={() => setGraphViewMode('annual')}
              className={`px-2.5 py-1 rounded border cursor-pointer ${
                graphViewMode === 'annual'
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-semibold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3]'
              }`}
            >
              Annual Trend (Years)
            </button>

            {graphViewMode === 'annual' && (
              <div className="flex items-center gap-1 ml-2">
                <span className="text-stone-600 text-[12px]">Interval:</span>
                {[1, 5, 10].map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setGraphPeriod(period as 1 | 5 | 10)}
                    className={`px-2 py-0.5 rounded border text-[12px] cursor-pointer ${
                      graphPeriod === period
                        ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-semibold'
                        : 'bg-white border-stone-300 text-stone-700'
                    }`}
                  >
                    {period}Y
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1 text-[11.5px]">
            {aspectOptions.map((aspect) => {
              const isSelected = activeAspects.includes(aspect.key);
              return (
                <button
                  key={aspect.key}
                  type="button"
                  onClick={() => toggleAspect(aspect.key)}
                  className={`px-2 py-0.5 rounded border cursor-pointer ${
                    isSelected ? 'font-bold text-stone-900' : 'border-stone-200 text-stone-600 bg-white'
                  }`}
                  style={{
                    backgroundColor: isSelected ? `${aspect.color}20` : undefined,
                    borderColor: isSelected ? aspect.color : undefined,
                  }}
                >
                  {aspect.label}
                </button>
              );
            })}
            {activeAspects.length > 1 && (
              <button
                type="button"
                onClick={() => setActiveAspects(['Overall'])}
                className="text-[#9E2A33] hover:text-[#7A1C24] underline px-1 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="h-72 sm:h-80 w-full border border-stone-200 rounded-lg p-3 bg-white">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={graphViewMode === 'monthly' ? monthlyChartData : visibleChartData}
              margin={{ top: 14, right: 12, left: -16, bottom: 0 }}
              onClick={(e: any) => {
                if (graphViewMode === 'monthly' && e && e.activePayload && e.activePayload[0]) {
                  const mKey = e.activePayload[0].payload.monthKey;
                  if (mKey) handleMonthSelect(mKey);
                }
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F4" />
              <XAxis
                dataKey={graphViewMode === 'monthly' ? 'monthShort' : 'year'}
                tick={{ fontSize: 11, fill: '#57534E', fontWeight: 600 }}
                interval="preserveStartEnd"
              />
              <YAxis
                domain={[1, 5]}
                ticks={[1, 2, 3, 4, 5]}
                tick={{ fontSize: 11, fill: '#57534E', fontWeight: 600 }}
                tickFormatter={(v) => `${v}.0`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '4px' }} iconSize={8} />
              <ReferenceLine
                x={graphViewMode === 'monthly' ? activeMonthDataPoint.monthShort : selectedYear}
                stroke="#C4554D"
                strokeWidth={2}
                strokeDasharray="4 4"
              />
              <ReferenceLine
                y={selectedMonthScore}
                stroke="#C4554D"
                strokeWidth={1}
                strokeDasharray="4 4"
              />
              {aspectOptions.map(
                (aspect) =>
                  activeAspects.includes(aspect.key) && (
                    <Line
                      key={aspect.key}
                      type="monotone"
                      dataKey={aspect.key}
                      name={aspect.label}
                      stroke={aspect.color}
                      strokeWidth={aspect.key === 'Overall' ? 2.5 : 1.8}
                      dot={{ r: 3, fill: aspect.color }}
                      activeDot={{ r: 5 }}
                      connectNulls={true}
                    />
                  )
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Clean Validated Aspect Score Table (replaces 9 colored cards) */}
        {graphViewMode === 'monthly' && (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-vedic font-bold text-stone-900 text-[14px]">
                Transit Aspect Scores for {activeMonthData.monthName} (Overall {activeMonthDataPoint.Overall?.toFixed(1)}/5.0)
              </h4>
              <span className="text-[12px] text-stone-500">Click any row to toggle its line on the graph</span>
            </div>
            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[12.5px] border-collapse">
                <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <tr>
                    <th className="py-2 px-3 w-44">Life Aspect</th>
                    <th className="py-2 px-3 w-24">Score</th>
                    <th className="py-2 px-3 w-24">Curve</th>
                    <th className="py-2 px-3">Astrological Driver</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {monthlyAspectRows.map((row) => {
                    const isAspectActive = activeAspects.includes(row.key);
                    return (
                      <tr
                        key={row.key}
                        onClick={() => toggleAspect(row.key)}
                        className={`cursor-pointer ${isAspectActive ? 'bg-[#FFF1EE]' : 'hover:bg-[#FFF8F6]'}`}
                      >
                        <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">{row.label}</td>
                        <td className="py-2 px-3 font-mono font-bold text-stone-900 whitespace-nowrap">
                          {row.score?.toFixed(1)} / 5
                        </td>
                        <td className="py-2 px-3 whitespace-nowrap text-[#9E2A33] font-semibold">
                          {isAspectActive ? 'Shown' : 'Hidden'}
                        </td>
                        <td className="py-2 px-3 text-stone-700 leading-relaxed">{row.driver}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Section 2: Month-by-Month Details */}
      {(activeSubView === 'all' || activeSubView === 'monthly' || activeSubView === '1month') && (
        <section className="space-y-4 border-t border-stone-200 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-vedic font-bold text-stone-900 text-[15px]">
                Monthly Gochar Reading — {activeMonthData.monthName}
              </h4>
              <p className="text-[12.5px] text-stone-600">
                {'★'.repeat(activeMonthData.overallRating)} · Auspicious: <strong>{activeMonthData.favorableDays}</strong> · Caution: <strong>{activeMonthData.cautionDays}</strong>
              </p>
            </div>

            <div className="flex items-center gap-2 text-[12.5px]">
              <button
                type="button"
                onClick={() => setMonthScopeMode(monthScopeMode === 'rolling25' ? 'year' : 'rolling25')}
                className="px-2.5 py-1 rounded border border-stone-300 bg-white hover:bg-stone-50 text-stone-800 font-medium cursor-pointer"
              >
                {monthScopeMode === 'rolling25' ? '25-Month Window' : `Year ${currentYearPred.year}`}
              </button>
              <select
                value={activeMonthData.monthKey}
                onChange={(e) => handleMonthSelect(e.target.value)}
                className="bg-white border border-stone-300 rounded px-2.5 py-1 font-semibold text-stone-900 cursor-pointer"
              >
                {yearMonths.map((m) => (
                  <option key={m.monthKey} value={m.monthKey}>
                    {m.monthName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5 text-[13.5px] text-stone-700 leading-relaxed">
            <p className="font-semibold text-stone-900">{activeMonthData.tagline}</p>
            <p>
              <strong>Monthly Upay:</strong> {activeMonthData.remedyOfMonth}
            </p>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <tr>
                  <th className="py-2 px-3 w-48">Life Domain</th>
                  <th className="py-2 px-3">Forecast for {activeMonthData.monthName}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                <tr>
                  <td className="py-2 px-3 font-semibold text-stone-900 align-top">Career &amp; Wealth</td>
                  <td className="py-2 px-3 text-stone-700">{activeMonthData.careerWealthForecast}</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-stone-900 align-top">Love &amp; Family</td>
                  <td className="py-2 px-3 text-stone-700">{activeMonthData.loveFamilyForecast}</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-stone-900 align-top">Health &amp; Vitality</td>
                  <td className="py-2 px-3 text-stone-700">{activeMonthData.healthVitalityForecast}</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-stone-900 align-top">Spiritual &amp; Festivals</td>
                  <td className="py-2 px-3 text-stone-700">{activeMonthData.spiritualForecast}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {activeMonthData.planetaryMovements && activeMonthData.planetaryMovements.length > 0 && (
            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[12.5px] border-collapse">
                <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <tr>
                    <th className="py-2 px-3 w-28">Planet</th>
                    <th className="py-2 px-3 w-36">Date</th>
                    <th className="py-2 px-3">Event</th>
                    <th className="py-2 px-3">Impact</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {activeMonthData.planetaryMovements.map((pm, pidx) => (
                    <tr key={pidx}>
                      <td className="py-2 px-3 font-semibold text-stone-900">{pm.planet}</td>
                      <td className="py-2 px-3 text-stone-600">{pm.date}</td>
                      <td className="py-2 px-3 text-stone-800">{pm.event}</td>
                      <td className="py-2 px-3 text-stone-700">{pm.impactSummary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="space-y-2 text-[13.5px] text-stone-700 leading-relaxed">
            <div>
              <strong className="text-stone-900 block mb-1">Monthly Do&apos;s:</strong>
              <ul className="list-disc pl-5 space-y-1">
                {activeMonthData.dos.map((d, didx) => (
                  <li key={didx}>{d}</li>
                ))}
              </ul>
            </div>
            <div>
              <strong className="text-stone-900 block mb-1">Monthly Don&apos;ts:</strong>
              <ul className="list-disc pl-5 space-y-1">
                {activeMonthData.donts.map((d, didx) => (
                  <li key={didx}>{d}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Section 3: Comprehensive Life-Path Forecast */}
      {(activeSubView === 'all' || activeSubView === 'lifepath') && (
        <section className="space-y-4 border-t border-stone-200 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-vedic font-bold text-stone-900 text-[15px]">
                {currentYearPred.year} Life-Path Forecast (Birth Chart × Transits)
              </h4>
              <p className="text-[12.5px] text-stone-600">
                Lagna {lagnaName} · Moon {moonName} · Progressed House {lifePath.progressedHouse} ({lifePath.progressedRasi}) · Progressed Lord {lifePath.progressedLord}
              </p>
            </div>

            <button
              type="button"
              onClick={handleGenerateAiLifePath}
              disabled={isLoadingAiLifePath}
              className="inline-flex items-center gap-1.5 bg-stone-900 hover:bg-stone-800 text-white text-[12.5px] font-semibold py-1.5 px-3 rounded cursor-pointer disabled:opacity-50"
            >
              {isLoadingAiLifePath ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FFDCD5]" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-[#FFDCD5]" />
                  <span>AI Life-Path Synthesis ({currentYearPred.year})</span>
                </>
              )}
            </button>
          </div>

          {aiLifePathError && <p className="text-[13px] text-rose-700">{aiLifePathError}</p>}

          {aiLifePath && (
            <div className="space-y-2 text-[13.5px] text-stone-700 leading-relaxed">
              <p className="font-semibold text-stone-900">{aiLifePath.destinyHeadline}</p>
              <p>{aiLifePath.lifePathOverview}</p>
              <p><strong>Career &amp; Wealth:</strong> {aiLifePath.careerWealthTrajectory}</p>
              <p><strong>Relationships &amp; Family:</strong> {aiLifePath.relationshipsFamilyPath}</p>
              <p><strong>Spiritual &amp; Karmic Lesson:</strong> {aiLifePath.spiritualKarmicLesson}</p>
              {aiLifePath.nameAndFameTrajectory && (
                <p><strong>Name &amp; Fame:</strong> {aiLifePath.nameAndFameTrajectory}</p>
              )}
              {aiLifePath.propertyAssetsTrajectory && (
                <p><strong>Property &amp; Assets:</strong> {aiLifePath.propertyAssetsTrajectory}</p>
              )}
              {aiLifePath.childrenProgenyTrajectory && (
                <p><strong>Children &amp; Progeny:</strong> {aiLifePath.childrenProgenyTrajectory}</p>
              )}
              {aiLifePath.keyMilestones && aiLifePath.keyMilestones.length > 0 && (
                <div>
                  <strong className="text-stone-900 block mb-1">Key {currentYearPred.year} Milestones:</strong>
                  <ul className="list-disc pl-5 space-y-1">
                    {aiLifePath.keyMilestones.map((ms, i) => (
                      <li key={i}>{ms}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="space-y-1.5 text-[13.5px] text-stone-700 leading-relaxed">
            <p className="font-semibold text-stone-900">{lifePath.lifePathHeadline}</p>
            <p>{lifePath.lifePathNarrative}</p>
            {lifePath.doubleTransitHouses.length > 0 && (
              <p>
                <strong>Double-Transit Houses Active:</strong> {lifePath.doubleTransitHouses.map((h) => `H${h}`).join(', ')}
              </p>
            )}
          </div>

          {/* Alignment Scorecard + Chatur-Purushartha Matrix */}
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[12.5px] border-collapse">
              <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <tr>
                  <th className="py-2 px-3">Life-Path Dimension</th>
                  <th className="py-2 px-3 w-28">Alignment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {scorecardRows.map((item) => (
                  <tr key={item.label}>
                    <td className="py-2 px-3 font-medium text-stone-900">{item.label}</td>
                    <td className="py-2 px-3 font-mono font-bold text-stone-900">{item.score}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[12.5px] border-collapse">
              <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <tr>
                  <th className="py-2 px-3 w-48">Purushartha Pillar</th>
                  <th className="py-2 px-3 w-44">Focus</th>
                  <th className="py-2 px-3">Reading</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {purusharthaRows.map((p) => (
                  <tr key={p.title}>
                    <td className="py-2 px-3 font-semibold text-stone-900 align-top">{p.title}</td>
                    <td className="py-2 px-3 text-stone-600 align-top">{p.subtitle}</td>
                    <td className="py-2 px-3 text-stone-700 leading-relaxed">{p.text}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Activated Natal Planets */}
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[12.5px] border-collapse">
              <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <tr>
                  <th className="py-2 px-3 w-32">Natal Graha</th>
                  <th className="py-2 px-3 w-36">Placement</th>
                  <th className="py-2 px-3 w-44">Transit Trigger</th>
                  <th className="py-2 px-3">Life-Path Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {lifePath.triggeredNatalPlanets.map((tp, idx) => (
                  <tr key={idx}>
                    <td className="py-2 px-3 font-semibold text-stone-900 align-top">{tp.planet}</td>
                    <td className="py-2 px-3 text-stone-700 align-top">{tp.natalPlacement}</td>
                    <td className="py-2 px-3 text-[#9E2A33] font-medium align-top">{tp.transitTrigger}</td>
                    <td className="py-2 px-3 text-stone-700 leading-relaxed">{tp.lifePathImpact}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Turning Points */}
          {lifePath.karmicTurningPoints && lifePath.karmicTurningPoints.length > 0 && (
            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[12.5px] border-collapse">
                <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <tr>
                    <th className="py-2 px-3 w-40">Window</th>
                    <th className="py-2 px-3 w-28">House</th>
                    <th className="py-2 px-3 w-48">Turning Point</th>
                    <th className="py-2 px-3">Guidance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {lifePath.karmicTurningPoints.map((ktp, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-3 font-semibold text-stone-900 align-top">{ktp.window}</td>
                      <td className="py-2 px-3 text-stone-600 align-top">{ktp.activatedHouse}</td>
                      <td className="py-2 px-3 font-semibold text-stone-900 align-top">{ktp.title}</td>
                      <td className="py-2 px-3 text-stone-700 leading-relaxed">{ktp.guidance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Special Trajectories: Name & Fame, Property, Children */}
          <div className="space-y-2 text-[13.5px] text-stone-700 leading-relaxed">
            <p>
              <strong>Name &amp; Fame ({lifePath.domainForecasts?.nameAndFame?.score ?? 92}%):</strong>{' '}
              {lifePath.domainForecasts?.nameAndFame?.analysis ?? currentYearPred.pillars.nameAndFame}{' '}
              <em>Upay: {lifePath.domainForecasts?.nameAndFame?.remedy ?? 'Offer water to Lord Surya at sunrise.'}</em>
            </p>
            <p>
              <strong>Property &amp; Assets ({lifePath.domainForecasts?.property?.score ?? 89}%):</strong>{' '}
              {lifePath.domainForecasts?.property?.analysis ?? currentYearPred.pillars.propertyAndAssets}{' '}
              <em>Upay: {lifePath.domainForecasts?.property?.remedy ?? 'Recite Hanuman Chalisa on Tuesdays.'}</em>
            </p>
            <p>
              <strong>Children &amp; Progeny ({lifePath.domainForecasts?.children?.score ?? 90}%):</strong>{' '}
              {lifePath.domainForecasts?.children?.analysis ?? currentYearPred.pillars.childrenAndProgeny}{' '}
              <em>Upay: {lifePath.domainForecasts?.children?.remedy ?? 'Recite Santana Gopala Mantra on Thursdays.'}</em>
            </p>
          </div>
        </section>
      )}

      {/* Section 4: Annual Slow-Planet Transits, 9 Core Pillars & Quarterly Roadmap */}
      <section className="space-y-4 border-t border-stone-200 pt-5">
        <h4 className="font-vedic font-bold text-stone-900 text-[15px]">
          {currentYearPred.year} Annual Planetary Overview &amp; Pillars
        </h4>

        <div className="space-y-1.5 text-[13.5px] text-stone-700 leading-relaxed">
          <p><strong>Guru (Jupiter) Transit:</strong> {currentYearPred.majorTransitsSummary.guruTransit}</p>
          <p><strong>Shani (Saturn) Transit:</strong> {currentYearPred.majorTransitsSummary.shaniTransit}</p>
          <p><strong>Rahu–Ketu Axis:</strong> {currentYearPred.majorTransitsSummary.rahuKetuTransit}</p>
        </div>

        {(activeSubView === 'all' || activeSubView === 'pillars') && (
          <>
            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <tr>
                    <th className="py-2 px-3 w-48">Annual Pillar</th>
                    <th className="py-2 px-3">Forecast for {currentYearPred.year}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {pillarRows.map((pillar) => (
                    <tr key={pillar.label}>
                      <td className="py-2 px-3 font-semibold text-stone-900 align-top whitespace-nowrap">
                        {pillar.label}
                      </td>
                      <td className="py-2 px-3 text-stone-700 leading-relaxed">{pillar.text}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <tr>
                    <th className="py-2 px-3 w-36">Quarter</th>
                    <th className="py-2 px-3 w-40">Tone</th>
                    <th className="py-2 px-3">Quarterly Progression</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {currentYearPred.quarterlyBreakdown.map((q) => (
                    <tr key={q.quarter}>
                      <td className="py-2 px-3 font-semibold text-stone-900 align-top">{q.quarter}</td>
                      <td className="py-2 px-3 font-medium text-stone-800 align-top">{q.tone}</td>
                      <td className="py-2 px-3 text-stone-700 leading-relaxed">{q.summary}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        <div className="space-y-1 text-[13.5px] text-stone-700 leading-relaxed">
          <p><strong>Peak Auspicious Months ({currentYearPred.year}):</strong> {currentYearPred.bestMonths}</p>
          <p><strong>Mindful Caution Windows:</strong> {currentYearPred.cautionMonths}</p>
          <p><strong>Annual Varshaphal Remedy (Upay):</strong> {currentYearPred.annualRemedy}</p>
        </div>
      </section>
    </div>
  );
}

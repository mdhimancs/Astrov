import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine
} from 'recharts';
import {
  Calendar,
  Sparkles,
  Briefcase,
  TrendingUp,
  Heart,
  Activity,
  GraduationCap,
  Brain,
  Compass,
  Award,
  ShieldCheck,
  Layers,
  Loader2,
  CheckCircle2,
  Flame,
  Star,
  Home,
  Baby,
  XCircle,
  ArrowRight,
  Sun,
  Moon,
  Clock,
} from 'lucide-react';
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
  const [isScrollBounded, setIsScrollBounded] = useState(true);
  const [aiLifePath, setAiLifePath] = useState<AiYearlyLifePathResponse | null>(null);
  const [isLoadingAiLifePath, setIsLoadingAiLifePath] = useState(false);
  const [aiLifePathError, setAiLifePathError] = useState<string | null>(null);

  // Current Actual Month & Year for Defaulting
  const now = new Date();
  const currentActualYear = now.getFullYear();
  const currentActualMonthKey = `${currentActualYear}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const currentMonthName = now.toLocaleString('en-US', { month: 'short' });
  const currentMonthYearLabel = `${currentMonthName} ${currentActualYear}`;

  const [monthScopeMode, setMonthScopeMode] = useState<'rolling25' | 'year'>('rolling25');

  const [internalSelectedMonthKey, setInternalSelectedMonthKey] = useState<string>(() => {
    if (selectedMonthKey) {
      return selectedMonthKey;
    }
    if (selectedYear === currentActualYear) {
      return currentActualMonthKey;
    }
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

  const scrollRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (scrollRef.current) {
      const activeElement = scrollRef.current.querySelector('.active-year');
      if (activeElement) {
        activeElement.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [selectedYear]);

  const getSentimentScore = (text: string) => {
    if (text.includes('Excellent') || text.includes('Great')) return 5;
    if (text.includes('Good') || text.includes('Stable')) return 4;
    if (text.includes('Moderate') || text.includes('Average')) return 3;
    if (text.includes('Caution') || text.includes('Challenging')) return 2;
    return 1;
  };

  const [graphPeriod, setGraphPeriod] = useState<1 | 5 | 10>(5);
  const birthYear = birthDate ? parseInt(birthDate.slice(0, 4), 10) || new Date(birthDate).getFullYear() || 1990 : 1990;
  // Default to ONLY 'Overall' selected by default
  const [activeAspects, setActiveAspects] = useState<string[]>(['Overall']);
  
  const toggleAspect = (aspect: string) => {
    setActiveAspects((prev) => {
      if (prev.includes(aspect)) {
        if (prev.length === 1) return prev; // Keep at least one aspect selected
        return prev.filter((a) => a !== aspect);
      } else {
        return [...prev, aspect];
      }
    });
  };
  
  const aspectOptions = [
    { key: 'Overall', label: 'Overall', color: '#D97706' }, // Amber-600
    { key: 'Health', label: 'Health', color: '#0284C7' },   // Sky-600
    { key: 'Job', label: 'Job', color: '#059669' },         // Emerald-600
    { key: 'Wealth', label: 'Wealth', color: '#CA8A04' },   // Yellow-600
    { key: 'Relations', label: 'Relations', color: '#E11D48' }, // Rose-600
    { key: 'Education', label: 'Education', color: '#6366F1' }, // Indigo-500
    { key: 'Mental', label: 'Mental', color: '#9333EA' },   // Purple-600
    { key: 'NameFame', label: 'Name & Fame', color: '#B45309' }, // Amber-700 / Royal Gold
    { key: 'Property', label: 'Property', color: '#0D9488' },   // Teal-600 / Earth & Asset
    { key: 'Children', label: 'Children', color: '#EA580C' },   // Orange-600 / Saffron Progeny
  ];
  const maxAge = 99;
  
  // Create a full array of years from birthYear to birthYear + 99 with mathematically grounded 1.0-5.0 aspect scores
  const allYears = Array.from({ length: maxAge + 1 }, (_, i) => birthYear + i);
  
  const chartData = allYears.map((year) => {
    const age = year - birthYear;
    const prediction = yearlyPredictions.find((yp) => yp.year === year);
    
    // Astrological cycles derived from Vedic principles
    const munthaHouse = ((natalLagnaRasi - 1 + Math.max(1, age)) % 12) + 1;
    const guruWave = Math.sin(((age % 12) / 12) * 2 * Math.PI); // Jupiter 12-yr cycle
    const shaniWave = Math.sin(((age % 30) / 30) * 2 * Math.PI); // Saturn 29.5-yr cycle
    const rahuWave = Math.cos(((age % 18) / 18) * 2 * Math.PI);  // Rahu 18-yr cycle
    
    // 1. Health & Vitality (Scale 1.0 - 5.0)
    let healthScore = 3.8 + shaniWave * 0.5 + guruWave * 0.3;
    if (age <= 22) healthScore += 0.4; // youthful vigor
    if ([6, 8].includes(munthaHouse)) healthScore -= 0.6; // Trika dip
    if ([1, 9].includes(munthaHouse)) healthScore += 0.5; // Lagna/Bhagya vitality
    healthScore = Math.max(1.5, Math.min(5.0, Math.round(healthScore * 10) / 10));

    // 2. Job & Career (Scale 1.0 - 5.0)
    let jobScore = 2.0;
    if (age < 18) {
      jobScore = 1.2 + (age / 18) * 1.5; // schooling / preparation
    } else if (age >= 18 && age < 25) {
      jobScore = 3.2 + guruWave * 0.4;
    } else if (age >= 25 && age <= 60) {
      jobScore = 3.8 + guruWave * 0.5 + shaniWave * 0.4;
      if ([10, 11, 1].includes(munthaHouse)) jobScore += 0.6; // Career zenith
      if ([8, 12].includes(munthaHouse)) jobScore -= 0.5; // Restructuring dip
    } else {
      jobScore = 3.6 + guruWave * 0.3; // Senior advisory / legacy
    }
    jobScore = Math.max(1.0, Math.min(5.0, Math.round(jobScore * 10) / 10));

    // 3. Wealth & Business (Scale 1.0 - 5.0)
    let wealthScore = 2.5;
    if (age < 20) {
      wealthScore = 2.2 + (age / 20) * 0.8;
    } else {
      wealthScore = 3.5 + guruWave * 0.6 + rahuWave * 0.3;
      if ([2, 11, 9].includes(munthaHouse)) wealthScore += 0.7; // Dhana/Labha peak
      if (munthaHouse === 12) wealthScore -= 0.6; // Expense / foreign transit dip
    }
    wealthScore = Math.max(1.2, Math.min(5.0, Math.round(wealthScore * 10) / 10));

    // 4. Relations & Marriage (Scale 1.0 - 5.0)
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

    // 5. Education & Intellect (Scale 1.0 - 5.0)
    let eduScore = 3.5;
    if (age >= 5 && age <= 24) {
      eduScore = 4.3 + guruWave * 0.5; // Peak academic studies
    } else {
      eduScore = 3.5 + guruWave * 0.4; // Continuous wisdom & certifications
      if ([4, 5, 9].includes(munthaHouse)) eduScore += 0.6;
    }
    eduScore = Math.max(1.8, Math.min(5.0, Math.round(eduScore * 10) / 10));

    // 6. Mental Peace & Spirit (Scale 1.0 - 5.0)
    let mentalScore = 3.6 + guruWave * 0.5 - shaniWave * 0.3;
    if ([4, 5, 9, 12].includes(munthaHouse)) mentalScore += 0.5;
    if (munthaHouse === 8) mentalScore -= 0.6;
    mentalScore = Math.max(1.5, Math.min(5.0, Math.round(mentalScore * 10) / 10));

    // 7. Name & Fame (Scale 1.0 - 5.0)
    let nameFameScore = 2.4;
    if (age < 20) {
      nameFameScore = 2.2 + (age / 20) * 1.0;
    } else if (age >= 20 && age <= 65) {
      nameFameScore = 3.7 + guruWave * 0.5 + Math.abs(shaniWave) * 0.3;
      if ([1, 10, 11, 5].includes(munthaHouse)) nameFameScore += 0.7;
    } else {
      nameFameScore = 4.0 + guruWave * 0.4; // Elder respect & advisory honor
    }
    nameFameScore = Math.max(1.5, Math.min(5.0, Math.round(nameFameScore * 10) / 10));

    // 8. Property & Assets (Scale 1.0 - 5.0)
    let propertyScore = 1.8;
    if (age < 24) {
      propertyScore = 1.6 + (age / 24) * 1.2;
    } else if (age >= 24 && age <= 70) {
      propertyScore = 3.5 + Math.abs(guruWave) * 0.5 + shaniWave * 0.4;
      if ([4, 2, 11, 9].includes(munthaHouse)) propertyScore += 0.7;
      if (munthaHouse === 12) propertyScore -= 0.5;
    } else {
      propertyScore = 3.9 + guruWave * 0.3; // Established estate & ancestral peace
    }
    propertyScore = Math.max(1.2, Math.min(5.0, Math.round(propertyScore * 10) / 10));

    // 9. Children & Progeny (Scale 1.0 - 5.0)
    let childrenScore = 2.0;
    if (age < 22) {
      childrenScore = 2.1 + (age / 22) * 1.0;
    } else if (age >= 22 && age <= 48) {
      childrenScore = 3.7 + guruWave * 0.6; // Peak child-bearing & early schooling
      if ([5, 9, 1, 11].includes(munthaHouse)) childrenScore += 0.6;
    } else if (age > 48 && age <= 72) {
      childrenScore = 3.8 + guruWave * 0.5; // Children's career, marriage & grandchildren
      if ([5, 9].includes(munthaHouse)) childrenScore += 0.5;
    } else {
      childrenScore = 3.7 + guruWave * 0.4; // Family lineage legacy & bliss
    }
    childrenScore = Math.max(1.5, Math.min(5.0, Math.round(childrenScore * 10) / 10));

    // Overall Composite (Average of all 9 pillars)
    const overallScore = Math.round(
      ((healthScore + jobScore + wealthScore + relationsScore + eduScore + mentalScore + nameFameScore + propertyScore + childrenScore) / 9) * 10
    ) / 10;

    let theme = prediction ? prediction.themeTitle : `Age ${age}: Muntha in House ${munthaHouse}`;
    let trigger = '';
    if ([10, 11].includes(munthaHouse)) {
      trigger = `Muntha in H${munthaHouse} activates high professional authority and cash surplus.`;
    } else if ([4, 9].includes(munthaHouse)) {
      trigger = `Jupiter & 9th/4th house harmony elevates education, inner peace, and divine fortune.`;
    } else if ([6, 8, 12].includes(munthaHouse)) {
      trigger = `Trika House ${munthaHouse} transit prompts health vigilance and spiritual restructuring.`;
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
      majorTransits: prediction ? prediction.majorTransitsSummary : null,
      triggeredPlanets: prediction ? prediction.lifePathSynthesis?.triggeredNatalPlanets : [],
    };
  });

  // Find data point for current actual year and score for primary active aspect
  const currentYearDataPoint = chartData.find((d) => d.year === currentActualYear);
  const primaryAspectKey = activeAspects[0] || 'Overall';
  const currentYearScore = currentYearDataPoint
    ? ((currentYearDataPoint as any)[primaryAspectKey] as number) || currentYearDataPoint.Overall || 3.8
    : 3.8;

  // Filter data points based on 1, 5, or 10 year interval, ensuring current year is always included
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
        <div className="bg-white p-2.5 rounded-lg border border-amber-300 shadow-xl text-[11px] max-w-xs z-50">
          <div className="flex items-center justify-between border-b border-stone-100 pb-1 mb-1">
            <span className="font-bold text-stone-900 text-[12px]">
              {isMonthly ? `${data.monthName}` : `Age ${data.age} (Year ${data.year})`}
            </span>
            <span className="font-bold text-amber-800">{`Overall: ${data.Overall}/5`}</span>
          </div>
          <p className="text-amber-900 font-semibold mb-1.5 text-[10.5px] leading-tight">
            {isMonthly ? data.tagline : data.theme}
          </p>
          
          <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 mb-1.5 text-[10.5px]">
            {payload.map((entry: any, index: number) => (
              <div key={index} className="flex justify-between items-center space-x-1">
                <span style={{ color: entry.color }} className="font-semibold">
                  {entry.name}:
                </span>
                <span className="font-bold text-stone-900">{entry.value}/5</span>
              </div>
            ))}
          </div>

          {!isMonthly && (
            <div className="border-t border-amber-100 pt-1 text-stone-600 text-[10px] leading-tight">
              <strong className="text-stone-900">Planetary Driver:</strong> {data.trigger}
            </div>
          )}
          {isMonthly && (
            <div className="border-t border-amber-100 pt-1 text-stone-700 text-[10px] space-y-0.5">
              <div>
                <strong className="text-amber-950">Planetary Driver:</strong>{' '}
                <span className="text-stone-700">
                  {data.jobDriver ? data.jobDriver.split(';')[0] : data.tagline}
                </span>
              </div>
              <div className="text-amber-800 text-[9px] font-semibold italic">
                Click node to select {data.monthShort} Gochar details
              </div>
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
    'July', 'August', 'September', 'October', 'November', 'December'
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
    const source = monthlyPredictions && monthlyPredictions.length > 0 ? monthlyPredictions : ALL_MONTH_WISE_PREDICTIONS;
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

      // Authentic, validated Parashari Gochar planetary transit calculation
      const aspectEffects = calculateMonthGocharAspectScores(
        natalLagnaRasi,
        natalMoonRasi,
        m.monthKey
      );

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
    return (
      monthlyChartData.find((d) => d.monthKey === activeMonthData.monthKey) ||
      monthlyChartData[0]
    );
  }, [monthlyChartData, activeMonthData]);

  const selectedMonthScore = activeMonthDataPoint
    ? ((activeMonthDataPoint as any)[primaryAspectKey] as number) || activeMonthDataPoint.Overall
    : 4.0;

  // Reset AI synthesis when year or user changes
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
      setAiLifePathError(
        err.message || 'Unable to generate AI life-path forecast right now. Showing Vedic calculation below.'
      );
    } finally {
      setIsLoadingAiLifePath(false);
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-lg border border-amber-200/90 shadow-3xs overflow-hidden">
      {/* Top Header & Year Selector Bar */}
      <div className="px-2.5 py-2 bg-gradient-to-r from-amber-50/80 via-[#FAF8F5] to-white border-b border-amber-200/80 flex flex-col md:flex-row md:items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center space-x-1.5">
            <Award className="w-4 h-4 text-amber-700" />
            <h3 className="font-vedic font-black text-stone-950 text-[14px] uppercase tracking-wider leading-tight">
              Yearly Forecast &amp; Life-Path Module (Varshaphal &amp; Natal-Transit Synthesis)
            </h3>
          </div>
          <span className="px-2 py-0.5 rounded bg-amber-100/80 text-amber-950 border border-amber-300 text-[11px] font-bold">
            Age {currentYearPred.ageInYear} in {currentYearPred.year}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Sub-Module Lens Deck of Cards */}
          <div className="flex flex-wrap items-center gap-1">
            {[
              { id: 'all', label: 'Complete Forecast' },
              { id: '1month', label: `1-Month Focus (${activeMonthData.monthName.split(' ')[0]})` },
              { id: 'lifepath', label: 'Life-Path & Birth Chart' },
              { id: 'monthly', label: 'Monthly Breakdown' },
              { id: 'pillars', label: '9 Pillars & Quarters' },
            ].map((mode) => {
              const isActive = activeSubView === mode.id;
              return (
                <div
                  key={mode.id}
                  onClick={() => setActiveSubView(mode.id as any)}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-vedic font-bold transition-all cursor-pointer border ${
                    isActive
                      ? 'bg-amber-50/90 border-amber-400 ring-1 ring-amber-300 text-amber-950 shadow-2xs'
                      : 'bg-white border-stone-200/80 text-stone-700 hover:border-amber-300 hover:bg-[#FAF8F5]'
                  }`}
                >
                  {mode.label}
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => setIsScrollBounded(!isScrollBounded)}
              className={`rounded-md px-2 py-0.5 text-[11px] font-vedic font-bold transition-all cursor-pointer border ${
                isScrollBounded
                  ? 'bg-amber-100/90 text-amber-950 border-amber-300 shadow-2xs'
                  : 'bg-white border-stone-200/80 text-stone-700 hover:border-amber-300 hover:bg-[#FAF8F5]'
              }`}
              title={isScrollBounded ? 'Scrollable container active (reduces page length). Click to expand.' : 'Page expanded. Click to enable compact scroll view.'}
            >
              {isScrollBounded ? 'Scroll: 600px' : 'Expanded'}
            </button>
          </div>

          {/* Year Selection Deck of Cards */}
          <div className="flex items-center gap-1 shrink-0 overflow-x-auto max-w-[400px]" ref={scrollRef}>
            {yearlyPredictions.map((yp) => {
              const isSelected = yp.year === currentYearPred.year;
              return (
                <div
                  key={yp.year}
                  onClick={() => onSelectYear(yp.year)}
                  className={`rounded-md px-2.5 py-1 text-[12px] font-vedic font-bold transition-all cursor-pointer border ${isSelected ? 'active-year ' : ''} ${
                    isSelected
                      ? 'bg-amber-50/90 border-amber-400 ring-1 ring-amber-300 text-amber-950 shadow-2xs'
                      : 'bg-white border-stone-200/80 text-stone-700 hover:border-amber-300 hover:bg-[#FAF8F5]'
                  }`}
                >
                  {yp.year}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Yearly Dossier Content (Scrollable Container to reduce page length) */}
      <div className={`p-2.5 space-y-2.5 ${isScrollBounded ? 'max-h-[600px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-amber-300 hover:scrollbar-thumb-amber-400 scrollbar-track-stone-100' : ''}`}>
        {/* Year Headline, Muntha Vitals & Rating */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 pb-2 border-b border-stone-100">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-vedic font-black text-stone-950 text-[17px] tracking-tight">
                {currentYearPred.year} Annual Horoscope — {currentYearPred.themeTitle}
              </span>
              <span className="text-amber-500 text-[14px] font-bold">
                {'★'.repeat(currentYearPred.overallRating)}
              </span>
            </div>
            <p className="text-[13px] text-stone-700 leading-snug">
              {currentYearPred.munthaEffect}
            </p>
          </div>

          {/* Tajika Varshaphal & Natal Vitals Badges */}
          <div className="flex flex-wrap items-center gap-1.5 shrink-0 text-[12px]">
            <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-950 border border-amber-200 font-bold">
              Muntha: {currentYearPred.munthaRasi} (H{currentYearPred.munthaHouse})
            </span>
            <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-950 border border-purple-200 font-bold">
              Varsheshwara: {currentYearPred.varsheshwara}
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-950 border border-emerald-200 font-bold">
              Progressed H{lifePath.progressedHouse}: {lifePath.progressedRasi}
            </span>
          </div>
        </div>

        {/* 1-Month Focus & Monthly Gochar Pulse Card inside 2026 Annual Horoscope */}
        <div className="bg-gradient-to-r from-amber-50/90 via-[#FAF8F5] to-amber-100/60 rounded-md border border-amber-300/80 p-2.5 space-y-2 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-amber-200/80 pb-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <Calendar className="w-4 h-4 text-amber-800" />
              <span className="font-vedic font-black text-amber-950 text-[13px] uppercase tracking-wide">
                1-Month Focus ({activeMonthData.monthName}): Gochar Pulse &amp; Guidance
              </span>
              {activeMonthData.monthKey === currentActualMonthKey && (
                <span className="px-1.5 py-0.2 rounded bg-amber-700 text-white text-[9px] font-black uppercase tracking-wider">
                  Current Month: {currentMonthYearLabel}
                </span>
              )}
            </div>

            {/* Quick 1-Month Selector Pills */}
            <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-0.5 scrollbar-thin">
              <div className="flex items-center space-x-1 shrink-0 mr-1">
                <span className="text-[10px] font-bold text-stone-500">Timeline:</span>
                <button
                  type="button"
                  onClick={() => setMonthScopeMode(monthScopeMode === 'rolling25' ? 'year' : 'rolling25')}
                  className="text-[9.5px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded border bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100 cursor-pointer"
                >
                  {monthScopeMode === 'rolling25' ? '25-Month Window' : `Year ${currentYearPred.year}`}
                </button>
              </div>
              {yearMonths.map((m) => {
                const isSelected = m.monthKey === activeMonthData.monthKey;
                const isTodayMonth = m.monthKey === currentActualMonthKey;
                const parts = m.monthName.split(' ');
                const label = monthScopeMode === 'rolling25' ? `${parts[0]?.slice(0, 3)} '${parts[1]?.slice(2)}` : parts[0];
                return (
                  <button
                    key={m.monthKey}
                    type="button"
                    onClick={() => handleMonthSelect(m.monthKey)}
                    className={`px-2 py-0.5 rounded text-[10.5px] font-bold transition-all cursor-pointer border shrink-0 ${
                      isSelected
                        ? 'bg-amber-700 text-white border-amber-800 shadow-2xs font-black'
                        : isTodayMonth
                        ? 'bg-amber-100 text-amber-950 border-amber-300 font-black'
                        : 'bg-white text-stone-700 border-stone-200 hover:border-amber-300 hover:bg-[#FAF8F5]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active 1-Month Snapshot Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 text-[11.5px]">
            {/* Month Tagline & Rating */}
            <div className="bg-white/90 rounded p-2 border border-amber-200 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-vedic font-black text-amber-950 text-[12px]">
                  {activeMonthData.monthName}
                </span>
                <span className="text-amber-500 font-bold text-[11px]">
                  {'★'.repeat(activeMonthData.overallRating)}
                </span>
              </div>
              <p className="text-[11px] text-stone-700 font-medium leading-snug">
                {activeMonthData.tagline}
              </p>
              <div className="text-[10px] text-stone-500 pt-0.5 border-t border-stone-100 flex items-center justify-between">
                <span>Auspicious: {activeMonthData.favorableDays}</span>
              </div>
            </div>

            {/* Career & Wealth Pulse */}
            <div className="bg-white/90 rounded p-2 border border-amber-200 space-y-1">
              <span className="text-[10.5px] font-black uppercase text-amber-900 flex items-center space-x-1">
                <Briefcase className="w-3 h-3 text-amber-700" />
                <span>Career &amp; Wealth</span>
              </span>
              <p className="text-[11px] text-stone-800 leading-snug line-clamp-3">
                {activeMonthData.careerWealthForecast}
              </p>
            </div>

            {/* Love & Family Pulse */}
            <div className="bg-white/90 rounded p-2 border border-amber-200 space-y-1">
              <span className="text-[10.5px] font-black uppercase text-rose-900 flex items-center space-x-1">
                <Heart className="w-3 h-3 text-rose-700" />
                <span>Love &amp; Family Harmony</span>
              </span>
              <p className="text-[11px] text-stone-800 leading-snug line-clamp-3">
                {activeMonthData.loveFamilyForecast}
              </p>
            </div>

            {/* Monthly Upay & Action */}
            <div className="bg-amber-100/50 rounded p-2 border border-amber-300 space-y-1 flex flex-col justify-between">
              <div>
                <span className="text-[10.5px] font-black uppercase text-amber-950 flex items-center space-x-1">
                  <Sparkles className="w-3 h-3 text-amber-800" />
                  <span>Monthly Upay &amp; Action</span>
                </span>
                <p className="text-[11px] text-stone-900 font-medium leading-snug line-clamp-2 mt-0.5">
                  {activeMonthData.remedyOfMonth}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSubView('1month')}
                className="w-full text-center text-[10.5px] font-bold text-amber-900 bg-amber-200/80 hover:bg-amber-300/80 py-1 rounded border border-amber-400 transition-all cursor-pointer mt-1"
              >
                Focus View: {activeMonthData.monthName} Analysis →
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Trends Graph (Responds to Selected Month & Year) */}
        <div className="h-72 sm:h-80 mt-3 bg-white rounded-lg border border-amber-200/90 p-2.5 shadow-2xs flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
            {/* Graph View Mode Switcher + Aspect Selection Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Graph View Mode Switcher */}
              <div className="flex flex-wrap items-center gap-0.5 bg-stone-100 p-0.5 rounded border border-stone-200">
                <button
                  type="button"
                  onClick={() => {
                    setGraphViewMode('monthly');
                    setMonthScopeMode('rolling25');
                  }}
                  className={`text-[10.5px] font-bold px-2 py-0.5 rounded cursor-pointer transition-all ${
                    graphViewMode === 'monthly' && monthScopeMode === 'rolling25'
                      ? 'bg-amber-700 text-white font-black shadow-2xs'
                      : 'text-stone-700 hover:text-stone-900'
                  }`}
                >
                  🔄 25-Month Rolling Curve
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGraphViewMode('monthly');
                    setMonthScopeMode('year');
                  }}
                  className={`text-[10.5px] font-bold px-2 py-0.5 rounded cursor-pointer transition-all ${
                    graphViewMode === 'monthly' && monthScopeMode === 'year'
                      ? 'bg-amber-700 text-white font-black shadow-2xs'
                      : 'text-stone-700 hover:text-stone-900'
                  }`}
                >
                  📊 12-Month ({currentYearPred.year})
                </button>
                <button
                  type="button"
                  onClick={() => setGraphViewMode('annual')}
                  className={`text-[10.5px] font-bold px-2 py-0.5 rounded cursor-pointer transition-all ${
                    graphViewMode === 'annual'
                      ? 'bg-amber-700 text-white font-black shadow-2xs'
                      : 'text-stone-700 hover:text-stone-900'
                  }`}
                >
                  📈 Annual Trend (Years)
                </button>
              </div>

              {/* Aspect Selection Buttons */}
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[10.5px] font-bold text-stone-600 ml-1">Aspects:</span>
                {aspectOptions.map((aspect) => {
                  const isSelected = activeAspects.includes(aspect.key);
                  return (
                    <button
                      key={aspect.key}
                      type="button"
                      onClick={() => toggleAspect(aspect.key)}
                      className={`text-[10.5px] font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer border ${
                        isSelected
                          ? 'border-amber-400 text-amber-950 shadow-2xs'
                          : 'border-stone-200 text-stone-500 hover:text-stone-800 bg-white'
                      }`}
                      style={{
                        backgroundColor: isSelected ? `${aspect.color}25` : 'transparent',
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
                    className="text-[10px] font-semibold text-amber-800 hover:text-amber-950 underline px-1 py-0.5 cursor-pointer ml-0.5"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Selected Month Indicator & Interval Control */}
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-1 text-[10.5px] font-bold text-amber-950 bg-amber-100/90 px-2 py-0.5 rounded border border-amber-300">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                <span>Selected Month: <strong>{activeMonthData.monthName}</strong></span>
              </div>

              {graphViewMode === 'annual' && (
                <div className="flex items-center space-x-1">
                  <span className="text-[11px] font-bold text-stone-600">Interval:</span>
                  {[1, 5, 10].map((period) => (
                    <button
                      key={period}
                      type="button"
                      onClick={() => setGraphPeriod(period as 1 | 5 | 10)}
                      className={`text-[10.5px] font-bold px-1.5 py-0.5 rounded transition-all cursor-pointer border ${
                        graphPeriod === period
                          ? 'bg-amber-100 border-amber-400 text-amber-950 font-black shadow-2xs'
                          : 'bg-white border-stone-200 text-stone-600 hover:bg-[#FAF8F5]'
                      }`}
                    >
                      {period}Y
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 w-full min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={graphViewMode === 'monthly' ? monthlyChartData : visibleChartData}
                margin={{ top: 12, right: 10, left: -20, bottom: 0 }}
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
                  tick={{ fontSize: 10, fill: '#57534E', fontWeight: 600 }}
                  interval="preserveStartEnd"
                />
                <YAxis 
                  domain={[1, 5]} 
                  ticks={[1, 2, 3, 4, 5]} 
                  tick={{ fontSize: 10, fill: '#57534E', fontWeight: 600 }}
                  tickFormatter={(v) => `${v}.0`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '2px' }} iconSize={8} />

                {/* VERTICAL REFERENCE LINE AT SELECTED MONTH / YEAR */}
                <ReferenceLine
                  x={graphViewMode === 'monthly' ? activeMonthDataPoint.monthShort : selectedYear}
                  stroke="#D97706"
                  strokeWidth={2.5}
                  strokeDasharray="4 4"
                  label={{
                    value: graphViewMode === 'monthly'
                      ? `SELECTED: ${activeMonthDataPoint.monthShort}`
                      : `SELECTED YEAR: ${selectedYear}`,
                    fill: '#92400E',
                    fontSize: 9.5,
                    fontWeight: 'bold',
                    position: 'top',
                  }}
                />

                {/* HORIZONTAL REFERENCE LINE AT SELECTED MONTH SCORE LEVEL */}
                <ReferenceLine
                  y={selectedMonthScore}
                  stroke="#D97706"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  label={{
                    value: `${activeMonthDataPoint.monthShort} (${selectedMonthScore.toFixed(1)}/5)`,
                    fill: '#92400E',
                    fontSize: 9,
                    fontWeight: 'bold',
                    position: 'right',
                  }}
                />

                {aspectOptions.map((aspect) => (
                  activeAspects.includes(aspect.key) && (
                    <Line 
                      key={aspect.key}
                      type="monotone" 
                      dataKey={aspect.key} 
                      name={aspect.label}
                      stroke={aspect.color} 
                      strokeWidth={aspect.key === 'Overall' ? 3 : 2}
                      dot={{ r: 3.5, fill: aspect.color }}
                      activeDot={{ r: 6 }}
                      connectNulls={true}
                    />
                  )
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* VALIDATED ASTROLOGICAL GOCHAR EFFECTS BREAKDOWN PANEL */}
        {graphViewMode === 'monthly' && (
          <div className="bg-white rounded-lg border border-amber-300/80 p-3 shadow-2xs space-y-2 mt-2">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-amber-200/70 pb-2">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <div>
                  <h4 className="font-vedic font-black text-stone-950 text-[13.5px] uppercase tracking-wider">
                    Validated Transit Effects: {activeMonthData.monthName}
                  </h4>
                  <p className="text-[11px] text-stone-600 font-medium">
                    Brihat Parashara Gochar rules from Janma Moon ({VEDIC_RASIS[natalMoonRasi - 1]?.sanskritName}) &amp; Lagna ({VEDIC_RASIS[natalLagnaRasi - 1]?.sanskritName})
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <span className="text-[11px] font-bold text-amber-950 bg-amber-100/90 border border-amber-300 px-2 py-0.5 rounded flex items-center space-x-1">
                  <span>Overall Gochar Index:</span>
                  <strong className="text-amber-900 font-black">{activeMonthDataPoint.Overall?.toFixed(1)}/5.0</strong>
                </span>
              </div>
            </div>

            {/* Grid of Validated Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1 text-[11px]">
              {[
                {
                  key: 'Job',
                  label: 'Career & Work',
                  score: activeMonthDataPoint.Job,
                  color: '#059669',
                  bg: 'bg-emerald-50/70',
                  border: 'border-emerald-200',
                  driver: (activeMonthDataPoint as any).jobDriver || 'Workplace stability supported by Shani & Surya Gochar.',
                  icon: Briefcase,
                },
                {
                  key: 'Wealth',
                  label: 'Wealth & Finance',
                  score: activeMonthDataPoint.Wealth,
                  color: '#CA8A04',
                  bg: 'bg-yellow-50/70',
                  border: 'border-yellow-200',
                  driver: (activeMonthDataPoint as any).wealthDriver || 'Dhana yoga flow and liquid reserve management.',
                  icon: TrendingUp,
                },
                {
                  key: 'Health',
                  label: 'Health & Vitality',
                  score: activeMonthDataPoint.Health,
                  color: '#0284C7',
                  bg: 'bg-sky-50/70',
                  border: 'border-sky-200',
                  driver: (activeMonthDataPoint as any).healthDriver || 'Solar Prana vitality and seasonal Ayurvedic balance.',
                  icon: Activity,
                },
                {
                  key: 'Relations',
                  label: 'Love & Family',
                  score: activeMonthDataPoint.Relations,
                  color: '#E11D48',
                  bg: 'bg-rose-50/70',
                  border: 'border-rose-200',
                  driver: (activeMonthDataPoint as any).relationsDriver || 'Shukra-Kalatra harmony and mutual domestic respect.',
                  icon: Heart,
                },
                {
                  key: 'Education',
                  label: 'Intellect & Study',
                  score: activeMonthDataPoint.Education,
                  color: '#6366F1',
                  bg: 'bg-indigo-50/70',
                  border: 'border-indigo-200',
                  driver: (activeMonthDataPoint as any).educationDriver || 'Budha-Buddhi acumen, exam retention, and cognitive agility.',
                  icon: GraduationCap,
                },
                {
                  key: 'Mental',
                  label: 'Mental Peace',
                  score: activeMonthDataPoint.Mental,
                  color: '#9333EA',
                  bg: 'bg-purple-50/70',
                  border: 'border-purple-200',
                  driver: (activeMonthDataPoint as any).mentalDriver || 'Composed emotional poise and lunar serenity.',
                  icon: Brain,
                },
                {
                  key: 'NameFame',
                  label: 'Name & Fame',
                  score: activeMonthDataPoint.NameFame,
                  color: '#B45309',
                  bg: 'bg-amber-50/70',
                  border: 'border-amber-200',
                  driver: (activeMonthDataPoint as any).nameFameDriver || 'Public prestige, leadership honor, and Kirti.',
                  icon: Award,
                },
                {
                  key: 'Property',
                  label: 'Property & Assets',
                  score: activeMonthDataPoint.Property,
                  color: '#0D9488',
                  bg: 'bg-teal-50/70',
                  border: 'border-teal-200',
                  driver: (activeMonthDataPoint as any).propertyDriver || 'Bhoomi yoga stability and real estate equity.',
                  icon: Home,
                },
                {
                  key: 'Children',
                  label: 'Children & Progeny',
                  score: activeMonthDataPoint.Children,
                  color: '#EA580C',
                  bg: 'bg-orange-50/70',
                  border: 'border-orange-200',
                  driver: (activeMonthDataPoint as any).childrenDriver || 'Putra-Bhava growth, schooling progress, and harmony.',
                  icon: Baby,
                },
              ].map((item) => {
                const isAspectActive = activeAspects.includes(item.key);
                return (
                  <div
                    key={item.key}
                    onClick={() => toggleAspect(item.key)}
                    className={`rounded-md p-2 border transition-all cursor-pointer ${item.bg} ${item.border} ${
                      isAspectActive ? 'ring-2 ring-amber-400 shadow-2xs' : 'hover:border-amber-400 opacity-90'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold flex items-center space-x-1" style={{ color: item.color }}>
                        <item.icon className="w-3.5 h-3.5" />
                        <span>{item.label}</span>
                      </span>
                      <span
                        className="px-1.5 py-0.2 rounded font-black text-[10px] text-white"
                        style={{ backgroundColor: item.color }}
                      >
                        {item.score?.toFixed(1)}/5
                      </span>
                    </div>
                    <p className="text-[10px] text-stone-700 leading-snug line-clamp-3">
                      {item.driver}
                    </p>
                    <div className="mt-1 pt-1 border-t border-stone-200/50 flex items-center justify-between text-[9px] text-stone-500">
                      <span>Click to toggle graph line</span>
                      <span className="font-bold">{isAspectActive ? '● ON' : '○ OFF'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =====================================================================
            YEARLY MONTH-BY-MONTH GOCHAR & TRANSIT PREDICTIONS (CURRENT MONTH DEFAULT)
            ===================================================================== */}
        {(activeSubView === 'all' || activeSubView === 'monthly' || activeSubView === '1month') && (
          <div className="bg-gradient-to-br from-[#FAF8F5] via-white to-amber-50/40 rounded-lg border border-amber-300/90 p-2.5 space-y-2.5 shadow-3xs">
            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200/80 pb-2">
              <div className="space-y-0.5">
                <div className="flex items-center space-x-1.5">
                  <Calendar className="w-4 h-4 text-amber-800" />
                  <h4 className="font-vedic font-black text-stone-950 text-[14px] uppercase tracking-wider">
                    {monthScopeMode === 'rolling25' ? '25-Month Rolling Transit Stream' : `${currentYearPred.year} Month-by-Month Gochar & Transit Predictions`}
                  </h4>
                </div>
                <p className="text-[12px] text-stone-600 font-medium">
                  {monthScopeMode === 'rolling25'
                    ? `Showing 12 Months Back ◀ Selected Focus (${activeMonthData.monthName}) ▶ 12 Months Forward`
                    : `Comprehensive 12-month Gochar stream for ${currentYearPred.year} • Planetary ingresses and Vedic remedies`}
                </p>
              </div>

              {/* Controls & Active Month Indicator */}
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setMonthScopeMode(monthScopeMode === 'rolling25' ? 'year' : 'rolling25')}
                  className="text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded border bg-amber-50 text-amber-950 border-amber-300 hover:bg-amber-100 cursor-pointer shadow-3xs"
                >
                  {monthScopeMode === 'rolling25' ? '🔄 25-Month Window' : `📅 Year ${currentYearPred.year}`}
                </button>

                <span className="px-2.5 py-1 rounded-md bg-amber-100/90 text-amber-950 border border-amber-300 text-[11px] font-bold flex items-center space-x-1.5 shadow-3xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                  <span>Selected: <strong>{activeMonthData.monthName}</strong></span>
                  {activeMonthData.monthKey === currentActualMonthKey && (
                    <span className="ml-1 px-1.5 py-0.2 rounded bg-amber-700 text-white text-[9px] font-black uppercase tracking-wider">
                      Current Month
                    </span>
                  )}
                </span>
              </div>
            </div>

            {/* Horizontal Month Jump Navigator Strip */}
            <div className="overflow-x-auto pb-1 scrollbar-thin">
              <div className="flex items-center gap-1 min-w-max">
                {yearMonths.map((m) => {
                  const isSelected = m.monthKey === activeMonthData.monthKey;
                  const isTodayMonth = m.monthKey === currentActualMonthKey;
                  const parts = m.monthName.split(' ');
                  const monthDisplay = monthScopeMode === 'rolling25' ? `${parts[0]} '${parts[1]?.slice(2)}` : parts[0];
                  return (
                    <button
                      key={m.monthKey}
                      type="button"
                      onClick={() => handleMonthSelect(m.monthKey)}
                      className={`px-2.5 py-1 rounded text-center transition-all cursor-pointer border text-[11px] font-bold ${
                        isSelected
                          ? 'bg-amber-100/95 border-amber-500 ring-1 ring-amber-300 text-amber-950 shadow-2xs font-black'
                          : isTodayMonth
                          ? 'bg-amber-50/70 border-amber-300 text-amber-900 hover:bg-amber-100/60'
                          : 'bg-white border-stone-200 text-stone-700 hover:border-amber-300 hover:bg-[#FAF8F5]'
                      }`}
                    >
                      <div className="flex items-center space-x-1 justify-center">
                        <span>{monthDisplay}</span>
                        {isTodayMonth && (
                          <span className="px-1 py-0.2 rounded bg-amber-600 text-white text-[8px] font-black tracking-tight">
                            NOW
                          </span>
                        )}
                      </div>
                      <div className="text-[9.5px] font-normal text-amber-700">
                        {'★'.repeat(m.overallRating)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Month Detailed Dossier Card */}
            <div className="bg-white rounded-md border border-amber-200/90 p-2.5 space-y-2.5 shadow-2xs">
              {/* Month Header Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-stone-100 pb-2">
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-vedic font-black text-stone-950 text-[15px] tracking-tight">
                      {activeMonthData.monthName} — {activeMonthData.tagline}
                    </span>
                    <span className="text-amber-500 text-[13px] font-bold">
                      {'★'.repeat(activeMonthData.overallRating)}
                    </span>
                    {activeMonthData.monthKey === currentActualMonthKey && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-950 border border-amber-300 text-[10px] font-black uppercase tracking-wider">
                        Active Current Month
                      </span>
                    )}
                  </div>
                  <p className="text-[12px] text-stone-600">
                    Gochar configuration aligned with Varsheshwara {currentYearPred.varsheshwara} and Muntha in House {currentYearPred.munthaHouse}
                  </p>
                </div>

                {/* Favorable vs Caution Days Badges */}
                <div className="flex flex-wrap items-center gap-1.5 shrink-0 text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-950 border border-emerald-200 font-bold">
                    Auspicious: {activeMonthData.favorableDays}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-950 border border-rose-200 font-bold">
                    Caution: {activeMonthData.cautionDays}
                  </span>
                </div>
              </div>

              {/* Planetary Movements & Ingresses during this month */}
              {activeMonthData.planetaryMovements && activeMonthData.planetaryMovements.length > 0 && (
                <div className="space-y-1">
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 flex items-center space-x-1.5">
                    <Sun className="w-3.5 h-3.5 text-amber-700" />
                    <span>Key Planetary Movements &amp; Celestial Ingresses ({activeMonthData.monthName})</span>
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-1.5">
                    {activeMonthData.planetaryMovements.map((pm, pidx) => (
                      <div
                        key={pidx}
                        className="bg-[#FAF8F5] rounded p-2 border border-stone-200/80 space-y-0.5 text-[11px]"
                      >
                        <div className="flex items-center justify-between text-stone-900 font-bold">
                          <span className="text-amber-950 font-black">{pm.planet}</span>
                          <span className="text-[10px] text-stone-500 font-semibold">{pm.date}</span>
                        </div>
                        <div className="font-bold text-stone-800 text-[11.5px] leading-tight">
                          {pm.event}
                        </div>
                        <p className="text-[11px] text-stone-600 leading-snug">
                          {pm.impactSummary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 4 Life Domain Pulses for the Month */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                <div className="bg-[#FAF8F5] rounded p-2 border border-stone-200/80 space-y-0.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 flex items-center space-x-1">
                    <Briefcase className="w-3 h-3 text-amber-700" />
                    <span>Career &amp; Wealth Pulse</span>
                  </span>
                  <p className="text-[12px] text-stone-800 leading-snug">
                    {activeMonthData.careerWealthForecast}
                  </p>
                </div>

                <div className="bg-[#FAF8F5] rounded p-2 border border-stone-200/80 space-y-0.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-rose-900 flex items-center space-x-1">
                    <Heart className="w-3 h-3 text-rose-700" />
                    <span>Love &amp; Family Harmony</span>
                  </span>
                  <p className="text-[12px] text-stone-800 leading-snug">
                    {activeMonthData.loveFamilyForecast}
                  </p>
                </div>

                <div className="bg-[#FAF8F5] rounded p-2 border border-stone-200/80 space-y-0.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-sky-900 flex items-center space-x-1">
                    <Activity className="w-3 h-3 text-sky-700" />
                    <span>Health &amp; Vitality</span>
                  </span>
                  <p className="text-[12px] text-stone-800 leading-snug">
                    {activeMonthData.healthVitalityForecast}
                  </p>
                </div>

                <div className="bg-[#FAF8F5] rounded p-2 border border-stone-200/80 space-y-0.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-purple-900 flex items-center space-x-1">
                    <Brain className="w-3 h-3 text-purple-700" />
                    <span>Spiritual &amp; Festivals</span>
                  </span>
                  <p className="text-[12px] text-stone-800 leading-snug">
                    {activeMonthData.spiritualForecast}
                  </p>
                </div>
              </div>

              {/* Do's, Don'ts and Monthly Vedic Remedy */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1 border-t border-stone-100 text-[11.5px]">
                {/* Do's */}
                <div className="bg-emerald-50/40 rounded p-2 border border-emerald-200/70 space-y-1">
                  <span className="text-[11px] font-black uppercase tracking-wider text-emerald-950 flex items-center space-x-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Monthly Do&apos;s (Karya Siddhi)</span>
                  </span>
                  <ul className="space-y-0.5 text-stone-800">
                    {activeMonthData.dos.map((d, didx) => (
                      <li key={didx} className="flex items-start space-x-1 leading-snug">
                        <span className="text-emerald-700 font-bold">•</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Don'ts */}
                <div className="bg-rose-50/40 rounded p-2 border border-rose-200/70 space-y-1">
                  <span className="text-[11px] font-black uppercase tracking-wider text-rose-950 flex items-center space-x-1">
                    <XCircle className="w-3.5 h-3.5 text-rose-700" />
                    <span>Monthly Don&apos;ts (Varjya)</span>
                  </span>
                  <ul className="space-y-0.5 text-stone-800">
                    {activeMonthData.donts.map((d, didx) => (
                      <li key={didx} className="flex items-start space-x-1 leading-snug">
                        <span className="text-rose-700 font-bold">•</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Monthly Vedic Remedy */}
                <div className="bg-amber-50/60 rounded p-2 border border-amber-300/80 space-y-1">
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-950 flex items-center space-x-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                    <span>Sacred Monthly Upay ({activeMonthData.monthName})</span>
                  </span>
                  <p className="text-[12px] text-stone-900 leading-snug font-medium">
                    {activeMonthData.remedyOfMonth}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            NEW YEARLY LIFE-PATH FORECAST MODULE (TRANSITS × BIRTH CHART DATA)
            ===================================================================== */}
        {(activeSubView === 'all' || activeSubView === 'lifepath') && (
          <div className="bg-gradient-to-br from-[#FAF8F5] via-white to-amber-50/30 rounded-lg border border-amber-200/90 p-2.5 space-y-2.5 shadow-3xs">
            {/* Module Header + AI Synthesis Trigger */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200/60 pb-2">
              <div className="space-y-0.5">
                <div className="flex items-center space-x-1.5">
                  <Compass className="w-4 h-4 text-amber-700" />
                  <h4 className="font-vedic font-black text-stone-950 text-[14px] uppercase tracking-wider">
                    {currentYearPred.year} Comprehensive Life-Path Forecast (Birth Chart × Transits)
                  </h4>
                </div>
                <p className="text-[12px] text-stone-600 font-medium">
                  Synthesizes Natal Lagna ({lagnaName}), Janma Rashi ({moonName}), Bhrigu Age {currentYearPred.ageInYear} Progression, and Guru–Shani Double-Transit
                </p>
              </div>

              <button
                type="button"
                onClick={handleGenerateAiLifePath}
                disabled={isLoadingAiLifePath}
                className="inline-flex items-center space-x-1.5 bg-stone-900 hover:bg-stone-800 text-white text-[12px] font-bold py-1.5 px-3 rounded transition-colors cursor-pointer disabled:opacity-50 shrink-0 self-start sm:self-auto"
              >
                {isLoadingAiLifePath ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                    <span>Synthesizing {currentYearPred.year} Life-Path...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>AI Life-Path Synthesis ({currentYearPred.year})</span>
                  </>
                )}
              </button>
            </div>

            {aiLifePathError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-800 text-[12px] px-2.5 py-1.5 rounded">
                {aiLifePathError}
              </div>
            )}

            {/* AI-Generated Life-Path Dossier (When Triggered) */}
            {aiLifePath && (
              <div className="bg-amber-50/70 border border-amber-300 rounded-md p-2.5 space-y-2">
                <div className="flex items-center justify-between border-b border-amber-200/80 pb-1">
                  <div className="flex items-center space-x-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                    <span className="font-vedic font-black text-amber-950 text-[14px]">
                      {aiLifePath.destinyHeadline}
                    </span>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-200/70 text-amber-950">
                    AI Natal-Transit Context
                  </span>
                </div>

                <p className="text-[13px] text-stone-900 leading-snug">
                  {aiLifePath.lifePathOverview}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <div className="bg-white/90 rounded p-2 border border-amber-200/80 space-y-0.5">
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 block flex items-center space-x-1">
                      <Briefcase className="w-3 h-3 text-amber-700" />
                      <span>Career &amp; Wealth Trajectory</span>
                    </span>
                    <p className="text-[12px] text-stone-800 leading-snug">
                      {aiLifePath.careerWealthTrajectory}
                    </p>
                  </div>
                  <div className="bg-white/90 rounded p-2 border border-amber-200/80 space-y-0.5">
                    <span className="text-[11px] font-black uppercase tracking-wider text-rose-900 block flex items-center space-x-1">
                      <Heart className="w-3 h-3 text-rose-700" />
                      <span>Relationships &amp; Family Path</span>
                    </span>
                    <p className="text-[12px] text-stone-800 leading-snug">
                      {aiLifePath.relationshipsFamilyPath}
                    </p>
                  </div>
                  <div className="bg-white/90 rounded p-2 border border-amber-200/80 space-y-0.5">
                    <span className="text-[11px] font-black uppercase tracking-wider text-purple-900 block flex items-center space-x-1">
                      <Brain className="w-3 h-3 text-purple-700" />
                      <span>Spiritual &amp; Karmic Lesson</span>
                    </span>
                    <p className="text-[12px] text-stone-800 leading-snug">
                      {aiLifePath.spiritualKarmicLesson}
                    </p>
                  </div>

                  {/* Specific AI Trajectories for Name & Fame, Property, Children */}
                  <div className="bg-amber-100/50 rounded p-2 border border-amber-300/80 space-y-0.5">
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-950 block flex items-center space-x-1">
                      <Award className="w-3 h-3 text-amber-800" />
                      <span>Name &amp; Fame Trajectory</span>
                    </span>
                    <p className="text-[12px] text-stone-800 leading-snug">
                      {aiLifePath.nameAndFameTrajectory || currentYearPred.pillars.nameAndFame}
                    </p>
                  </div>
                  <div className="bg-teal-50/60 rounded p-2 border border-teal-300/80 space-y-0.5">
                    <span className="text-[11px] font-black uppercase tracking-wider text-teal-950 block flex items-center space-x-1">
                      <Home className="w-3 h-3 text-teal-800" />
                      <span>Property &amp; Real Estate</span>
                    </span>
                    <p className="text-[12px] text-stone-800 leading-snug">
                      {aiLifePath.propertyAssetsTrajectory || currentYearPred.pillars.propertyAndAssets}
                    </p>
                  </div>
                  <div className="bg-orange-50/60 rounded p-2 border border-orange-300/80 space-y-0.5">
                    <span className="text-[11px] font-black uppercase tracking-wider text-orange-950 block flex items-center space-x-1">
                      <Baby className="w-3 h-3 text-orange-800" />
                      <span>Children &amp; Progeny Path</span>
                    </span>
                    <p className="text-[12px] text-stone-800 leading-snug">
                      {aiLifePath.childrenProgenyTrajectory || currentYearPred.pillars.childrenAndProgeny}
                    </p>
                  </div>
                </div>

                {aiLifePath.keyMilestones && aiLifePath.keyMilestones.length > 0 && (
                  <div className="bg-white/90 rounded p-2 border border-amber-200/80 space-y-1">
                    <span className="text-[11px] font-black uppercase tracking-wider text-stone-800 block">
                      Key {currentYearPred.year} Life-Path Milestones &amp; Directives
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-1.5">
                      {aiLifePath.keyMilestones.map((ms, i) => (
                        <div key={i} className="flex items-start space-x-1.5 text-[12px] text-stone-800">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                          <span className="leading-snug">{ms}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Core Life-Path Narrative & Double-Transit Box */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
              <div className="lg:col-span-2 bg-white rounded-md p-2.5 border border-stone-200/90 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-[11px] font-black uppercase tracking-wider text-amber-800">
                    Bhrigu / Sudarshana Progression &amp; Natal Activation
                  </span>
                  <span className="text-[11px] font-bold text-stone-600">
                    Progressed Lord: <strong className="text-stone-900">{lifePath.progressedLord}</strong>
                  </span>
                </div>
                <div className="font-vedic font-bold text-stone-950 text-[14px]">
                  {lifePath.lifePathHeadline}
                </div>
                <p className="text-[13px] text-stone-800 leading-snug">
                  {lifePath.lifePathNarrative}
                </p>
              </div>

              {/* Expanded 7-Dimension Purushartha & Life-Path Alignment Scorecard */}
              <div className="bg-white rounded-md p-2.5 border border-stone-200/90 space-y-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-stone-800 block">
                  {currentYearPred.year} Life-Path Alignment Index
                </span>
                {[
                  {
                    label: 'Dharma (Purpose & Luck)',
                    score: lifePath.lifePathScorecard?.dharmaAlignment ?? 88,
                    barColor: 'bg-amber-600',
                  },
                  {
                    label: 'Artha (Career & Wealth)',
                    score: lifePath.lifePathScorecard?.arthaMomentum ?? 85,
                    barColor: 'bg-emerald-600',
                  },
                  {
                    label: 'Kama (Relationships & Goals)',
                    score: lifePath.lifePathScorecard?.kamaHarmony ?? 82,
                    barColor: 'bg-rose-600',
                  },
                  {
                    label: 'Moksha (Inner Mastery)',
                    score: lifePath.lifePathScorecard?.mokshaClarity ?? 86,
                    barColor: 'bg-purple-600',
                  },
                  {
                    label: 'Name & Fame (Kirti / Honor)',
                    score: lifePath.lifePathScorecard?.nameAndFameScore ?? 92,
                    barColor: 'bg-amber-700',
                  },
                  {
                    label: 'Property & Real Estate (Bhumi)',
                    score: lifePath.lifePathScorecard?.propertyScore ?? 89,
                    barColor: 'bg-teal-600',
                  },
                  {
                    label: 'Children & Progeny (Santan Sukh)',
                    score: lifePath.lifePathScorecard?.childrenScore ?? 90,
                    barColor: 'bg-orange-600',
                  },
                ].map((item) => (
                  <div key={item.label} className="space-y-0.5">
                    <div className="flex items-center justify-between text-[10.5px] font-bold text-stone-800">
                      <span>{item.label}</span>
                      <span className="font-black text-stone-950">{item.score}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${item.barColor} rounded-full`}
                        style={{ width: `${item.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chatur-Purushartha Matrix (Dharma, Artha, Kama, Moksha) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {[
                {
                  title: 'Dharma (H1 • H5 • H9)',
                  subtitle: 'Life Purpose & Fortune',
                  text: lifePath.purusharthaMatrix.dharma,
                  badgeBg: 'bg-amber-50 border-amber-200 text-amber-900',
                },
                {
                  title: 'Artha (H2 • H6 • H10)',
                  subtitle: 'Material Rise & Vocation',
                  text: lifePath.purusharthaMatrix.artha,
                  badgeBg: 'bg-emerald-50 border-emerald-200 text-emerald-900',
                },
                {
                  title: 'Kama (H3 • H7 • H11)',
                  subtitle: 'Alliances & Desires',
                  text: lifePath.purusharthaMatrix.kama,
                  badgeBg: 'bg-rose-50 border-rose-200 text-rose-900',
                },
                {
                  title: 'Moksha (H4 • H8 • H12)',
                  subtitle: 'Peace & Inner Awakening',
                  text: lifePath.purusharthaMatrix.moksha,
                  badgeBg: 'bg-purple-50 border-purple-200 text-purple-900',
                },
              ].map((p) => (
                <div
                  key={p.title}
                  className="bg-white rounded-md p-2 border border-stone-200/90 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[11px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded border ${p.badgeBg}`}>
                      {p.title}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-stone-500">{p.subtitle}</div>
                  <p className="text-[12px] text-stone-800 leading-snug">{p.text}</p>
                </div>
              ))}
            </div>

            {/* Natal Birth Chart Planets Triggered by Annual Transits */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-black uppercase tracking-wider text-stone-800 flex items-center space-x-1.5">
                  <Star className="w-3.5 h-3.5 text-amber-600" />
                  <span>Birth Chart Grahas Activated by {currentYearPred.year} Transits</span>
                </span>
                {lifePath.doubleTransitHouses.length > 0 && (
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                    Double-Transit Houses: {lifePath.doubleTransitHouses.map((h) => `H${h}`).join(', ')}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {lifePath.triggeredNatalPlanets.map((tp, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-md p-2 border border-stone-200/90 space-y-1 shadow-3xs"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-vedic font-bold text-stone-950 text-[13px]">
                        {tp.planet}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-stone-100 text-stone-800 border border-stone-200">
                        {tp.natalPlacement}
                      </span>
                    </div>
                    <div className="text-[11px] font-bold text-amber-800">
                      {tp.transitTrigger}
                    </div>
                    <p className="text-[12px] text-stone-700 leading-snug">
                      {tp.lifePathImpact}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 3 Annual Karmic Turning Points & Life-Path Windows */}
            {lifePath.karmicTurningPoints && lifePath.karmicTurningPoints.length > 0 && (
              <div className="space-y-1.5 pt-1 border-t border-amber-200/60">
                <span className="text-[12px] font-black uppercase tracking-wider text-stone-800 flex items-center space-x-1.5">
                  <Flame className="w-3.5 h-3.5 text-amber-700" />
                  <span>{currentYearPred.year} Key Life-Path Turning Points &amp; Timing Windows</span>
                </span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {lifePath.karmicTurningPoints.map((ktp, idx) => (
                    <div
                      key={idx}
                      className="bg-white rounded-md p-2 border border-amber-200/80 space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-black uppercase tracking-wider text-amber-900">
                          {ktp.window}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">
                          {ktp.activatedHouse}
                        </span>
                      </div>
                      <div className="font-vedic font-bold text-stone-950 text-[13px]">
                        {ktp.title}
                      </div>
                      <p className="text-[12px] text-stone-700 leading-snug">
                        {ktp.guidance}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Specific Life-Path Forecasts: Name & Fame, Property & Real Estate, Children & Progeny */}
            <div className="space-y-1.5 pt-1.5 border-t border-amber-200/70">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-black uppercase tracking-wider text-stone-900 flex items-center space-x-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Key Life-Path Trajectories: Name &amp; Fame • Property &amp; Real Estate • Children &amp; Progeny</span>
                </span>
                <span className="text-[10.5px] font-bold text-amber-900 bg-amber-100/80 border border-amber-300 px-2 py-0.5 rounded">
                  Natal × Gochar Analysis
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {/* 1. Name & Fame */}
                <div className="bg-white rounded-md p-2.5 border border-amber-300/80 space-y-1.5 shadow-3xs hover:border-amber-400 transition-all">
                  <div className="flex items-center justify-between gap-1 border-b border-amber-100 pb-1">
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-950 flex items-center space-x-1.5">
                      <div className="w-5 h-5 rounded bg-amber-100 text-amber-800 flex items-center justify-center">
                        <Award className="w-3.5 h-3.5" />
                      </div>
                      <span>Name &amp; Fame (Kirti &amp; Yash)</span>
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-950 border border-amber-200">
                      {lifePath.domainForecasts?.nameAndFame?.score ?? lifePath.lifePathScorecard?.nameAndFameScore ?? 92}% Index
                    </span>
                  </div>

                  <div className="inline-block text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-50/80 px-1.5 py-0.2 rounded border border-amber-200/60">
                    {lifePath.domainForecasts?.nameAndFame?.status ?? 'High Prominence & Authority'}
                  </div>

                  <p className="text-[12.5px] text-stone-800 leading-snug">
                    {lifePath.domainForecasts?.nameAndFame?.analysis ?? currentYearPred.pillars.nameAndFame}
                  </p>

                  <div className="bg-[#FAF8F5] rounded p-1.5 border border-stone-200/70 space-y-1 text-[11px]">
                    <div>
                      <strong className="text-amber-950 font-bold">Auspicious Window:</strong>{' '}
                      <span className="text-stone-700">
                        {lifePath.domainForecasts?.nameAndFame?.auspiciousWindows ?? `April – June ${currentYearPred.year} (Solar Exaltation) & Navratri`}
                      </span>
                    </div>
                    <div>
                      <strong className="text-amber-950 font-bold">Vedic Remedy:</strong>{' '}
                      <span className="text-stone-700">
                        {lifePath.domainForecasts?.nameAndFame?.remedy ?? 'Offer Arghya (water) to Lord Surya at sunrise in a copper vessel; chant Aditya Hridaya Stotram on Sundays.'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 2. Property & Real Estate */}
                <div className="bg-white rounded-md p-2.5 border border-teal-300/80 space-y-1.5 shadow-3xs hover:border-teal-400 transition-all">
                  <div className="flex items-center justify-between gap-1 border-b border-teal-100 pb-1">
                    <span className="text-[11px] font-black uppercase tracking-wider text-teal-950 flex items-center space-x-1.5">
                      <div className="w-5 h-5 rounded bg-teal-100 text-teal-800 flex items-center justify-center">
                        <Home className="w-3.5 h-3.5" />
                      </div>
                      <span>Property &amp; Real Estate (Bhumi)</span>
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-50 text-teal-950 border border-teal-200">
                      {lifePath.domainForecasts?.property?.score ?? lifePath.lifePathScorecard?.propertyScore ?? 89}% Index
                    </span>
                  </div>

                  <div className="inline-block text-[10px] font-black uppercase tracking-wider text-teal-800 bg-teal-50/80 px-1.5 py-0.2 rounded border border-teal-200/60">
                    {lifePath.domainForecasts?.property?.status ?? 'Prime Acquisition & Asset Growth'}
                  </div>

                  <p className="text-[12.5px] text-stone-800 leading-snug">
                    {lifePath.domainForecasts?.property?.analysis ?? currentYearPred.pillars.propertyAndAssets}
                  </p>

                  <div className="bg-[#FAF8F5] rounded p-1.5 border border-stone-200/70 space-y-1 text-[11px]">
                    <div>
                      <strong className="text-teal-950 font-bold">Auspicious Window:</strong>{' '}
                      <span className="text-stone-700">
                        {lifePath.domainForecasts?.property?.auspiciousWindows ?? `May – July ${currentYearPred.year} & Festive Property Muhurtas`}
                      </span>
                    </div>
                    <div>
                      <strong className="text-teal-950 font-bold">Vedic Remedy:</strong>{' '}
                      <span className="text-stone-700">
                        {lifePath.domainForecasts?.property?.remedy ?? 'Recite Hanuman Chalisa on Tuesdays and offer jaggery/gram; pay respect to Mother Earth (Bhoomi Vandana).'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3. Children & Progeny */}
                <div className="bg-white rounded-md p-2.5 border border-orange-300/80 space-y-1.5 shadow-3xs hover:border-orange-400 transition-all">
                  <div className="flex items-center justify-between gap-1 border-b border-orange-100 pb-1">
                    <span className="text-[11px] font-black uppercase tracking-wider text-orange-950 flex items-center space-x-1.5">
                      <div className="w-5 h-5 rounded bg-orange-100 text-orange-800 flex items-center justify-center">
                        <Baby className="w-3.5 h-3.5" />
                      </div>
                      <span>Children &amp; Progeny (Santan Sukh)</span>
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-orange-50 text-orange-950 border border-orange-200">
                      {lifePath.domainForecasts?.children?.score ?? lifePath.lifePathScorecard?.childrenScore ?? 90}% Index
                    </span>
                  </div>

                  <div className="inline-block text-[10px] font-black uppercase tracking-wider text-orange-800 bg-orange-50/80 px-1.5 py-0.2 rounded border border-orange-200/60">
                    {lifePath.domainForecasts?.children?.status ?? 'Joyous Milestones & Family Harmony'}
                  </div>

                  <p className="text-[12.5px] text-stone-800 leading-snug">
                    {lifePath.domainForecasts?.children?.analysis ?? currentYearPred.pillars.childrenAndProgeny}
                  </p>

                  <div className="bg-[#FAF8F5] rounded p-1.5 border border-stone-200/70 space-y-1 text-[11px]">
                    <div>
                      <strong className="text-orange-950 font-bold">Auspicious Window:</strong>{' '}
                      <span className="text-stone-700">
                        {lifePath.domainForecasts?.children?.auspiciousWindows ?? `February – April ${currentYearPred.year} & September – November ${currentYearPred.year}`}
                      </span>
                    </div>
                    <div>
                      <strong className="text-orange-950 font-bold">Vedic Remedy:</strong>{' '}
                      <span className="text-stone-700">
                        {lifePath.domainForecasts?.children?.remedy ?? 'Recite Santana Gopala Mantra or Brihaspati Kavacham on Thursdays; donate educational items to needy students.'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* =====================================================================
                  MONTHLY LIFE-PATH MILESTONES & TRANSIT TIMING (CURRENT MONTH DEFAULT)
                  ===================================================================== */}
              <div className="bg-white rounded-md p-2.5 border border-amber-300/80 space-y-2 shadow-2xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-amber-200/70 pb-1.5">
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-1.5">
                      <Compass className="w-4 h-4 text-amber-800" />
                      <span className="font-vedic font-black text-stone-950 text-[13.5px] uppercase tracking-wider">
                        {currentYearPred.year} Monthly Life-Path Trajectory &amp; Milestone Timing
                      </span>
                    </div>
                    <p className="text-[11.5px] text-stone-600 font-medium">
                      How monthly transits activate your Age {currentYearPred.ageInYear} Sudarshana House {lifePath.progressedHouse} ({lifePath.progressedRasi}) • Showing current month by default
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 border border-amber-300 text-[10.5px] font-bold flex items-center space-x-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse" />
                      <span>Selected: <strong>{activeMonthData.monthName}</strong></span>
                      {activeMonthData.monthKey === currentActualMonthKey && (
                        <span className="ml-1 px-1 py-0.2 rounded bg-amber-700 text-white text-[8.5px] font-black uppercase">
                          Current Month
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                {/* Month Selector Pills inside Life-Path */}
                <div className="overflow-x-auto pb-1 scrollbar-thin">
                  <div className="flex items-center gap-1 min-w-max">
                    {yearMonths.map((m) => {
                      const isSelected = m.monthKey === activeMonthData.monthKey;
                      const isCurrent = m.monthKey === currentActualMonthKey;
                      const parts = m.monthName.split(' ');
                      const mLabel = monthScopeMode === 'rolling25' ? `${parts[0]} '${parts[1]?.slice(2)}` : parts[0];
                      return (
                        <button
                          key={m.monthKey}
                          type="button"
                          onClick={() => handleMonthSelect(m.monthKey)}
                          className={`px-2 py-0.5 rounded text-center transition-all cursor-pointer border text-[10.5px] font-bold ${
                            isSelected
                              ? 'bg-amber-100/90 border-amber-500 ring-1 ring-amber-300 text-amber-950 font-black shadow-2xs'
                              : isCurrent
                              ? 'bg-amber-50/70 border-amber-300 text-amber-900'
                              : 'bg-white border-stone-200 text-stone-600 hover:bg-[#FAF8F5]'
                          }`}
                        >
                          <span>{mLabel}</span>
                          {isCurrent && <span className="ml-0.5 text-[8.5px] text-amber-700 font-black">•NOW</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Monthly Life-Path Card */}
                <div className="bg-[#FAF8F5] rounded p-2 border border-amber-200/80 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <div className="flex items-center space-x-1.5">
                      <Flame className="w-3.5 h-3.5 text-amber-700" />
                      <span className="font-vedic font-bold text-stone-950 text-[13px]">
                        {activeMonthData.monthName} Life-Path Pulse: {activeMonthData.tagline}
                      </span>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded bg-amber-200 text-amber-950">
                      Rating: {activeMonthData.overallRating}/5
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[12px]">
                    <div className="bg-white rounded p-2 border border-stone-200/80 space-y-0.5">
                      <span className="text-[10.5px] font-black uppercase tracking-wider text-amber-900 block flex items-center space-x-1">
                        <Briefcase className="w-3 h-3 text-amber-700" />
                        <span>Career &amp; Vocation Milestone</span>
                      </span>
                      <p className="text-stone-800 leading-snug">
                        {activeMonthData.careerWealthForecast}
                      </p>
                    </div>

                    <div className="bg-white rounded p-2 border border-stone-200/80 space-y-0.5">
                      <span className="text-[10.5px] font-black uppercase tracking-wider text-rose-900 block flex items-center space-x-1">
                        <Heart className="w-3 h-3 text-rose-700" />
                        <span>Relationships &amp; Karma</span>
                      </span>
                      <p className="text-stone-800 leading-snug">
                        {activeMonthData.loveFamilyForecast}
                      </p>
                    </div>

                    <div className="bg-white rounded p-2 border border-stone-200/80 space-y-0.5">
                      <span className="text-[10.5px] font-black uppercase tracking-wider text-purple-900 block flex items-center space-x-1">
                        <Brain className="w-3 h-3 text-purple-700" />
                        <span>Inner Clarity &amp; Spirit</span>
                      </span>
                      <p className="text-stone-800 leading-snug">
                        {activeMonthData.spiritualForecast}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pt-1 border-t border-amber-200/60 text-[11px]">
                    <div>
                      <strong className="text-amber-950 font-bold">Favorable Alignment Days in {activeMonthData.monthName.split(' ')[0]}:</strong>{' '}
                      <span className="text-stone-700">{activeMonthData.favorableDays}</span>
                    </div>
                    <div>
                      <strong className="text-amber-950 font-bold">Monthly Life-Path Upay:</strong>{' '}
                      <span className="text-stone-800 font-medium">{activeMonthData.remedyOfMonth}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Major Annual Transits (Guru, Shani, Rahu-Ketu) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <div className="bg-amber-50/40 rounded-md p-2 border border-amber-200/70 space-y-0.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-900 block">
              Guru (Jupiter) Annual Transit
            </span>
            <p className="text-[12px] text-stone-800 leading-snug">
              {currentYearPred.majorTransitsSummary.guruTransit}
            </p>
          </div>

          <div className="bg-stone-50/90 rounded-md p-2 border border-stone-200/80 space-y-0.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-stone-800 block">
              Shani (Saturn) Annual Transit
            </span>
            <p className="text-[12px] text-stone-800 leading-snug">
              {currentYearPred.majorTransitsSummary.shaniTransit}
            </p>
          </div>

          <div className="bg-purple-50/40 rounded-md p-2 border border-purple-200/70 space-y-0.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-purple-900 block">
              Rahu–Ketu Nodal Axis
            </span>
            <p className="text-[12px] text-stone-800 leading-snug">
              {currentYearPred.majorTransitsSummary.rahuKetuTransit}
            </p>
          </div>
        </div>

        {/* 9 Core Life Pillars & Quarterly Roadmap */}
        {(activeSubView === 'all' || activeSubView === 'pillars') && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {[
                {
                  label: 'Career & Job',
                  text: currentYearPred.pillars.careerAndJob,
                  icon: Briefcase,
                  textColor: 'text-amber-800',
                },
                {
                  label: 'Wealth & Business',
                  text: currentYearPred.pillars.wealthAndBusiness,
                  icon: TrendingUp,
                  textColor: 'text-emerald-800',
                },
                {
                  label: 'Name & Fame',
                  text: currentYearPred.pillars.nameAndFame,
                  icon: Award,
                  textColor: 'text-amber-900',
                },
                {
                  label: 'Property & Assets',
                  text: currentYearPred.pillars.propertyAndAssets,
                  icon: Home,
                  textColor: 'text-teal-800',
                },
                {
                  label: 'Children & Progeny',
                  text: currentYearPred.pillars.childrenAndProgeny,
                  icon: Baby,
                  textColor: 'text-orange-800',
                },
                {
                  label: 'Marriage & Family',
                  text: currentYearPred.pillars.marriageAndFamily,
                  icon: Heart,
                  textColor: 'text-rose-800',
                },
                {
                  label: 'Health & Vitality',
                  text: currentYearPred.pillars.healthAndVitality,
                  icon: Activity,
                  textColor: 'text-sky-800',
                },
                {
                  label: 'Education & Intellect',
                  text: currentYearPred.pillars.educationAndIntellect,
                  icon: GraduationCap,
                  textColor: 'text-indigo-800',
                },
                {
                  label: 'Mental State & Spirit',
                  text: currentYearPred.pillars.mentalStateAndSpirit,
                  icon: Brain,
                  textColor: 'text-purple-800',
                },
              ].map((pillar, idx) => (
                <div
                  key={idx}
                  className="bg-[#FAF8F5]/80 rounded-md p-2 border border-stone-200/80 space-y-1 shadow-3xs"
                >
                  <span
                    className={`text-[12px] font-black uppercase tracking-wider ${pillar.textColor} flex items-center space-x-1.5`}
                  >
                    <pillar.icon className="w-3.5 h-3.5" />
                    <span>{pillar.label}</span>
                  </span>
                  <p className="text-[13px] text-stone-800 leading-snug">{pillar.text}</p>
                </div>
              ))}
            </div>

            {/* Quarterly Roadmap (Q1 to Q4) */}
            <div className="space-y-1 pt-1 border-t border-stone-100">
              <span className="text-[12px] font-black uppercase tracking-wider text-stone-700 block">
                {currentYearPred.year} Quarterly Progression Roadmap
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-1.5">
                {currentYearPred.quarterlyBreakdown.map((q) => {
                  const currentQuarterNum = Math.floor(now.getMonth() / 3) + 1;
                  const isCurrentQuarter =
                    currentYearPred.year === currentActualYear &&
                    q.quarter.startsWith(`Q${currentQuarterNum}`);
                  return (
                    <div
                      key={q.quarter}
                      className={`bg-white rounded border p-2 space-y-0.5 ${
                        isCurrentQuarter
                          ? 'border-amber-400 ring-1 ring-amber-300 shadow-2xs bg-amber-50/30'
                          : 'border-stone-200/90'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-vedic font-bold text-stone-950 text-[13px]">
                            {q.quarter}
                          </span>
                          {isCurrentQuarter && (
                            <span className="text-[9.5px] font-bold px-1.5 py-0.2 rounded bg-amber-200/80 text-amber-950 border border-amber-300">
                              Now ({currentMonthYearLabel})
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                            q.tone === 'Peak Auspicious'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : q.tone === 'Progressive'
                              ? 'bg-amber-50 text-amber-900 border-amber-200'
                              : q.tone === 'Caution & Discipline'
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : 'bg-stone-50 text-stone-700 border-stone-200'
                          }`}
                        >
                          {q.tone}
                        </span>
                      </div>
                      <p className="text-[12px] text-stone-700 leading-snug">{q.summary}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Peak Months, Caution Windows & Annual Varshaphal Upay */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 pt-1 border-t border-stone-100 text-[12px]">
          <div className="bg-emerald-50/50 rounded p-2 border border-emerald-200/70">
            <strong className="text-emerald-900 uppercase tracking-wider block">
              Peak Auspicious Months ({currentYearPred.year})
            </strong>
            <span className="text-stone-800 font-semibold">{currentYearPred.bestMonths}</span>
          </div>
          <div className="bg-rose-50/50 rounded p-2 border border-rose-200/70">
            <strong className="text-rose-900 uppercase tracking-wider block">
              Mindful Caution Windows ({currentYearPred.year})
            </strong>
            <span className="text-stone-800 font-semibold">{currentYearPred.cautionMonths}</span>
          </div>
          <div className="bg-amber-50/50 rounded p-2 border border-amber-200/70">
            <strong className="text-amber-900 uppercase tracking-wider block">
              Varshaphal Remedy (Upay)
            </strong>
            <span className="text-stone-800">{currentYearPred.annualRemedy}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

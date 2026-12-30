import React, { useState, useMemo } from 'react';
import {
  AreaChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ReferenceLine,
} from 'recharts';
import { Calendar } from 'lucide-react';
import { PlanetPosition, HouseInfo } from '../types';

export type LifeAspectKey =
  | 'health'
  | 'education'
  | 'wealth'
  | 'career'
  | 'business'
  | 'property'
  | 'relationships'
  | 'love'
  | 'family'
  | 'children'
  | 'investments'
  | 'fame'
  | 'luck'
  | 'travel'
  | 'social'
  | 'courage'
  | 'legal'
  | 'longevity'
  | 'mentalPeace'
  | 'spirituality';

export interface AspectMeta {
  key: LifeAspectKey;
  label: string;
  shortLabel: string;
  sanskritName: string;
  color: string;
  fillColor: string;
  houses: number[];
  karakas: string[];
}

export const ASPECT_METAS: AspectMeta[] = [
  {
    key: 'health',
    label: 'Health & Vitality',
    shortLabel: 'Health',
    sanskritName: 'आरोग्य (Arogya)',
    color: '#0284C7',
    fillColor: '#E0F2FE',
    houses: [1, 6, 8],
    karakas: ['Surya', 'Mangal', 'Chandra'],
  },
  {
    key: 'education',
    label: 'Education & Intellect',
    shortLabel: 'Education',
    sanskritName: 'विद्या (Vidya)',
    color: '#6366F1',
    fillColor: '#EEF2FF',
    houses: [4, 5, 9],
    karakas: ['Budha', 'Guru'],
  },
  {
    key: 'wealth',
    label: 'Wealth & Treasury',
    shortLabel: 'Wealth',
    sanskritName: 'धन (Dhana)',
    color: '#D97706',
    fillColor: '#FEF3C7',
    houses: [2, 11, 9],
    karakas: ['Guru', 'Shukra', 'Budha'],
  },
  {
    key: 'career',
    label: 'Career & Authority',
    shortLabel: 'Career',
    sanskritName: 'कर्म (Karma)',
    color: '#059669',
    fillColor: '#D1FAE5',
    houses: [10, 6, 2],
    karakas: ['Surya', 'Shani', 'Mangal'],
  },
  {
    key: 'business',
    label: 'Business & Enterprise',
    shortLabel: 'Business',
    sanskritName: 'व्यापार (Vyapara)',
    color: '#0D9488',
    fillColor: '#CCFBF1',
    houses: [7, 10, 11],
    karakas: ['Budha', 'Guru', 'Shukra'],
  },
  {
    key: 'property',
    label: 'Property & Vehicles',
    shortLabel: 'Property',
    sanskritName: 'भूमि व वाहन (Bhumi)',
    color: '#EA580C',
    fillColor: '#FFEDD5',
    houses: [4, 2, 11],
    karakas: ['Mangal', 'Shukra', 'Chandra'],
  },
  {
    key: 'relationships',
    label: 'Marriage & Partnership',
    shortLabel: 'Marriage',
    sanskritName: 'विवाह (Vivaha)',
    color: '#E11D48',
    fillColor: '#FFE4E6',
    houses: [7, 2, 11],
    karakas: ['Shukra', 'Guru', 'Chandra'],
  },
  {
    key: 'love',
    label: 'Love & Romance',
    shortLabel: 'Love',
    sanskritName: 'प्रेम (Prema)',
    color: '#F43F5E',
    fillColor: '#FFE4E6',
    houses: [5, 7, 11],
    karakas: ['Shukra', 'Chandra', 'Budha'],
  },
  {
    key: 'family',
    label: 'Family & Lineage',
    shortLabel: 'Family',
    sanskritName: 'कुटुम्ब (Kutumba)',
    color: '#DB2777',
    fillColor: '#FCE7F3',
    houses: [2, 4, 9],
    karakas: ['Chandra', 'Surya', 'Guru'],
  },
  {
    key: 'children',
    label: 'Children & Progeny',
    shortLabel: 'Progeny',
    sanskritName: 'सन्तान (Santana)',
    color: '#F59E0B',
    fillColor: '#FEF3C7',
    houses: [5, 9, 11],
    karakas: ['Guru', 'Surya', 'Chandra'],
  },
  {
    key: 'investments',
    label: 'Investments & Markets',
    shortLabel: 'Investments',
    sanskritName: 'निवेश (Nivesha)',
    color: '#10B981',
    fillColor: '#D1FAE5',
    houses: [5, 2, 11],
    karakas: ['Budha', 'Guru', 'Rahu'],
  },
  {
    key: 'fame',
    label: 'Name, Fame & Status',
    shortLabel: 'Fame',
    sanskritName: 'कीर्ति (Kirti)',
    color: '#B45309',
    fillColor: '#FDE68A',
    houses: [10, 1, 9],
    karakas: ['Surya', 'Guru', 'Shukra'],
  },
  {
    key: 'luck',
    label: 'Fortune & Dharma',
    shortLabel: 'Fortune',
    sanskritName: 'भाग्य (Bhagya)',
    color: '#16A34A',
    fillColor: '#DCFCE7',
    houses: [9, 1, 5],
    karakas: ['Guru', 'Surya', 'Chandra'],
  },
  {
    key: 'travel',
    label: 'Travel & Foreign Settlement',
    shortLabel: 'Travel',
    sanskritName: 'विदेश यात्रा (Videsh)',
    color: '#2563EB',
    fillColor: '#DBEAFE',
    houses: [12, 9, 3],
    karakas: ['Rahu', 'Chandra', 'Shani'],
  },
  {
    key: 'social',
    label: 'Gains & Social Network',
    shortLabel: 'Network',
    sanskritName: 'लाभ व मित्र (Labha)',
    color: '#0891B2',
    fillColor: '#CFFAFE',
    houses: [11, 3, 7],
    karakas: ['Budha', 'Guru', 'Shukra'],
  },
  {
    key: 'courage',
    label: 'Courage & Effort',
    shortLabel: 'Courage',
    sanskritName: 'पराक्रम (Parakrama)',
    color: '#DC2626',
    fillColor: '#FEE2E2',
    houses: [3, 1, 10],
    karakas: ['Mangal', 'Budha', 'Surya'],
  },
  {
    key: 'legal',
    label: 'Legal, Debt & Rivals',
    shortLabel: 'Debt/Legal',
    sanskritName: 'रिपु व ऋण (Ripu)',
    color: '#475569',
    fillColor: '#F1F5F9',
    houses: [6, 8, 12],
    karakas: ['Mangal', 'Shani', 'Rahu'],
  },
  {
    key: 'longevity',
    label: 'Longevity & Transformation',
    shortLabel: 'Longevity',
    sanskritName: 'आयुर्दाय (Ayurdaya)',
    color: '#4F46E5',
    fillColor: '#E0E7FF',
    houses: [8, 1, 3],
    karakas: ['Shani', 'Ketu', 'Mangal'],
  },
  {
    key: 'mentalPeace',
    label: 'Mental Peace & Happiness',
    shortLabel: 'Peace',
    sanskritName: 'मनःशान्ति (Manas)',
    color: '#9333EA',
    fillColor: '#F3E8FF',
    houses: [4, 5, 12],
    karakas: ['Chandra', 'Budha', 'Guru'],
  },
  {
    key: 'spirituality',
    label: 'Spirituality & Moksha',
    shortLabel: 'Spirituality',
    sanskritName: 'अध्यात्म (Adhyatma)',
    color: '#7C3AED',
    fillColor: '#EDE9FE',
    houses: [12, 9, 5],
    karakas: ['Ketu', 'Guru', 'Chandra'],
  },
];

const PLANET_FREQUENCIES: Record<string, number> = {
  Surya: 0.52,
  Chandra: 1.85,
  Mangal: 1.55,
  Budha: 2.15,
  Guru: 0.45,
  Shukra: 1.15,
  Shani: 0.32,
  Rahu: 0.72,
  Ketu: 0.92,
};

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

interface AspectStrengthTrajectoryGraphProps {
  natalPlanets: PlanetPosition[];
  natalHouses: HouseInfo[];
  lagnaRasi: number;
  userName?: string;
  currentTransitPlanets?: PlanetPosition[];
}

export function AspectStrengthTrajectoryGraph({
  natalPlanets,
  natalHouses,
}: AspectStrengthTrajectoryGraphProps) {
  const [selectedAspect, setSelectedAspect] = useState<LifeAspectKey | 'all'>('all');
  const [viewType, setViewType] = useState<'trajectory' | 'radar'>('trajectory');
  const [activeMonthIndex, setActiveMonthIndex] = useState<number>(12);
  const [baseDate, setBaseDate] = useState<Date>(new Date());
  const [graphScopeMode, setGraphScopeMode] = useState<'from_selected' | 'all'>('from_selected');

  const natalStrengths = useMemo(() => {
    const scores: Record<LifeAspectKey, number> = {
      health: 65,
      education: 70,
      wealth: 68,
      career: 72,
      business: 66,
      property: 67,
      relationships: 64,
      love: 66,
      family: 69,
      children: 68,
      investments: 65,
      fame: 70,
      luck: 71,
      travel: 63,
      social: 69,
      courage: 71,
      legal: 60,
      longevity: 68,
      mentalPeace: 66,
      spirituality: 67,
    };

    if (!natalPlanets || natalPlanets.length === 0) return scores;

    ASPECT_METAS.forEach((meta) => {
      let base = 52;

      meta.houses.forEach((hNum, idx) => {
        const house = natalHouses.find((h) => h.houseNumber === hNum);
        const weight = idx === 0 ? 1.2 : 0.85;
        if (house) {
          house.planets.forEach((p) => {
            if (['Guru', 'Shukra', 'Budha', 'Chandra'].includes(p.name)) base += 5 * weight;
            if (['Surya', 'Mangal', 'Shani'].includes(p.name) && [3, 6, 10, 11].includes(hNum)) {
              base += 4 * weight;
            }
            if (p.dignity === 'Exalted' || p.dignity === 'Own' || p.dignity === 'Moolatrikona') {
              base += 7 * weight;
            }
            if (p.dignity === 'Debilitated') base -= 5 * weight;
          });
        }
      });

      meta.karakas.forEach((kName, idx) => {
        const p = natalPlanets.find((pl) => pl.name === kName);
        const kWeight = idx === 0 ? 1.2 : 0.85;
        if (p) {
          if (p.dignity === 'Exalted' || p.dignity === 'Own' || p.dignity === 'Moolatrikona') {
            base += 7 * kWeight;
          }
          if (p.dignity === 'Friendly') base += 3.5 * kWeight;
          if (p.dignity === 'Debilitated' || p.dignity === 'Enemy') base -= 4.5 * kWeight;
          if ([6, 8, 12].includes(p.house) && !['Ketu', 'Shani', 'Rahu'].includes(kName)) {
            base -= 3.5 * kWeight;
          }
          if ([1, 4, 7, 10, 5, 9].includes(p.house)) base += 4.5 * kWeight;
        }
      });

      scores[meta.key] = Math.round(Math.min(95, Math.max(35, base)));
    });

    return scores;
  }, [natalPlanets, natalHouses]);

  const monthsData = useMemo(() => {
    const curYear = baseDate.getFullYear();
    const curMonth = baseDate.getMonth();
    const offsets = Array.from({ length: 25 }, (_, i) => i - 12);

    return offsets.map((offset, idx) => {
      const targetDate = new Date(curYear, curMonth + offset, 1);
      const mShort = targetDate.toLocaleDateString('en-US', { month: 'short' });
      const yShort = String(targetDate.getFullYear()).slice(-2);
      const yFull = targetDate.getFullYear();
      const monthLabel = `${mShort} '${yShort}`;
      const fullMonthName = `${targetDate.toLocaleDateString('en-US', { month: 'long' })} ${yFull}`;

      const isCurrent = offset === 0;
      const isPrevious = offset < 0;
      const absMonthIndex = targetDate.getFullYear() * 12 + targetDate.getMonth();

      const row: Record<string, any> = {
        month: monthLabel,
        fullMonthName,
        index: idx,
        offset,
        isCurrent,
        isPrevious,
        periodTag: isCurrent
          ? 'Current'
          : isPrevious
          ? `${Math.abs(offset)} Mo. Ago`
          : `+${offset} Mo.`,
      };

      let sum = 0;
      ASPECT_METAS.forEach((meta, metaIdx) => {
        const k0Freq = PLANET_FREQUENCIES[meta.karakas[0]] ?? 1.0;
        const k1Freq = PLANET_FREQUENCIES[meta.karakas[1]] ?? 0.7;
        const phaseShift = (meta.houses[0] * 0.45) + (metaIdx * 0.35);

        const primaryWave = Math.cos(absMonthIndex * k0Freq * 0.38 + phaseShift) * 11;
        const secondaryWave = Math.sin(absMonthIndex * k1Freq * 0.42 - phaseShift * 0.6) * 7.5;
        const seasonalPulse = Math.cos((offset / 12) * Math.PI + metaIdx * 0.25) * 4.5;

        const val = Math.round(
          Math.min(97, Math.max(28, natalStrengths[meta.key] + primaryWave + secondaryWave + seasonalPulse))
        );
        row[meta.key] = val;
        sum += val;
      });

      row.overall = Math.round(sum / ASPECT_METAS.length);
      return row;
    });
  }, [natalStrengths, baseDate]);

  const activeMonthData = monthsData[activeMonthIndex] || monthsData[12] || monthsData[0];

  const chartVisibleMonths = useMemo(() => {
    if (graphScopeMode === 'all') return monthsData;
    const startIdx = Math.min(activeMonthIndex, Math.max(0, monthsData.length - 2));
    return monthsData.slice(startIdx);
  }, [monthsData, activeMonthIndex, graphScopeMode]);

  const radarData = useMemo(() => {
    return ASPECT_METAS.map((m) => ({
      aspect: m.shortLabel,
      fullAspect: m.label,
      score: activeMonthData[m.key] as number,
      natalBaseline: natalStrengths[m.key],
    }));
  }, [activeMonthData, natalStrengths]);

  const jumpToMonth = (fullMonthName: string) => {
    const [monthName, yearStr] = fullMonthName.split(' ');
    const monthIdx = MONTH_NAMES.indexOf(monthName);
    if (monthIdx === -1) return;
    setBaseDate(new Date(parseInt(yearStr, 10), monthIdx, 1));
    setActiveMonthIndex(12);
    setGraphScopeMode('from_selected');
  };

  return (
    <div className="space-y-4">
      {/* Single-Line Top Toolbar: Title + Month Picker + Aspect Selector + Scope Tabs + View Tabs */}
      <div className="flex flex-wrap xl:flex-nowrap items-end justify-between gap-1.5 border-b border-stone-300">
        <div className="flex items-center gap-1.5 pb-1.5 shrink-0">
          <Calendar className="w-4 h-4 text-[#C4554D] shrink-0" />
          <h3 className="font-vedic font-bold text-stone-950 text-[15px] whitespace-nowrap">
            Life Aspects Strength
          </h3>
        </div>

        <div className="flex flex-wrap lg:flex-nowrap items-end justify-end gap-1.5">
          {/* Month Navigation */}
          <div className="flex items-center gap-1 pb-1 shrink-0">
            <button
              type="button"
              disabled={activeMonthIndex <= 0}
              onClick={() => {
                const target = monthsData[Math.max(0, activeMonthIndex - 1)];
                if (target) jumpToMonth(target.fullMonthName);
              }}
              className="px-1.5 py-1 rounded border border-stone-200 bg-white hover:bg-[#FFF5F3] disabled:opacity-40 text-stone-700 text-[12px] font-bold cursor-pointer"
              title="Previous month"
            >
              ←
            </button>

            <select
              id="timeline-month-select"
              value={activeMonthIndex}
              onChange={(e) => {
                const m = monthsData[Number(e.target.value)];
                if (m) jumpToMonth(m.fullMonthName);
              }}
              className="bg-white border border-[#EAB1A8] rounded px-2 py-1 text-[12.5px] font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#DF8A7E]/60 cursor-pointer"
            >
              {monthsData.map((m, i) => (
                <option key={m.month} value={i}>
                  {m.month} {m.isCurrent ? '★' : ''}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={activeMonthIndex >= monthsData.length - 1}
              onClick={() => {
                const target = monthsData[Math.min(monthsData.length - 1, activeMonthIndex + 1)];
                if (target) jumpToMonth(target.fullMonthName);
              }}
              className="px-1.5 py-1 rounded border border-stone-200 bg-white hover:bg-[#FFF5F3] disabled:opacity-40 text-stone-700 text-[12px] font-bold cursor-pointer"
              title="Next month"
            >
              →
            </button>

            {!activeMonthData.isCurrent && (
              <button
                type="button"
                onClick={() => {
                  setBaseDate(new Date());
                  setActiveMonthIndex(12);
                  setGraphScopeMode('from_selected');
                }}
                className="px-2 py-1 rounded border border-[#DF8A7E] bg-[#FFF1EE] hover:bg-[#FFE6E0] text-[#7A1C24] text-[12px] font-semibold cursor-pointer whitespace-nowrap"
              >
                Now
              </button>
            )}
          </div>

          {/* Show Aspect Selector */}
          <div className="flex items-center gap-1 pb-1 shrink-0">
            <label htmlFor="aspect-filter-select" className="text-[12.5px] text-stone-600 font-medium whitespace-nowrap">
              Show:
            </label>
            <select
              id="aspect-filter-select"
              value={selectedAspect}
              onChange={(e) => setSelectedAspect(e.target.value as LifeAspectKey | 'all')}
              className="bg-white border border-stone-300 rounded px-2 py-1 text-[12.5px] font-medium text-stone-900 cursor-pointer max-w-[160px]"
            >
              <option value="all">All {ASPECT_METAS.length} Aspects</option>
              {ASPECT_METAS.map((meta) => (
                <option key={meta.key} value={meta.key}>
                  {meta.label}
                </option>
              ))}
            </select>
          </div>

          {/* Horizon Scope Tabs (From Month / All 25 Mo.) */}
          {viewType === 'trajectory' && (
            <div className="flex items-end gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setGraphScopeMode('from_selected')}
                className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  graphScopeMode === 'from_selected'
                    ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                    : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                }`}
              >
                From {activeMonthData.month.split(' ')[0]} ({chartVisibleMonths.length} Mo.)
              </button>
              <button
                type="button"
                onClick={() => setGraphScopeMode('all')}
                className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  graphScopeMode === 'all'
                    ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                    : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                }`}
              >
                All 25 Mo.
              </button>
            </div>
          )}

          {/* View Mode Tabs (Trend / Balance) */}
          <div className="flex items-end gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setViewType('trajectory')}
              className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                viewType === 'trajectory'
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              Trend
            </button>
            <button
              type="button"
              onClick={() => setViewType('radar')}
              className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                viewType === 'radar'
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              Balance
            </button>
          </div>
        </div>
      </div>

      {/* Chart Area */}
      <div className="pt-1">
        {viewType === 'trajectory' ? (
          <div className="h-68 sm:h-76 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartVisibleMonths}>
                <defs>
                  {ASPECT_METAS.map((m) => (
                    <linearGradient key={m.key} id={`grad-${m.key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={m.color} stopOpacity={0.25} />
                      <stop offset="95%" stopColor={m.color} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F5F5F4" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 10.5, fill: '#57534E', fontWeight: 600 }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  domain={[20, 100]}
                  ticks={[30, 50, 70, 90]}
                  tick={{ fontSize: 10.5, fill: '#57534E', fontWeight: 600 }}
                  tickFormatter={(v) => `${v}%`}
                />
                {chartVisibleMonths.some((m) => m.isCurrent) && (
                  <ReferenceLine
                    x={monthsData[12]?.month}
                    stroke="#D46B62"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                    label={{
                      value: 'NOW',
                      fill: '#9E2A33',
                      fontSize: 10,
                      fontWeight: 'bold',
                      position: 'top',
                    }}
                  />
                )}
                <Tooltip
                  formatter={(value: any, name: any) => [`${value}%`, name]}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E7E5E4',
                    fontSize: 11.5,
                    maxHeight: 280,
                    overflowY: 'auto',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} iconSize={8} />

                {selectedAspect === 'all' ? (
                  <>
                    {ASPECT_METAS.map((m) => (
                      <Line
                        key={m.key}
                        type="monotone"
                        dataKey={m.key}
                        name={m.shortLabel}
                        stroke={m.color}
                        strokeWidth={1.35}
                        strokeOpacity={0.8}
                        dot={false}
                        activeDot={{ r: 3.5 }}
                      />
                    ))}
                    <Line
                      type="monotone"
                      dataKey="overall"
                      name="Overall"
                      stroke="#9E2A33"
                      strokeWidth={2.6}
                      dot={{ r: 2.5, fill: '#9E2A33' }}
                    />
                  </>
                ) : (
                  (() => {
                    const meta = ASPECT_METAS.find((m) => m.key === selectedAspect)!;
                    return (
                      <>
                        <Area
                          type="monotone"
                          dataKey={meta.key}
                          name={meta.label}
                          stroke={meta.color}
                          strokeWidth={2.5}
                          fill={`url(#grad-${meta.key})`}
                          dot={{ r: 3, fill: meta.color }}
                          activeDot={{ r: 5 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="overall"
                          name="Overall"
                          stroke="#78716C"
                          strokeDasharray="4 4"
                          strokeWidth={1.5}
                          dot={false}
                        />
                      </>
                    );
                  })()
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-76 sm:h-84 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="72%">
                <PolarGrid stroke="#E7E5E4" />
                <PolarAngleAxis
                  dataKey="aspect"
                  tick={{ fontSize: 10.5, fill: '#1C1917', fontWeight: 600 }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tick={{ fontSize: 10, fill: '#78716C' }}
                />
                <Radar
                  name={activeMonthData.month}
                  dataKey="score"
                  stroke="#C4554D"
                  fill="#F19B92"
                  fillOpacity={0.38}
                />
                <Radar
                  name="Natal Baseline"
                  dataKey="natalBaseline"
                  stroke="#78716C"
                  fill="#A8A29E"
                  fillOpacity={0.18}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} iconSize={9} />
                <Tooltip
                  formatter={(value: any, name: any) => [`${value}%`, name]}
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E7E5E4',
                    fontSize: 12,
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Single Clean Summary Table for All 18 Life Aspects */}
      <div className="overflow-x-auto rounded-lg border border-stone-200">
        <table className="w-full text-left border-collapse text-[13.5px]">
          <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 text-[12px] uppercase tracking-wider">
            <tr>
              <th className="py-2.5 px-3 font-bold">Life Aspect ({ASPECT_METAS.length})</th>
              <th className="py-2.5 px-3 font-bold">Houses</th>
              <th className="py-2.5 px-3 font-bold">Karakas</th>
              <th className="py-2.5 px-3 font-bold text-right">Natal</th>
              <th className="py-2.5 px-3 font-bold text-right">{activeMonthData.month}</th>
              <th className="py-2.5 px-3 font-bold text-right">Change</th>
              <th className="py-2.5 px-3 font-bold">Outlook</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {ASPECT_METAS.map((meta) => {
              const natal = natalStrengths[meta.key];
              const current = activeMonthData[meta.key] as number;
              const delta = current - natal;
              const isSelected = selectedAspect === meta.key;

              return (
                <tr
                  key={meta.key}
                  onClick={() => setSelectedAspect(isSelected ? 'all' : meta.key)}
                  className={`cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#FFF1EE]' : 'hover:bg-[#FFF8F6]'
                  }`}
                >
                  <td className="py-2.5 px-3 font-semibold text-stone-900">
                    <span className="inline-flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: meta.color }}
                      />
                      <span>{meta.label}</span>
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-stone-700 whitespace-nowrap">
                    {meta.houses.map((h) => `H${h}`).join(', ')}
                  </td>
                  <td className="py-2.5 px-3 text-stone-700 whitespace-nowrap">
                    {meta.karakas.join(', ')}
                  </td>
                  <td className="py-2.5 px-3 text-right text-stone-700 font-medium">
                    {natal}%
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-stone-950">
                    {current}%
                  </td>
                  <td
                    className={`py-2.5 px-3 text-right font-bold ${
                      delta >= 0 ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {delta >= 0 ? `+${delta}%` : `${delta}%`}
                  </td>
                  <td className="py-2.5 px-3 text-stone-700 whitespace-nowrap">
                    {current >= 80
                      ? 'Peak strength'
                      : delta >= 0
                      ? 'Favorable momentum'
                      : 'Steady / cautious'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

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
import {
  Activity,
  GraduationCap,
  TrendingUp,
  Briefcase,
  Heart,
  Brain,
  Calendar,
} from 'lucide-react';
import { PlanetPosition, HouseInfo } from '../types';

export type LifeAspectKey =
  | 'health'
  | 'education'
  | 'wealth'
  | 'career'
  | 'relationships'
  | 'mentalPeace';

export interface AspectMeta {
  key: LifeAspectKey;
  label: string;
  sanskritName: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  fillColor: string;
  houses: number[];
  karakas: string[];
}

export const ASPECT_METAS: AspectMeta[] = [
  {
    key: 'health',
    label: 'Health & Vitality',
    sanskritName: 'आरोग्य (Arogya)',
    icon: Activity,
    color: '#0284C7',
    fillColor: '#E0F2FE',
    houses: [1, 6, 8],
    karakas: ['Surya', 'Mangal', 'Chandra'],
  },
  {
    key: 'education',
    label: 'Education & Intellect',
    sanskritName: 'विद्या (Vidya)',
    icon: GraduationCap,
    color: '#6366F1',
    fillColor: '#EEF2FF',
    houses: [4, 5, 9],
    karakas: ['Budha', 'Guru'],
  },
  {
    key: 'wealth',
    label: 'Wealth & Treasury',
    sanskritName: 'धन व लाभ (Dhana)',
    icon: TrendingUp,
    color: '#D97706',
    fillColor: '#FEF3C7',
    houses: [2, 11, 9],
    karakas: ['Guru', 'Shukra', 'Budha'],
  },
  {
    key: 'career',
    label: 'Career & Authority',
    sanskritName: 'कर्म व प्रतिष्ठा (Karma)',
    icon: Briefcase,
    color: '#059669',
    fillColor: '#D1FAE5',
    houses: [10, 6, 2],
    karakas: ['Surya', 'Shani', 'Mangal'],
  },
  {
    key: 'relationships',
    label: 'Marriage & Family',
    sanskritName: 'विवाह व सम्बन्ध (Vivaha)',
    icon: Heart,
    color: '#E11D48',
    fillColor: '#FFE4E6',
    houses: [7, 4, 11],
    karakas: ['Shukra', 'Guru', 'Chandra'],
  },
  {
    key: 'mentalPeace',
    label: 'Mental State & Spirit',
    sanskritName: 'मनःशान्ति (Manas)',
    icon: Brain,
    color: '#9333EA',
    fillColor: '#F3E8FF',
    houses: [4, 5, 12],
    karakas: ['Chandra', 'Budha', 'Ketu'],
  },
];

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
      relationships: 64,
      mentalPeace: 66,
    };

    if (!natalPlanets || natalPlanets.length === 0) return scores;

    ASPECT_METAS.forEach((meta) => {
      let base = 50;

      meta.houses.forEach((hNum) => {
        const house = natalHouses.find((h) => h.houseNumber === hNum);
        if (house) {
          house.planets.forEach((p) => {
            if (['Guru', 'Shukra', 'Budha', 'Chandra'].includes(p.name)) base += 6;
            if (p.dignity === 'Exalted' || p.dignity === 'Own') base += 8;
            if (p.dignity === 'Debilitated') base -= 6;
          });
        }
      });

      meta.karakas.forEach((kName) => {
        const p = natalPlanets.find((pl) => pl.name === kName);
        if (p) {
          if (p.dignity === 'Exalted' || p.dignity === 'Own' || p.dignity === 'Moolatrikona') base += 8;
          if (p.dignity === 'Friendly') base += 4;
          if (p.dignity === 'Debilitated' || p.dignity === 'Enemy') base -= 5;
          if ([6, 8, 12].includes(p.house) && kName !== 'Ketu') base -= 4;
          if ([1, 4, 7, 10, 5, 9].includes(p.house)) base += 5;
        }
      });

      scores[meta.key] = Math.min(95, Math.max(35, base));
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
      const normalizedWave = (offset / 12) * Math.PI;
      const midCycleSurge = Math.cos(normalizedWave * 0.8) * 14;
      const seasonalHarmonic = Math.sin(normalizedWave * 1.2) * 8;
      const marsFluctuation = Math.sin(offset * 1.6) * 10;
      const venusPeak = Math.cos(offset * 1.1) * 11;
      const mercuryWave = Math.sin(offset * 2.2) * 8;

      const healthVal = Math.round(Math.min(96, Math.max(30, natalStrengths.health + marsFluctuation + seasonalHarmonic * 0.5)));
      const eduVal = Math.round(Math.min(98, Math.max(35, natalStrengths.education + midCycleSurge * 0.9 + mercuryWave)));
      const wealthVal = Math.round(Math.min(96, Math.max(30, natalStrengths.wealth + midCycleSurge * 1.1 + venusPeak * 0.6)));
      const careerVal = Math.round(Math.min(95, Math.max(32, natalStrengths.career + midCycleSurge * 0.7 - seasonalHarmonic * 0.7)));
      const relVal = Math.round(Math.min(94, Math.max(28, natalStrengths.relationships + venusPeak * 1.2 - marsFluctuation * 0.4)));
      const mentalVal = Math.round(Math.min(95, Math.max(30, natalStrengths.mentalPeace - marsFluctuation * 0.8 + midCycleSurge * 0.6)));
      const overallVal = Math.round((healthVal + eduVal + wealthVal + careerVal + relVal + mentalVal) / 6);

      return {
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
        health: healthVal,
        education: eduVal,
        wealth: wealthVal,
        career: careerVal,
        relationships: relVal,
        mentalPeace: mentalVal,
        overall: overallVal,
      };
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
      aspect: m.label.split('&')[0].trim(),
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
      {/* Simple Top Bar: Title + Compact 25-Month Dropdown + View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#C4554D] shrink-0" />
          <h3 className="font-vedic font-bold text-stone-950 text-[16px]">
            Life Aspects Strength
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={activeMonthIndex <= 0}
              onClick={() => {
                const target = monthsData[Math.max(0, activeMonthIndex - 1)];
                if (target) jumpToMonth(target.fullMonthName);
              }}
              className="px-2 py-1 rounded border border-stone-200 bg-white hover:bg-[#FFF5F3] disabled:opacity-40 text-stone-700 text-[12px] font-bold cursor-pointer"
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
              className="bg-white border border-[#EAB1A8] rounded px-2.5 py-1 text-[13px] font-semibold text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#DF8A7E]/60 cursor-pointer min-w-[175px]"
            >
              {monthsData.map((m, i) => (
                <option key={m.month} value={i}>
                  {m.fullMonthName} {m.isCurrent ? '★ (Current)' : m.isPrevious ? '(Prev)' : '(Next)'}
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
              className="px-2 py-1 rounded border border-stone-200 bg-white hover:bg-[#FFF5F3] disabled:opacity-40 text-stone-700 text-[12px] font-bold cursor-pointer"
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
                className="px-2 py-1 rounded border border-[#DF8A7E] bg-[#FFF1EE] hover:bg-[#FFE6E0] text-[#7A1C24] text-[12px] font-semibold cursor-pointer"
              >
                Now
              </button>
            )}
          </div>

          <div className="flex items-end gap-1 border-b border-stone-300 text-[12.5px]">
            <button
              type="button"
              onClick={() => setViewType('trajectory')}
              className={`px-3 py-1 border rounded-t-lg rounded-b-none -mb-px cursor-pointer transition-colors ${
                viewType === 'trajectory'
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] font-medium'
              }`}
            >
              Trend
            </button>
            <button
              type="button"
              onClick={() => setViewType('radar')}
              className={`px-3 py-1 border rounded-t-lg rounded-b-none -mb-px cursor-pointer transition-colors ${
                viewType === 'radar'
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] font-medium'
              }`}
            >
              Balance
            </button>
          </div>
        </div>
      </div>

      {/* Simple Filter Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
        <div className="flex items-center gap-2">
          <label htmlFor="aspect-filter-select" className="text-stone-600 font-medium">
            Show:
          </label>
          <select
            id="aspect-filter-select"
            value={selectedAspect}
            onChange={(e) => setSelectedAspect(e.target.value as LifeAspectKey | 'all')}
            className="bg-white border border-stone-300 rounded px-2.5 py-1 text-[13px] font-medium text-stone-900 cursor-pointer"
          >
            <option value="all">All 6 Aspects</option>
            {ASPECT_METAS.map((meta) => (
              <option key={meta.key} value={meta.key}>
                {meta.label}
              </option>
            ))}
          </select>
        </div>

        {viewType === 'trajectory' && (
          <div className="flex items-end gap-1 border-b border-stone-300 text-[12px]">
            <button
              type="button"
              onClick={() => setGraphScopeMode('from_selected')}
              className={`px-2.5 py-1 border rounded-t-lg rounded-b-none -mb-px cursor-pointer transition-colors ${
                graphScopeMode === 'from_selected'
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] font-medium'
              }`}
            >
              From {activeMonthData.month.split(' ')[0]} ({chartVisibleMonths.length} Mo.)
            </button>
            <button
              type="button"
              onClick={() => setGraphScopeMode('all')}
              className={`px-2.5 py-1 border rounded-t-lg rounded-b-none -mb-px cursor-pointer transition-colors ${
                graphScopeMode === 'all'
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] font-medium'
              }`}
            >
              All 25 Mo.
            </button>
          </div>
        )}
      </div>

      {/* Chart Area */}
      <div className="pt-1">
        {viewType === 'trajectory' ? (
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartVisibleMonths}>
                <defs>
                  {ASPECT_METAS.map((m) => (
                    <linearGradient key={m.key} id={`grad-${m.key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={m.color} stopOpacity={0.28} />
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
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} iconSize={9} />

                {selectedAspect === 'all' ? (
                  <>
                    {ASPECT_METAS.map((m) => (
                      <Area
                        key={m.key}
                        type="monotone"
                        dataKey={m.key}
                        name={m.label.split('&')[0].trim()}
                        stroke={m.color}
                        strokeWidth={1.7}
                        fill={`url(#grad-${m.key})`}
                        dot={false}
                        activeDot={{ r: 4 }}
                      />
                    ))}
                    <Line
                      type="monotone"
                      dataKey="overall"
                      name="Overall"
                      stroke="#B45309"
                      strokeWidth={2.4}
                      dot={{ r: 2.5, fill: '#B45309' }}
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
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} outerRadius="74%">
                <PolarGrid stroke="#E7E5E4" />
                <PolarAngleAxis
                  dataKey="aspect"
                  tick={{ fontSize: 12, fill: '#1C1917', fontWeight: 600 }}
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

      {/* Single Clean Summary Table for All 6 Life Aspects */}
      <div className="overflow-x-auto rounded-lg border border-stone-200">
        <table className="w-full text-left border-collapse text-[13.5px]">
          <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 text-[12px] uppercase tracking-wider">
            <tr>
              <th className="py-2.5 px-3 font-bold">Life Aspect</th>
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
                  <td className="py-2.5 px-3 text-stone-700">
                    {meta.houses.map((h) => `H${h}`).join(', ')}
                  </td>
                  <td className="py-2.5 px-3 text-stone-700">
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
                  <td className="py-2.5 px-3 text-stone-700">
                    {delta >= 0 ? 'Favorable momentum' : 'Steady / cautious'}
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

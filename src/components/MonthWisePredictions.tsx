import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { MonthWiseTransitPrediction, PlanetaryMovementDetail, TransitDosAndDonts } from '../types';

interface MonthWisePredictionsProps {
  monthlyPredictions: MonthWiseTransitPrediction[];
  detailedMovements?: PlanetaryMovementDetail[];
  dosAndDonts?: TransitDosAndDonts[];
  userName: string;
  selectedMonthKey?: string;
  onSelectMonthKey?: (monthKey: string) => void;
}

export function MonthWisePredictions({
  monthlyPredictions,
  userName,
  selectedMonthKey,
  onSelectMonthKey,
}: MonthWisePredictionsProps) {
  if (!monthlyPredictions || monthlyPredictions.length === 0) {
    return <p className="text-stone-600 text-[13.5px] py-4">Loading predictions...</p>;
  }

  const now = new Date();
  const currentActualMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const activeMonthKey = selectedMonthKey || currentActualMonthKey;

  const activeIndex = monthlyPredictions.findIndex((m) => m.monthKey === activeMonthKey);
  const currentIndex = activeIndex >= 0 ? activeIndex : Math.floor(monthlyPredictions.length / 2);
  const monthData = monthlyPredictions[currentIndex] || monthlyPredictions[0];

  const handleMonthJump = (monthKey: string) => {
    onSelectMonthKey?.(monthKey);
  };

  const changeMonthByOffset = (offsetMonths: number) => {
    const [yStr, mStr] = activeMonthKey.split('-');
    const y = parseInt(yStr || '2026', 10);
    const m = parseInt(mStr || '1', 10);
    const d = new Date(y, m - 1 + offsetMonths, 1);
    const nextKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    handleMonthJump(nextKey);
  };

  const pillarRows = [
    { area: 'Career', text: monthData.careerWealthForecast },
    {
      area: 'Wealth',
      text: `Dhana & Labha Yoga alignment during ${monthData.monthName} supports structured savings, asset liquidity, and prudent cash-flow management.`,
    },
    {
      area: 'Education',
      text: `Budha and Guru transit influences sharpen academic retention and analytical study throughout ${monthData.monthName}.`,
    },
    { area: 'Love & Family', text: monthData.loveFamilyForecast },
    { area: 'Health', text: monthData.healthVitalityForecast },
    { area: 'Spiritual', text: monthData.spiritualForecast },
  ];

  return (
    <section className="space-y-5">
      {/* Header & Month Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-stone-200">
        <div>
          <h3 className="font-vedic font-bold text-stone-900 text-[15px]">
            {monthData.monthName} Transit Forecast — {userName}
          </h3>
          <p className="text-[12.5px] text-stone-600">
            {'★'.repeat(monthData.overallRating)} · Favorable Days: <strong className="text-stone-900">{monthData.favorableDays}</strong> · Caution Days: <strong className="text-stone-900">{monthData.cautionDays}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            title="Jump 12 Months Back (-1 Year)"
            onClick={() => changeMonthByOffset(-12)}
            className="p-1.5 text-stone-600 hover:text-stone-900 border border-stone-300 bg-white hover:bg-stone-50 rounded cursor-pointer"
          >
            <ChevronsLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Previous Month (-1M)"
            onClick={() => changeMonthByOffset(-1)}
            className="p-1.5 text-stone-600 hover:text-stone-900 border border-stone-300 bg-white hover:bg-stone-50 rounded cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <input
            type="month"
            value={activeMonthKey}
            onChange={(e) => {
              if (e.target.value) handleMonthJump(e.target.value);
            }}
            className="bg-white border border-stone-300 text-[12.5px] font-semibold text-stone-800 rounded px-2 py-1 cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#DF8A7E]"
          />

          <button
            type="button"
            title="Next Month (+1M)"
            onClick={() => changeMonthByOffset(1)}
            className="p-1.5 text-stone-600 hover:text-stone-900 border border-stone-300 bg-white hover:bg-stone-50 rounded cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Jump 12 Months Forward (+1 Year)"
            onClick={() => changeMonthByOffset(12)}
            className="p-1.5 text-stone-600 hover:text-stone-900 border border-stone-300 bg-white hover:bg-stone-50 rounded cursor-pointer"
          >
            <ChevronsRight className="w-3.5 h-3.5" />
          </button>

          {activeMonthKey !== currentActualMonthKey && (
            <button
              type="button"
              onClick={() => handleMonthJump(currentActualMonthKey)}
              className="text-[12px] font-semibold text-[#9E2A33] hover:text-[#7A1C24] underline px-1.5 cursor-pointer"
            >
              Jump to Current Month
            </button>
          )}
        </div>
      </div>

      {/* Main Summary & Remedy */}
      <div className="space-y-1.5 text-[13.5px] text-stone-700 leading-relaxed">
        <p className="font-semibold text-stone-900">{monthData.tagline}</p>
        {monthData.remedyOfMonth && (
          <p>
            <strong>Remedy for {monthData.monthName}:</strong> {monthData.remedyOfMonth}
          </p>
        )}
      </div>

      {/* 6 Pillars Table */}
      <div className="overflow-x-auto border border-stone-200 rounded-lg">
        <table className="w-full text-left text-[13px] border-collapse">
          <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
            <tr>
              <th className="py-2.5 px-3 w-44">Life Pillar</th>
              <th className="py-2.5 px-3">Monthly Forecast</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {pillarRows.map((row) => (
              <tr key={row.area} className="hover:bg-stone-50/70">
                <td className="py-2.5 px-3 font-semibold text-stone-900 align-top whitespace-nowrap">
                  {row.area}
                </td>
                <td className="py-2.5 px-3 text-stone-700 leading-relaxed">{row.text}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Planetary Movements Table */}
      {monthData.planetaryMovements && monthData.planetaryMovements.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-vedic font-bold text-stone-900 text-[14px]">
            Key Planetary Movements in {monthData.monthName}
          </h4>
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <tr>
                  <th className="py-2 px-3 w-32">Planet</th>
                  <th className="py-2 px-3">Transit Event</th>
                  <th className="py-2 px-3">Impact Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {monthData.planetaryMovements.map((mov, mIdx) => (
                  <tr key={mIdx} className="hover:bg-stone-50/70">
                    <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap align-top">
                      {mov.planet}
                    </td>
                    <td className="py-2 px-3 text-stone-800 align-top">
                      {mov.event}
                    </td>
                    <td className="py-2 px-3 text-stone-700 align-top">
                      {mov.impactSummary}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

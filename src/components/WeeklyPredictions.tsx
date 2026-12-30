import React, { useState, useMemo } from 'react';
import { WeeklyPrediction } from '../types';

interface WeeklyPredictionsProps {
  weeklyPredictions: WeeklyPrediction[];
  userName: string;
  selectedMonthKey?: string;
}

export function WeeklyPredictions({
  weeklyPredictions,
  userName,
}: WeeklyPredictionsProps) {
  const initialWeekKey = useMemo(() => {
    if (!weeklyPredictions || weeklyPredictions.length === 0) return '';
    const today = new Date();
    const matching = weeklyPredictions.find((w) => {
      const start = new Date(w.startDate);
      const end = new Date(w.endDate);
      end.setHours(23, 59, 59, 999);
      return today >= start && today <= end;
    });
    return matching ? matching.weekKey : weeklyPredictions[0]?.weekKey || '';
  }, [weeklyPredictions]);

  const [activeWeekKey, setActiveWeekKey] = useState<string>(initialWeekKey);

  if (!weeklyPredictions || weeklyPredictions.length === 0) {
    return (
      <p className="text-stone-600 text-[13.5px] py-4">
        No weekly predictions available.
      </p>
    );
  }

  const selectedWeek = weeklyPredictions.find((w) => w.weekKey === activeWeekKey) || weeklyPredictions[0];

  const focusRows = [
    { area: 'Career & Enterprise', detail: selectedWeek.careerFocus },
    { area: 'Wealth & Finances', detail: selectedWeek.wealthFocus },
    { area: 'Relationships & Romance', detail: selectedWeek.relationshipsFocus },
    { area: 'Health & Vitality', detail: selectedWeek.healthFocus },
    { area: 'Education & Learning', detail: selectedWeek.educationFocus },
    { area: 'Foreign Travel & Ventures', detail: selectedWeek.foreignTravelFocus },
    { area: 'Family Harmony & Domestic Life', detail: selectedWeek.familyFocus },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-vedic font-bold text-stone-900 text-[15px]">
            Weekly Forecast for {userName}
          </h3>
          <p className="text-[12.5px] text-stone-600">
            {selectedWeek.weekTitle} · {'★'.repeat(selectedWeek.overallRating)} · {selectedWeek.lunarPhase} ({selectedWeek.startDate} to {selectedWeek.endDate})
          </p>
        </div>
      </div>

      {/* Folder Tabs for Weeks */}
      <div className="flex items-end gap-1.5 border-b border-stone-300 overflow-x-auto scrollbar-none text-[13px]">
        {weeklyPredictions.map((w, idx) => {
          const isSelected = w.weekKey === selectedWeek.weekKey;
          return (
            <button
              key={w.weekKey}
              type="button"
              onClick={() => setActiveWeekKey(w.weekKey)}
              className={`px-3.5 py-2 border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              Week {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Plain Prose Summary */}
      <div className="space-y-1.5 text-[13.5px] text-stone-700 leading-relaxed">
        <p className="font-semibold text-stone-900">{selectedWeek.tagline}</p>
        {selectedWeek.overallTheme && (
          <p>
            <strong>Overall Theme:</strong> {selectedWeek.overallTheme}
          </p>
        )}
        <p>
          <strong>Auspicious Days:</strong> {selectedWeek.auspiciousDays} ·{' '}
          <strong>Caution Days:</strong> {selectedWeek.cautionDays}
        </p>
        <p>
          <strong>Weekly Vedic Upaya:</strong> {selectedWeek.weeklyRemedy}
        </p>
      </div>

      {/* Flat Weekly Focus Table */}
      <div className="overflow-x-auto border border-stone-200 rounded-lg">
        <table className="w-full text-left text-[13px] border-collapse">
          <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
            <tr>
              <th className="py-2.5 px-3 w-56">Life Area</th>
              <th className="py-2.5 px-3">Weekly Guidance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {focusRows.map((row) => (
              <tr key={row.area} className="hover:bg-stone-50/70">
                <td className="py-2.5 px-3 font-semibold text-stone-900 align-top whitespace-nowrap">
                  {row.area}
                </td>
                <td className="py-2.5 px-3 text-stone-700 leading-relaxed">
                  {row.detail}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

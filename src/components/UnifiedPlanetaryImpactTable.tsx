import React, { useState } from 'react';
import { PlanetaryImpactRecord } from '../types';

interface UnifiedPlanetaryImpactTableProps {
  records: PlanetaryImpactRecord[];
  title?: string;
  subtitle?: string;
}

type ColumnFilter = 'all' | 'health' | 'job' | 'business' | 'relation' | 'marriage' | 'education' | 'mentalState';

export function UnifiedPlanetaryImpactTable({
  records,
  title = 'Planetary Transits & Life Impacts',
  subtitle = 'Calculated via Parashari Hora Shastra Gochar from Janma Rasi (Moon) & Lagna (Ascendant).',
}: UnifiedPlanetaryImpactTableProps) {
  const [activeFilter, setActiveFilter] = useState<ColumnFilter>('all');

  const filters: { id: ColumnFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'health', label: 'Health' },
    { id: 'job', label: 'Job' },
    { id: 'business', label: 'Wealth' },
    { id: 'relation', label: 'Relation' },
    { id: 'education', label: 'Education' },
    { id: 'mentalState', label: 'Mental State' },
  ];

  return (
    <section className="space-y-4">
      <div>
        <h3 className="font-vedic font-bold text-stone-900 text-[15px]">{title}</h3>
        <p className="text-[12.5px] text-stone-600">{subtitle}</p>
      </div>

      {/* Folder-style Filter Tabs */}
      <div className="flex items-end gap-1 border-b border-stone-300 overflow-x-auto scrollbar-none">
        {filters.map((tab) => {
          const isActive = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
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

      {/* Clean Master Table */}
      <div className="overflow-x-auto border border-stone-200 rounded-lg">
        <table className="w-full text-left text-[12.5px] border-collapse">
          <thead>
            <tr className="bg-[#FAF8F5] text-stone-700 border-b border-stone-200 font-semibold">
              <th className="py-2.5 px-3 whitespace-nowrap">Planet</th>
              {(activeFilter === 'all' || activeFilter === 'health') && (
                <th className="py-2.5 px-3 min-w-[140px]">Health</th>
              )}
              {(activeFilter === 'all' || activeFilter === 'job') && (
                <th className="py-2.5 px-3 min-w-[140px]">Job</th>
              )}
              {(activeFilter === 'all' || activeFilter === 'business') && (
                <th className="py-2.5 px-3 min-w-[140px]">Wealth</th>
              )}
              {(activeFilter === 'all' || activeFilter === 'relation') && (
                <th className="py-2.5 px-3 min-w-[140px]">Relation</th>
              )}
              {(activeFilter === 'all' || activeFilter === 'education') && (
                <th className="py-2.5 px-3 min-w-[140px]">Education</th>
              )}
              {(activeFilter === 'all' || activeFilter === 'mentalState') && (
                <th className="py-2.5 px-3 min-w-[140px]">Mental State</th>
              )}
              {activeFilter === 'all' && (
                <th className="py-2.5 px-3 min-w-[160px]">Effect Summary</th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-stone-100">
            {records.map((rec) => (
              <tr key={rec.planet} className="hover:bg-stone-50/70">
                <td className="py-2.5 px-3 align-top whitespace-nowrap">
                  <div className="font-semibold text-stone-900">
                    {rec.symbol} {rec.englishName}
                  </div>
                  <div className="text-[11px] text-stone-500">
                    H{rec.houseFromMoon}M · H{rec.houseFromLagna}L
                  </div>
                </td>

                {(activeFilter === 'all' || activeFilter === 'health') && (
                  <td className="py-2.5 px-3 align-top text-stone-700 leading-relaxed">
                    {rec.healthEffect}
                  </td>
                )}
                {(activeFilter === 'all' || activeFilter === 'job') && (
                  <td className="py-2.5 px-3 align-top text-stone-700 leading-relaxed">
                    {rec.jobEffect}
                  </td>
                )}
                {(activeFilter === 'all' || activeFilter === 'business') && (
                  <td className="py-2.5 px-3 align-top text-stone-700 leading-relaxed">
                    {rec.businessEffect}
                  </td>
                )}
                {(activeFilter === 'all' || activeFilter === 'relation') && (
                  <td className="py-2.5 px-3 align-top text-stone-700 leading-relaxed">
                    {rec.relationEffect}
                  </td>
                )}
                {(activeFilter === 'all' || activeFilter === 'education') && (
                  <td className="py-2.5 px-3 align-top text-stone-700 leading-relaxed">
                    {rec.educationEffect}
                  </td>
                )}
                {(activeFilter === 'all' || activeFilter === 'mentalState') && (
                  <td className="py-2.5 px-3 align-top text-stone-700 leading-relaxed">
                    {rec.mentalStateEffect}
                  </td>
                )}
                {activeFilter === 'all' && (
                  <td className="py-2.5 px-3 align-top text-stone-800 leading-relaxed">
                    {rec.specificEffect}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

import React, { useState } from 'react';
import { PlanetPosition, TajikaSuite } from '../types';
import { calculateTajikaSuite } from '../vedicMath';

interface TajikaSectionProps {
  birthDate: string;
  lagnaRasi: number;
  planets: PlanetPosition[];
  seekerName: string;
}

export function TajikaSection({
  birthDate,
  lagnaRasi,
  planets,
}: TajikaSectionProps) {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [activeSubTab, setActiveSubTab] = useState<'muntha' | 'varshesha' | 'sahams' | 'yogas'>('muntha');

  const tajikaSuite: TajikaSuite = React.useMemo(() => {
    return calculateTajikaSuite(birthDate, lagnaRasi, planets, selectedYear);
  }, [birthDate, lagnaRasi, planets, selectedYear]);

  const yearOptions = [
    currentYear - 1,
    currentYear,
    currentYear + 1,
    currentYear + 2,
    currentYear + 5,
  ];

  return (
    <section className="space-y-5 text-stone-800">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h3 className="font-vedic font-bold text-[18px] text-stone-950">
            Tajika Varshaphal System (Solar Return)
          </h3>
          <p className="text-[13px] text-stone-600 mt-0.5">
            Annual progression science covering Muntha, Varshesha (Year Lord), 16 Tajik Yogas, and Sahams.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="tajika-year" className="text-[12.5px] font-medium text-stone-700">
            Solar Year:
          </label>
          <select
            id="tajika-year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-2.5 py-1 text-[13px] border border-stone-300 rounded-md bg-white text-stone-900 font-medium cursor-pointer"
          >
            {yearOptions.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Folder-style tab switcher */}
      <div className="flex items-end gap-1.5 border-b border-stone-300 overflow-x-auto scrollbar-none">
        {[
          { id: 'muntha', label: 'Muntha Progression' },
          { id: 'varshesha', label: 'Varshesha (Lord of Year)' },
          { id: 'sahams', label: '6 Tajik Sahams' },
          { id: 'yogas', label: 'Tajik 16 Yogas' },
        ].map((tab) => {
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-3 py-1.5 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap cursor-pointer transition-colors shrink-0 ${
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

      {/* 1. Muntha Progression */}
      {activeSubTab === 'muntha' && (
        <div className="space-y-3 text-[13.5px] text-stone-700 leading-relaxed">
          <p className="font-semibold text-stone-950">
            Muntha in {tajikaSuite.muntha.rasiName} (Bhava {tajikaSuite.muntha.houseFromLagna}) — Lord: {tajikaSuite.muntha.signLord} ({tajikaSuite.muntha.nature})
          </p>
          <p>{tajikaSuite.muntha.verdict}</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Solar Cycle:</strong> Age {tajikaSuite.completedAge} Solar Year</li>
            <li><strong>Progression Rule:</strong> 1 Sign per year from Janma Lagna</li>
            <li><strong>Benefic Placements:</strong> 9th, 10th, 11th, and 1st Bhavas</li>
          </ul>
        </div>
      )}

      {/* 2. Varshesha */}
      {activeSubTab === 'varshesha' && (
        <div className="space-y-3 text-[13.5px] text-stone-700 leading-relaxed">
          <p className="font-semibold text-stone-950">
            {tajikaSuite.varshesha.title} — {tajikaSuite.varshesha.office}
          </p>
          <p>{tajikaSuite.varshesha.rulingEffect}</p>
          <p className="text-[13px] text-stone-600">
            <strong>Pancha-Adhikari Canon:</strong> Elected via Panchavargiya Bala evaluating Muntha Lord, Janma Lagna Lord, Varsha Lagna Lord, Tri-Rasi Lord, and Dina/Ratri Lord.
          </p>
        </div>
      )}

      {/* 3. 6 Tajik Sahams */}
      {activeSubTab === 'sahams' && (
        <div className="space-y-3">
          <p className="text-[13.5px] text-stone-700 leading-relaxed">
            Sahams are intersection points between planetary arcs and the ascendant pinpointing specific life themes.
          </p>
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Saham</th>
                  <th className="py-2 px-3">House</th>
                  <th className="py-2 px-3">Sign &amp; Degree</th>
                  <th className="py-2 px-3">Lord</th>
                  <th className="py-2 px-3">Significance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {tajikaSuite.sahams.map((s) => (
                  <tr key={s.name} className="hover:bg-stone-50/70">
                    <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">
                      {s.name} <span className="font-normal text-stone-500">({s.sanskritName})</span>
                    </td>
                    <td className="py-2 px-3 font-mono text-stone-700 whitespace-nowrap">H{s.house}</td>
                    <td className="py-2 px-3 text-stone-800 whitespace-nowrap">{s.rasiName} ({s.degree}°)</td>
                    <td className="py-2 px-3 text-stone-700 whitespace-nowrap">{s.lord}</td>
                    <td className="py-2 px-3 text-stone-700 leading-relaxed min-w-[240px]">{s.significance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Tajik 16 Yogas */}
      {activeSubTab === 'yogas' && (
        <div className="space-y-3">
          <p className="text-[13.5px] text-stone-700 leading-relaxed">
            Tajik Yogas operate on exact planetary degree orbs (Deepthamsa) rather than whole-sign Parashari aspects.
          </p>
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Yoga</th>
                  <th className="py-2 px-3">Category</th>
                  <th className="py-2 px-3">Active Grahas</th>
                  <th className="py-2 px-3">Orb</th>
                  <th className="py-2 px-3">Verdict</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {tajikaSuite.tajikYogas.map((yoga, idx) => (
                  <tr key={idx} className="hover:bg-stone-50/70">
                    <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">{yoga.name}</td>
                    <td className="py-2 px-3 text-stone-700 whitespace-nowrap">{yoga.category}</td>
                    <td className="py-2 px-3 font-medium text-[#7A1C24] whitespace-nowrap">{yoga.planetsInvolved.join(', ')}</td>
                    <td className="py-2 px-3 font-mono text-stone-600 whitespace-nowrap">{yoga.orb}</td>
                    <td className="py-2 px-3 text-stone-700 leading-relaxed min-w-[240px]">{yoga.verdict}</td>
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

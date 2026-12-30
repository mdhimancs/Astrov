import React, { useState } from 'react';
import { PlanetPosition } from '../types';
import { calculateNandiNadiSuite, NandiNadiSuite } from '../vedicMath';

interface NandiNadiSectionProps {
  planets: PlanetPosition[];
  seekerName: string;
}

export function NandiNadiSection({ planets }: NandiNadiSectionProps) {
  const [activeTab, setActiveTab] = useState<'trines' | 'jeeva' | 'karma' | 'knots'>('trines');

  const nadiSuite: NandiNadiSuite = React.useMemo(() => {
    return calculateNandiNadiSuite(planets);
  }, [planets]);

  return (
    <section className="space-y-5 text-stone-800">
      <div>
        <h3 className="font-vedic font-bold text-[18px] text-stone-950">
          Nandi Nadi Astrology
        </h3>
        <p className="text-[13px] text-stone-600 mt-0.5">
          South Indian Nadi system reading Jeeva Karaka (Guru), Karma Karaka (Shani), and Directional Trines.
        </p>
      </div>

      {/* Folder-style tab switcher */}
      <div className="flex items-end gap-1.5 border-b border-stone-300 overflow-x-auto scrollbar-none">
        {[
          { id: 'trines', label: '4 Directional Trines' },
          { id: 'jeeva', label: 'Jeeva Karaka (Jupiter)' },
          { id: 'karma', label: 'Karma Karaka (Saturn)' },
          { id: 'knots', label: 'Rahu-Ketu Karmic Knots' },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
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

      {/* 1. 4 Directional Trines */}
      {activeTab === 'trines' && (
        <div className="space-y-3">
          <p className="text-[13.5px] text-stone-700 leading-relaxed">
            Planets located in trinal houses (1-5-9, 2-6-10, 3-7-11, 4-8-12) share the same cosmic direction and act as direct conjunctions.
          </p>
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Direction</th>
                  <th className="py-2 px-3">Trinal Houses</th>
                  <th className="py-2 px-3">Grahas in Alignment</th>
                  <th className="py-2 px-3">Significance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {nadiSuite.directionalTrines.map((dt) => (
                  <tr key={dt.direction} className="hover:bg-stone-50/70">
                    <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">{dt.direction}</td>
                    <td className="py-2 px-3 font-mono text-stone-700 whitespace-nowrap">H{dt.houses.join(', H')}</td>
                    <td className="py-2 px-3 font-medium text-[#7A1C24]">
                      {dt.planets.length > 0 ? dt.planets.join(', ') : 'No direct occupants'}
                    </td>
                    <td className="py-2 px-3 text-stone-700 leading-relaxed min-w-[240px]">{dt.significance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. Jeeva Karaka (Guru) */}
      {activeTab === 'jeeva' && (
        <div className="space-y-3 text-[13.5px] text-stone-700 leading-relaxed">
          <p className="font-semibold text-stone-950">
            Guru in House {nadiSuite.jeevaKaraka.house} ({nadiSuite.jeevaKaraka.rasiName}) — Life Force &amp; Moral Path
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Planets in Trine with Guru:</strong>{' '}
              {nadiSuite.jeevaKaraka.connectedPlanets.length > 0
                ? nadiSuite.jeevaKaraka.connectedPlanets.join(', ')
                : 'Independent placement (Self-Guided Soul)'}
            </li>
            <li>
              <strong>Nadi Progression Rounds:</strong> Jupiter traverses 12 signs in 12 years; ages 12, 24, 36, 48, 60, and 72 mark major spiritual and life resets.
            </li>
            <li>
              <strong>Jeeva Karaka Synthesis:</strong> {nadiSuite.jeevaKaraka.lifePathReading}
            </li>
          </ul>
        </div>
      )}

      {/* 3. Karma Karaka (Shani) */}
      {activeTab === 'karma' && (
        <div className="space-y-3 text-[13.5px] text-stone-700 leading-relaxed">
          <p className="font-semibold text-stone-950">
            Shani in House {nadiSuite.karmaKaraka.house} ({nadiSuite.karmaKaraka.rasiName}) — Livelihood &amp; Past Debts
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Planets Influencing Career (Trine with Saturn):</strong>{' '}
              {nadiSuite.karmaKaraka.connectedPlanets.length > 0
                ? nadiSuite.karmaKaraka.connectedPlanets.join(', ')
                : 'Independent craftsman (Solo perseverance)'}
            </li>
            <li>
              <strong>Saturn 30-Year Great Cycle:</strong> Saturn&apos;s transit establishes professional maturity around age 30 and legacy mastery near age 60.
            </li>
            <li>
              <strong>Karma Karaka Vocation Verdict:</strong> {nadiSuite.karmaKaraka.careerKarmaReading}
            </li>
          </ul>
        </div>
      )}

      {/* 4. Rahu-Ketu Karmic Knots */}
      {activeTab === 'knots' && (
        <div className="space-y-3 text-[13.5px] text-stone-700 leading-relaxed">
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Ketu (Mastery &amp; Mukti Point):</strong> {nadiSuite.karmicKnots.pastLifeDebts}
            </li>
            <li>
              <strong>Rahu (Destiny Frontier &amp; Karma Horizon):</strong> {nadiSuite.karmicKnots.spiritualLiberationPath}
            </li>
          </ul>
        </div>
      )}
    </section>
  );
}

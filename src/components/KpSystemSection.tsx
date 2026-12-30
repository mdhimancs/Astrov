import React, { useState } from 'react';
import { PlanetPosition } from '../types';
import { calculateKpChartSuite, KpChartSuite } from '../vedicMath';

interface KpSystemSectionProps {
  lagnaRasi: number;
  lagnaDeg?: number;
  planets: PlanetPosition[];
  seekerName: string;
}

export function KpSystemSection({
  lagnaRasi,
  lagnaDeg = 15,
  planets,
}: KpSystemSectionProps) {
  const [activeSubTab, setActiveSubTab] = useState<'promises' | 'cusps' | 'planets' | 'ruling'>('promises');

  const kpSuite: KpChartSuite = React.useMemo(() => {
    return calculateKpChartSuite(lagnaRasi, lagnaDeg, planets);
  }, [lagnaRasi, lagnaDeg, planets]);

  return (
    <section className="space-y-5 text-stone-800">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h3 className="font-vedic font-bold text-[18px] text-stone-950">
            KP System (Krishnamurti Padhdhati)
          </h3>
          <p className="text-[13px] text-stone-600 mt-0.5">
            Stellar event precision using Cuspal Sub-Lords (CSL) and 249 sub-divisions.
          </p>
        </div>
        <span className="text-[12.5px] font-medium text-[#9E2A33] shrink-0">
          KP Ayanamsha: {kpSuite.ayanamshaValue.toFixed(2)}°
        </span>
      </div>

      {/* Folder-style tab switcher */}
      <div className="flex items-end gap-1.5 border-b border-stone-300 overflow-x-auto scrollbar-none">
        {[
          { id: 'promises', label: 'Event Promises' },
          { id: 'cusps', label: '12 Cusp Sub-Lords' },
          { id: 'planets', label: 'Planet Sub-Lords' },
          { id: 'ruling', label: 'Ruling Planets (RP)' },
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

      {/* 1. Event Promises */}
      {activeSubTab === 'promises' && (
        <div className="overflow-x-auto border border-stone-200 rounded-lg">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <th className="py-2 px-3">Life Domain</th>
                <th className="py-2 px-3">Cusp &amp; Sub-Lord</th>
                <th className="py-2 px-3">Signifies Bhavas</th>
                <th className="py-2 px-3">Verdict</th>
                <th className="py-2 px-3">KP Interpretation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {kpSuite.eventPromises.map((item, idx) => (
                <tr key={idx} className="hover:bg-stone-50/70">
                  <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">
                    {item.category}
                  </td>
                  <td className="py-2 px-3 text-stone-700 whitespace-nowrap">
                    Cusp {item.cuspEvaluated} ({item.cuspSubLord})
                  </td>
                  <td className="py-2 px-3 font-mono text-stone-700 whitespace-nowrap">
                    {item.connectingHouses.join(', ')}
                  </td>
                  <td className="py-2 px-3 font-semibold whitespace-nowrap">
                    <span className={item.verdict === 'Highly Favorable' ? 'text-emerald-800' : 'text-[#9E2A33]'}>
                      {item.verdict}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-stone-700 leading-relaxed min-w-[260px]">
                    {item.explanation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 2. 12 Cusp Sub-Lords Table */}
      {activeSubTab === 'cusps' && (
        <div className="overflow-x-auto border border-stone-200 rounded-lg">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <th className="py-2 px-3">Cusp</th>
                <th className="py-2 px-3">Rasi</th>
                <th className="py-2 px-3">Longitude</th>
                <th className="py-2 px-3">Sign Lord</th>
                <th className="py-2 px-3">Star Lord</th>
                <th className="py-2 px-3">Sub-Lord (CSL)</th>
                <th className="py-2 px-3">Sub-Sub</th>
                <th className="py-2 px-3">Resident Grahas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {kpSuite.cusps.map((c) => (
                <tr key={c.houseNumber} className="hover:bg-stone-50/70">
                  <td className="py-2 px-3 font-semibold font-mono text-stone-900">H{c.houseNumber}</td>
                  <td className="py-2 px-3 text-stone-800">{c.rasiName}</td>
                  <td className="py-2 px-3 font-mono text-stone-600">{c.degree}° {c.minute}&apos;</td>
                  <td className="py-2 px-3 text-stone-700">{c.signLord}</td>
                  <td className="py-2 px-3 text-stone-700">{c.starLord}</td>
                  <td className="py-2 px-3 font-bold text-[#7A1C24]">{c.subLord}</td>
                  <td className="py-2 px-3 text-stone-500">{c.subSubLord}</td>
                  <td className="py-2 px-3 text-stone-700">
                    {c.significators.length > 0 ? c.significators.join(', ') : 'Vacant'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 3. Planet Sub-Lords Table */}
      {activeSubTab === 'planets' && (
        <div className="overflow-x-auto border border-stone-200 rounded-lg">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <th className="py-2 px-3">Graha</th>
                <th className="py-2 px-3">Rasi</th>
                <th className="py-2 px-3">Degree</th>
                <th className="py-2 px-3">House</th>
                <th className="py-2 px-3">Star Lord</th>
                <th className="py-2 px-3">Sub-Lord</th>
                <th className="py-2 px-3">Sub-Sub</th>
                <th className="py-2 px-3">Signified Bhavas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {kpSuite.planets.map((p) => (
                <tr key={p.planet} className="hover:bg-stone-50/70">
                  <td className="py-2 px-3 font-semibold text-stone-900">
                    {p.planet} ({p.englishName})
                  </td>
                  <td className="py-2 px-3 text-stone-800">{p.rasiName}</td>
                  <td className="py-2 px-3 font-mono text-stone-600">{p.degree}° {p.minute}&apos;</td>
                  <td className="py-2 px-3 font-mono text-stone-800">H{p.house}</td>
                  <td className="py-2 px-3 text-stone-700">{p.starLord}</td>
                  <td className="py-2 px-3 font-bold text-[#7A1C24]">{p.subLord}</td>
                  <td className="py-2 px-3 text-stone-500">{p.subSubLord}</td>
                  <td className="py-2 px-3 font-mono text-stone-800">
                    {p.signifiesHouses.map((h) => `H${h}`).join(', ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 4. Ruling Planets */}
      {activeSubTab === 'ruling' && (
        <div className="space-y-4">
          <p className="text-[13.5px] text-stone-700 leading-relaxed">
            In KP stellar methodology, Ruling Planets (RP) operate at the moment of inquiry or birth and act as filters to confirm event occurrence and timing accuracy.
          </p>
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Day Lord</th>
                  <th className="py-2 px-3">Moon Sign Lord</th>
                  <th className="py-2 px-3">Moon Star Lord</th>
                  <th className="py-2 px-3">Lagna Sign Lord</th>
                  <th className="py-2 px-3">Lagna Star Lord</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-stone-900">{kpSuite.rulingPlanets.dayLord}</td>
                  <td className="py-2.5 px-3 font-semibold text-stone-900">{kpSuite.rulingPlanets.moonSignLord}</td>
                  <td className="py-2.5 px-3 font-semibold text-[#7A1C24]">{kpSuite.rulingPlanets.moonStarLord}</td>
                  <td className="py-2.5 px-3 font-semibold text-stone-900">{kpSuite.rulingPlanets.lagnaSignLord}</td>
                  <td className="py-2.5 px-3 font-semibold text-emerald-900">{kpSuite.rulingPlanets.lagnaStarLord}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

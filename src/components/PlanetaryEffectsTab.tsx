import React, { useState, useMemo } from 'react';
import { UserProfile, PlanetPosition, HouseInfo } from '../types';
import { GRAHA_EFFECTS_DATA, GrahaDetail, GrahaHouseEffect } from '../data/planetaryEffectsData';
import { VEDIC_RASIS } from '../data';

interface PlanetaryEffectsTabProps {
  activeProfile?: UserProfile;
  profiles?: UserProfile[];
  natalPlanets?: PlanetPosition[];
  natalHouses?: HouseInfo[];
  lagnaRasi?: number;
  onNavigateToBirthCharts?: () => void;
  onNavigateToDasha?: () => void;
  onNavigateToUpay?: () => void;
}

const HOUSE_NAMES: Record<number, string> = {
  1: 'Self & Vitality',
  2: 'Wealth & Speech',
  3: 'Courage & Siblings',
  4: 'Home & Mother',
  5: 'Intellect & Children',
  6: 'Health & Service',
  7: 'Marriage & Partners',
  8: 'Longevity & Occult',
  9: 'Fortune & Dharma',
  10: 'Career & Status',
  11: 'Gains & Network',
  12: 'Moksha & Foreign',
};

const GRAHA_ORDER = ['Surya', 'Chandra', 'Mangal', 'Budha', 'Guru', 'Shukra', 'Shani', 'Rahu', 'Ketu'];

export function PlanetaryEffectsTab({
  activeProfile,
  natalPlanets = [],
  lagnaRasi = 1,
}: PlanetaryEffectsTabProps) {
  const [viewMode, setViewMode] = useState<'chart' | 'guide' | 'dignity'>('chart');
  const [selectedPlanetKey, setSelectedPlanetKey] = useState<string>('Surya');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const lagnaRasiInfo = VEDIC_RASIS[lagnaRasi - 1] || VEDIC_RASIS[0];

  const chartRows = useMemo(() => {
    const items: Array<{
      planet: PlanetPosition;
      detail: GrahaDetail;
      effect: GrahaHouseEffect;
    }> = [];

    natalPlanets.forEach((p) => {
      if (p.name === 'Lagna') return;
      const detail = GRAHA_EFFECTS_DATA[p.name];
      if (!detail) return;
      const hNum = p.house || 1;
      const effect = detail.houseEffects[hNum] || {
        title: `${detail.hindiName} in House ${hNum}`,
        description: `Activates House ${hNum} (${HOUSE_NAMES[hNum] || ''}) significations.`,
        positiveEffects: ['Brings focus to this life area'],
        challengingEffects: ['Requires steady balance'],
        vedicRemedy: detail.beejMantra,
      };
      items.push({ planet: p, detail, effect });
    });

    return items;
  }, [natalPlanets]);

  const activeGuideGraha = GRAHA_EFFECTS_DATA[selectedPlanetKey] || GRAHA_EFFECTS_DATA.Surya;
  const activePlacement = natalPlanets.find((p) => p.name === selectedPlanetKey);

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-4">
      {/* Minimal Header & 3-Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
        <div>
          <h2 className="font-vedic font-bold text-stone-900">
            Planetary Effects
          </h2>
          <p className="text-stone-600 text-[12.5px]">
            {activeProfile?.name || 'Seeker'} · Lagna: <strong>{lagnaRasiInfo.sanskritName} ({lagnaRasiInfo.englishName})</strong>
          </p>
        </div>

        <div className="flex items-end gap-1">
          {[
            { id: 'chart', label: 'Your 9 Planets' },
            { id: 'guide', label: '12-House Guide' },
            { id: 'dignity', label: 'Attributes' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setViewMode(tab.id as 'chart' | 'guide' | 'dignity')}
              className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                viewMode === tab.id
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* VIEW 1: YOUR CHART'S 9 PLANETS (Single Clean Table + Expandable Row) */}
      {viewMode === 'chart' && (
        <div className="overflow-x-auto rounded-lg border border-stone-200">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#FAF8F5] border-b border-stone-200">
              <tr>
                <th className="px-3 py-2">Planet</th>
                <th className="px-3 py-2">House &amp; Sign</th>
                <th className="px-3 py-2">Dignity</th>
                <th className="px-3 py-2">Key Effect</th>
                <th className="px-3 py-2">Remedy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {chartRows.map(({ planet, detail, effect }) => {
                const isOpen = expandedRow === planet.name;
                return (
                  <React.Fragment key={planet.name}>
                    <tr
                      onClick={() => setExpandedRow(isOpen ? null : planet.name)}
                      className={`cursor-pointer transition-colors ${
                        isOpen ? 'bg-[#FFF1EE]' : 'hover:bg-[#FFF8F6]'
                      }`}
                    >
                      <td className="px-3 py-2.5 font-semibold text-stone-900 whitespace-nowrap">
                        {detail.symbol} {planet.name}
                        {planet.isRetrograde ? ' (R)' : ''}
                      </td>
                      <td className="px-3 py-2.5 text-stone-700 whitespace-nowrap">
                        H{planet.house} · {planet.rasiName} {planet.degree}°
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap font-medium text-stone-800">
                        {planet.dignity || 'Neutral'}
                      </td>
                      <td className="px-3 py-2.5 text-stone-800">
                        {effect.description}
                      </td>
                      <td className="px-3 py-2.5 text-stone-700">
                        {effect.vedicRemedy}
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-[#FFFBF7]">
                        <td colSpan={5} className="px-4 py-3">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-stone-800">
                            <div>
                              <strong className="text-emerald-800 block mb-1">Strengths</strong>
                              <ul className="list-disc pl-4 space-y-0.5">
                                {effect.positiveEffects.map((item, idx) => (
                                  <li key={idx}>{item}</li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <strong className="text-rose-800 block mb-1">Cautions</strong>
                              <ul className="list-disc pl-4 space-y-0.5">
                                {effect.challengingEffects.map((item, idx) => (
                                  <li key={idx}>{item}</li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <strong className="text-[#9E2A33] block mb-1">Beej Mantra &amp; Details</strong>
                              <p>{detail.beejMantra}</p>
                              <p className="text-stone-600 mt-1">
                                Nakshatra: {planet.nakshatra || '—'} · Aspect: {detail.aspectHouses}
                              </p>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* VIEW 2: 12-HOUSE GUIDE (Planet Dropdown + Single Clean 12-Row Table) */}
      {viewMode === 'guide' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <label htmlFor="graha-guide-select" className="font-semibold text-stone-700">
                Select Planet:
              </label>
              <select
                id="graha-guide-select"
                value={selectedPlanetKey}
                onChange={(e) => setSelectedPlanetKey(e.target.value)}
                className="bg-white border border-stone-300 rounded-md px-3 py-1.5 font-semibold text-stone-900 cursor-pointer"
              >
                {GRAHA_ORDER.filter((k) => GRAHA_EFFECTS_DATA[k]).map((key) => {
                  const g = GRAHA_EFFECTS_DATA[key];
                  return (
                    <option key={key} value={key}>
                      {g.symbol} {g.id} ({g.englishName})
                    </option>
                  );
                })}
              </select>
            </div>
            {activePlacement && (
              <span className="text-stone-700">
                In your chart: <strong className="text-[#9E2A33]">House {activePlacement.house} ({activePlacement.rasiName})</strong>
              </span>
            )}
          </div>

          <div className="overflow-x-auto rounded-lg border border-stone-200">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#FAF8F5] border-b border-stone-200">
                <tr>
                  <th className="px-3 py-2">House</th>
                  <th className="px-3 py-2">Focus</th>
                  <th className="px-3 py-2">Effect</th>
                  <th className="px-3 py-2">Remedy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((hNum) => {
                  const eff = activeGuideGraha.houseEffects[hNum];
                  const isYou = activePlacement?.house === hNum;
                  return (
                    <tr
                      key={hNum}
                      className={isYou ? 'bg-[#FFF1EE]' : 'hover:bg-[#FFF8F6]'}
                    >
                      <td className="px-3 py-2.5 font-semibold text-stone-900 whitespace-nowrap">
                        H{hNum} {isYou ? '★' : ''}
                      </td>
                      <td className="px-3 py-2.5 text-stone-700 whitespace-nowrap">
                        {HOUSE_NAMES[hNum]}
                      </td>
                      <td className="px-3 py-2.5 text-stone-800">
                        {eff?.description || '—'}
                      </td>
                      <td className="px-3 py-2.5 text-stone-700">
                        {eff?.vedicRemedy || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 3: PLANET ATTRIBUTES & DIGNITIES (Single Reference Table) */}
      {viewMode === 'dignity' && (
        <div className="overflow-x-auto rounded-lg border border-stone-200">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#FAF8F5] border-b border-stone-200">
              <tr>
                <th className="px-3 py-2">Planet</th>
                <th className="px-3 py-2">Nature</th>
                <th className="px-3 py-2">Own Signs</th>
                <th className="px-3 py-2">Exalted</th>
                <th className="px-3 py-2">Debilitated</th>
                <th className="px-3 py-2">Gemstone</th>
                <th className="px-3 py-2">Direction</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {GRAHA_ORDER.filter((k) => GRAHA_EFFECTS_DATA[k]).map((key) => {
                const g = GRAHA_EFFECTS_DATA[key];
                return (
                  <tr key={key} className="hover:bg-stone-50">
                    <td className="px-3 py-2.5 font-semibold text-stone-900 whitespace-nowrap">
                      {g.symbol} {g.id} ({g.englishName})
                    </td>
                    <td className="px-3 py-2.5 text-stone-700 whitespace-nowrap">{g.nature}</td>
                    <td className="px-3 py-2.5 text-stone-800">{g.ownSigns.join(', ')}</td>
                    <td className="px-3 py-2.5 text-emerald-800 font-medium">{g.exaltationSign}</td>
                    <td className="px-3 py-2.5 text-rose-800 font-medium">{g.debilitationSign}</td>
                    <td className="px-3 py-2.5 text-stone-700">{g.gemstone}</td>
                    <td className="px-3 py-2.5 text-stone-700 whitespace-nowrap">{g.direction}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

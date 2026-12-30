import React, { useState, useMemo } from 'react';
import {
  HouseInfo,
  PlanetPosition,
  NatalYoga,
  AshtakavargaPoints,
  UserProfile,
  GrahaName,
} from '../types';
import { NorthIndianChart } from './NorthIndianChart';
import { SouthIndianChart } from './SouthIndianChart';
import { CelestialSkyMapWheel } from './CelestialSkyMapWheel';
import { VEDIC_RASIS } from '../data';
import {
  VargaCode,
  VARGA_CHART_INFO,
  calculateVargaPosition,
  calculateJaiminiKarakas,
  calculateArudhaLagnas,
} from '../vedicMath';

interface DivisionalChartsTabProps {
  natalHouses: HouseInfo[];
  natalPlanets: PlanetPosition[];
  yogas: NatalYoga[];
  ashtakavarga: AshtakavargaPoints[];
  lagnaRasi: number;
  activeProfile?: UserProfile;
}

const ALL_VARGAS: VargaCode[] = [
  'D1', 'D9', 'D10', 'D2', 'D3', 'D4', 'D7', 'D12', 'D16', 'D20', 'D24', 'D27', 'D30', 'D60',
];

const GRAHA_DIGNITY_RULES: Record<
  GrahaName,
  {
    exalted: number;
    debilitated: number;
    ownSigns: number[];
    moolatrikona: number;
    friends: GrahaName[];
    enemies: GrahaName[];
  }
> = {
  Surya: { exalted: 1, debilitated: 7, ownSigns: [5], moolatrikona: 5, friends: ['Chandra', 'Mangal', 'Guru'], enemies: ['Shukra', 'Shani', 'Rahu', 'Ketu'] },
  Chandra: { exalted: 2, debilitated: 8, ownSigns: [4], moolatrikona: 2, friends: ['Surya', 'Budha'], enemies: ['Rahu', 'Ketu'] },
  Mangal: { exalted: 10, debilitated: 4, ownSigns: [1, 8], moolatrikona: 1, friends: ['Surya', 'Chandra', 'Guru'], enemies: ['Budha', 'Rahu'] },
  Budha: { exalted: 6, debilitated: 12, ownSigns: [3, 6], moolatrikona: 6, friends: ['Surya', 'Shukra'], enemies: ['Chandra'] },
  Guru: { exalted: 4, debilitated: 10, ownSigns: [9, 12], moolatrikona: 9, friends: ['Surya', 'Chandra', 'Mangal'], enemies: ['Budha', 'Shukra'] },
  Shukra: { exalted: 12, debilitated: 6, ownSigns: [2, 7], moolatrikona: 7, friends: ['Budha', 'Shani'], enemies: ['Surya', 'Chandra'] },
  Shani: { exalted: 7, debilitated: 1, ownSigns: [10, 11], moolatrikona: 11, friends: ['Budha', 'Shukra'], enemies: ['Surya', 'Chandra', 'Mangal'] },
  Rahu: { exalted: 2, debilitated: 8, ownSigns: [11], moolatrikona: 3, friends: ['Shukra', 'Shani'], enemies: ['Surya', 'Chandra', 'Mangal'] },
  Ketu: { exalted: 8, debilitated: 2, ownSigns: [8], moolatrikona: 9, friends: ['Mangal', 'Guru'], enemies: ['Surya', 'Chandra', 'Shukra'] },
  Lagna: { exalted: 0, debilitated: 0, ownSigns: [], moolatrikona: 0, friends: [], enemies: [] },
};

function getGrahaDignity(planet: GrahaName, rasiNumber: number) {
  if (planet === 'Lagna') return { label: 'Ascendant', tone: 'neutral' as const };
  const rule = GRAHA_DIGNITY_RULES[planet];
  if (!rule) return { label: 'Neutral', tone: 'neutral' as const };
  if (rasiNumber === rule.exalted) return { label: 'Exalted', tone: 'exalted' as const };
  if (rasiNumber === rule.debilitated) return { label: 'Debilitated', tone: 'debilitated' as const };
  if (rasiNumber === rule.moolatrikona) return { label: 'Moolatrikona', tone: 'own' as const };
  if (rule.ownSigns.includes(rasiNumber)) return { label: 'Own Sign', tone: 'own' as const };
  const lord = VEDIC_RASIS[rasiNumber - 1]?.lord;
  if (lord && rule.friends.includes(lord)) return { label: 'Friendly', tone: 'friend' as const };
  if (lord && rule.enemies.includes(lord)) return { label: 'Enemy', tone: 'enemy' as const };
  return { label: 'Neutral', tone: 'neutral' as const };
}

export function DivisionalChartsTab({
  natalHouses,
  natalPlanets,
  ashtakavarga,
  lagnaRasi,
  activeProfile,
}: DivisionalChartsTabProps) {
  const [section, setSection] = useState<'varga' | 'jaimini' | 'ashtakavarga'>('varga');
  const [selectedVarga, setSelectedVarga] = useState<VargaCode>('D9');
  const [chartLayout, setChartLayout] = useState<'north' | 'south' | 'wheel'>('north');

  const jaiminiKarakas = useMemo(() => calculateJaiminiKarakas(natalPlanets), [natalPlanets]);
  const { arudhaLagnaRasi, upapadaLagnaRasi } = useMemo(
    () => calculateArudhaLagnas(lagnaRasi, natalPlanets),
    [lagnaRasi, natalPlanets]
  );

  const karakamshaLagna = useMemo(() => {
    const ak = jaiminiKarakas[0];
    const akPlanet = ak ? natalPlanets.find((p) => p.name === ak.planet) : undefined;
    if (!akPlanet) return lagnaRasi;
    const deg = akPlanet.totalDeg ?? (akPlanet.rasiNumber - 1) * 30 + akPlanet.degree + akPlanet.minute / 60;
    return calculateVargaPosition(deg, 'D9').rasiNumber;
  }, [jaiminiKarakas, natalPlanets, lagnaRasi]);

  const pakaLagnaRasi = useMemo(() => {
    const lagnaLord = VEDIC_RASIS[lagnaRasi - 1]?.lord;
    const lordPlanet = natalPlanets.find((p) => p.name === lagnaLord);
    return lordPlanet ? lordPlanet.rasiNumber : lagnaRasi;
  }, [lagnaRasi, natalPlanets]);

  const currentVargaHouses = useMemo<HouseInfo[]>(() => {
    if (selectedVarga === 'D1') return natalHouses;

    const lagnaPlanet = natalPlanets.find((p) => p.name === 'Lagna');
    const lagnaTotalDeg = lagnaPlanet?.totalDeg ?? (lagnaRasi - 1) * 30 + 15;
    const vargaLagnaRasi = calculateVargaPosition(lagnaTotalDeg, selectedVarga).rasiNumber;

    return Array.from({ length: 12 }, (_, idx) => {
      const h = idx + 1;
      const rasiNumber = ((vargaLagnaRasi - 1 + idx) % 12) + 1;
      const rasiData = VEDIC_RASIS[rasiNumber - 1];
      const planetsInRasi = natalPlanets
        .filter((p) => p.name !== 'Lagna')
        .map((p) => {
          const pDeg = p.totalDeg ?? (p.rasiNumber - 1) * 30 + p.degree + p.minute / 60;
          const pos = calculateVargaPosition(pDeg, selectedVarga);
          return { planet: p, pos };
        })
        .filter((item) => item.pos.rasiNumber === rasiNumber)
        .map((item) => ({
          ...item.planet,
          rasiNumber,
          rasiName: item.pos.rasiName,
          house: h,
        }));

      return {
        houseNumber: h,
        rasiNumber,
        rasiName: rasiData.sanskritName,
        signLord: rasiData.lord,
        planets: planetsInRasi,
        significance: '',
        karaka: '',
        vedicName: '',
      };
    });
  }, [selectedVarga, natalHouses, natalPlanets, lagnaRasi]);

  const vargaInfo = VARGA_CHART_INFO[selectedVarga] || VARGA_CHART_INFO.D1;

  const placements = useMemo(() => {
    return natalPlanets
      .filter((p) => p.name !== 'Lagna')
      .map((p) => {
        const pDeg = p.totalDeg ?? (p.rasiNumber - 1) * 30 + p.degree + p.minute / 60;
        const vPos = calculateVargaPosition(pDeg, selectedVarga);
        const houseObj = currentVargaHouses.find((h) => h.planets.some((pl) => pl.name === p.name));
        return {
          planet: p.name,
          rasiName: vPos.rasiName,
          rasiNumber: vPos.rasiNumber,
          house: houseObj?.houseNumber || 1,
          dignity: getGrahaDignity(p.name, vPos.rasiNumber),
          isVargottama: selectedVarga === 'D9' && vPos.rasiNumber === p.rasiNumber,
        };
      });
  }, [natalPlanets, selectedVarga, currentVargaHouses]);

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-4">
      {/* Minimal Header & 3-Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
        <div>
          <h2 className="font-vedic font-bold text-stone-900">
            Divisional Charts
          </h2>
          <p className="text-stone-600 text-[12.5px]">
            {activeProfile?.name || 'Seeker'} · Lagna: <strong>{VEDIC_RASIS[lagnaRasi - 1]?.sanskritName}</strong>
          </p>
        </div>

        <div className="flex items-end gap-1">
          {[
            { id: 'varga', label: 'Varga Charts' },
            { id: 'jaimini', label: 'Jaimini' },
            { id: 'ashtakavarga', label: 'Ashtakavarga' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id as 'varga' | 'jaimini' | 'ashtakavarga')}
              className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                section === tab.id
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: VARGA CHART + PLACEMENTS TABLE */}
      {section === 'varga' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="varga-select" className="font-semibold text-stone-700">
                Chart:
              </label>
              <select
                id="varga-select"
                value={selectedVarga}
                onChange={(e) => setSelectedVarga(e.target.value as VargaCode)}
                className="bg-white border border-stone-300 rounded-md px-3 py-1.5 font-semibold text-stone-900 cursor-pointer"
              >
                {ALL_VARGAS.map((code) => {
                  const meta = VARGA_CHART_INFO[code];
                  return (
                    <option key={code} value={code}>
                      {code} — {meta.name} ({meta.focus})
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="flex items-end gap-1">
              {[
                { id: 'north', label: 'North' },
                { id: 'south', label: 'South' },
                { id: 'wheel', label: '360° Wheel' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setChartLayout(opt.id as 'north' | 'south' | 'wheel')}
                  className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    chartLayout === opt.id
                      ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                      : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className={chartLayout === 'wheel' ? 'lg:col-span-12' : 'lg:col-span-6'}>
              {chartLayout === 'north' ? (
                <NorthIndianChart
                  houses={currentVargaHouses}
                  title={`${selectedVarga} ${vargaInfo.name}`}
                  subtitle={vargaInfo.focus}
                />
              ) : chartLayout === 'south' ? (
                <SouthIndianChart
                  houses={currentVargaHouses}
                  title={`${selectedVarga} ${vargaInfo.name}`}
                  subtitle={vargaInfo.focus}
                />
              ) : (
                <CelestialSkyMapWheel
                  livePlanets={natalPlanets}
                  natalPlanets={natalPlanets}
                  lagnaRasi={lagnaRasi}
                  seekerName=""
                  locationName={activeProfile?.place || 'Observation Point'}
                />
              )}
            </div>

            <div className={chartLayout === 'wheel' ? 'lg:col-span-12' : 'lg:col-span-6'}>
              <div className="overflow-x-auto rounded-lg border border-stone-200">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[#FAF8F5] border-b border-stone-200">
                    <tr>
                      <th className="px-3 py-2">Planet</th>
                      <th className="px-3 py-2">Sign</th>
                      <th className="px-3 py-2">House</th>
                      <th className="px-3 py-2">Dignity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {placements.map((pos) => (
                      <tr key={pos.planet} className="hover:bg-stone-50">
                        <td className="px-3 py-2.5 font-semibold text-stone-900">
                          {pos.planet}
                          {pos.isVargottama ? ' (Vargottama)' : ''}
                        </td>
                        <td className="px-3 py-2.5 text-stone-700">
                          {pos.rasiName} ({pos.rasiNumber})
                        </td>
                        <td className="px-3 py-2.5 font-medium text-stone-800">
                          H{pos.house}
                        </td>
                        <td
                          className={`px-3 py-2.5 font-medium ${
                            pos.dignity.tone === 'exalted'
                              ? 'text-emerald-800'
                              : pos.dignity.tone === 'debilitated'
                              ? 'text-rose-800'
                              : pos.dignity.tone === 'own'
                              ? 'text-[#9E2A33]'
                              : 'text-stone-700'
                          }`}
                        >
                          {pos.dignity.label}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-stone-600 mt-2">{vargaInfo.significance}.</p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: JAIMINI (2 Clean Tables) */}
      {section === 'jaimini' && (
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-lg border border-stone-200">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#FAF8F5] border-b border-stone-200">
                <tr>
                  <th className="px-3 py-2">Special Lagna</th>
                  <th className="px-3 py-2">Sign</th>
                  <th className="px-3 py-2">Meaning</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {[
                  { name: 'Arudha Lagna (AL)', rasi: arudhaLagnaRasi, meaning: 'Public image, status, and worldly manifestation' },
                  { name: 'Upapada Lagna (UL)', rasi: upapadaLagnaRasi, meaning: 'Marriage endurance and life partner' },
                  { name: 'Karakamsha (KL)', rasi: karakamshaLagna, meaning: 'Soul purpose, Ishta Devata, and core talent' },
                  { name: 'Paka Lagna', rasi: pakaLagnaRasi, meaning: 'Intelligence, vitality, and life decisions' },
                ].map((item) => (
                  <tr key={item.name} className="hover:bg-stone-50">
                    <td className="px-3 py-2.5 font-semibold text-stone-900">{item.name}</td>
                    <td className="px-3 py-2.5 font-medium text-[#9E2A33]">
                      {VEDIC_RASIS[item.rasi - 1]?.sanskritName} ({item.rasi})
                    </td>
                    <td className="px-3 py-2.5 text-stone-700">{item.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto rounded-lg border border-stone-200">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#FAF8F5] border-b border-stone-200">
                <tr>
                  <th className="px-3 py-2">Karaka Role</th>
                  <th className="px-3 py-2">Planet</th>
                  <th className="px-3 py-2 text-right">Degree</th>
                  <th className="px-3 py-2">Significance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {jaiminiKarakas.map((k) => (
                  <tr key={k.karaka} className="hover:bg-stone-50">
                    <td className="px-3 py-2.5 font-semibold text-stone-900">
                      {k.karaka} ({k.sanskritName})
                    </td>
                    <td className="px-3 py-2.5 font-medium text-stone-800">{k.planet}</td>
                    <td className="px-3 py-2.5 text-right font-medium text-stone-800">{k.degreeInSign}°</td>
                    <td className="px-3 py-2.5 text-stone-700">{k.significance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 3: ASHTAKAVARGA (Single Clean Matrix Table) */}
      {section === 'ashtakavarga' && (
        <div className="overflow-x-auto rounded-lg border border-stone-200">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#FAF8F5] border-b border-stone-200">
              <tr>
                <th className="px-3 py-2">Planet</th>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((h) => (
                  <th key={h} className="px-2 py-2 text-center">H{h}</th>
                ))}
                <th className="px-3 py-2 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {ashtakavarga.map((row) => (
                <tr key={row.planet} className="hover:bg-stone-50">
                  <td className="px-3 py-2.5 font-semibold text-stone-900 whitespace-nowrap">
                    {row.planet}
                  </td>
                  {row.points.map((pt, idx) => (
                    <td
                      key={idx}
                      className={`px-2 py-2.5 text-center font-semibold ${
                        pt >= 5
                          ? 'text-emerald-800 bg-emerald-50/60'
                          : pt <= 2
                          ? 'text-rose-800 bg-rose-50/50'
                          : 'text-stone-800'
                      }`}
                    >
                      {pt}
                    </td>
                  ))}
                  <td className="px-3 py-2.5 text-right font-bold text-stone-950">
                    {row.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

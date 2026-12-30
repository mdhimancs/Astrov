import React, { useState, useMemo } from 'react';
import { UserProfile, GrahaName } from '../types';
import { calculatePlanetaryPositions, AyanamshaSystem, PLANET_INFO } from '../vedicMath';
import { VEDIC_RASIS } from '../data';

interface RealPlanetPositionsTabProps {
  activeProfile?: UserProfile;
  profiles?: UserProfile[];
}

export function RealPlanetPositionsTab({
  activeProfile,
  profiles = [],
}: RealPlanetPositionsTabProps) {
  const [dataSource, setDataSource] = useState<'live' | 'natal'>('live');
  const [ayanamshaSystem, setAyanamshaSystem] = useState<AyanamshaSystem>('Lahiri');
  const [selectedGrahaFilter, setSelectedGrahaFilter] = useState<string>('All');

  // Compute positions
  const targetDate = dataSource === 'live' ? new Date() : new Date(`${activeProfile?.birthDate || '1990-01-01'}T${activeProfile?.birthTime || '12:00'}:00`);
  const lat = activeProfile?.latitude || 28.6139;
  const lng = activeProfile?.longitude || 77.2090;

  const calcResult = useMemo(() => {
    return calculatePlanetaryPositions(targetDate, lat, lng, ayanamshaSystem);
  }, [targetDate, lat, lng, ayanamshaSystem]);

  const planets = calcResult?.planets || [];
  const lagnaRasi = calcResult?.lagnaRasi || 1;
  const lagnaDeg = calcResult?.lagnaDeg || 0;

  const filteredPlanets = planets.filter((p) => {
    if (selectedGrahaFilter === 'All') return true;
    return p?.name === selectedGrahaFilter;
  });

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-5 text-stone-800">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-200">
        <div>
          <h2 className="font-vedic font-bold text-stone-950 text-[18px]">
            Planetary Positions &amp; Nakshatras
          </h2>
          <p className="text-[13px] text-stone-600">
            Sidereal longitudes, Nakshatra Padas, and KP Sub-Lords ({ayanamshaSystem} Ayanamsha · {targetDate.toLocaleString()})
          </p>
        </div>

        <div className="flex items-center gap-2 text-[12px]">
          <label htmlFor="graha-filter" className="font-medium text-stone-700">Graha:</label>
          <select
            id="graha-filter"
            value={selectedGrahaFilter}
            onChange={(e) => setSelectedGrahaFilter(e.target.value)}
            className="bg-white border border-stone-300 rounded-md px-2.5 py-1 text-[12.5px] text-stone-900 font-medium focus:outline-none focus:border-[#D46B62] cursor-pointer"
          >
            <option value="All">All Grahas &amp; Ascendant</option>
            {planets.map((p) => (
              <option key={p?.name} value={p?.name}>
                {p?.name} ({PLANET_INFO[p?.name as GrahaName]?.english || p?.name})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Folder-style Source Tabs */}
      <div className="flex items-end gap-1 border-b border-stone-300 overflow-x-auto">
        <button
          type="button"
          onClick={() => setDataSource('live')}
          className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            dataSource === 'live'
              ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
              : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
          }`}
        >
          Live Sky (Now)
        </button>
        <button
          type="button"
          onClick={() => setDataSource('natal')}
          className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            dataSource === 'natal'
              ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
              : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
          }`}
        >
          Natal ({activeProfile?.name || 'Seeker'})
        </button>
      </div>

      {/* Main Planets Table */}
      <div className="overflow-x-auto border border-stone-200 rounded-lg">
        <table className="w-full text-left text-[13px] border-collapse">
          <thead>
            <tr className="bg-[#FAF8F5] text-stone-700 border-b border-stone-200 font-semibold">
              <th className="py-2 px-3">Graha / Body</th>
              <th className="py-2 px-3">Sidereal Longitude</th>
              <th className="py-2 px-3">Zodiac Sign (Rasi)</th>
              <th className="py-2 px-3">Nakshatra &amp; Pada</th>
              <th className="py-2 px-3">Nak. Lord</th>
              <th className="py-2 px-3">KP Sub-Lord</th>
              <th className="py-2 px-3">House</th>
              <th className="py-2 px-3 text-right">Motion</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {filteredPlanets.map((p) => {
              const totalDeg = Number(p?.longitude || 0);
              const rasiIdx = Math.floor(totalDeg / 30);
              const rasiObj = VEDIC_RASIS[rasiIdx % 12];
              const degInSign = totalDeg % 30;
              const degInt = Math.floor(degInSign);
              const minInt = Math.floor((degInSign - degInt) * 60);
              const secInt = Math.floor(((degInSign - degInt) * 60 - minInt) * 60);

              const isRetro = Boolean(p?.isRetrograde);
              const isLagna = p?.name === 'Lagna';
              const planetKey = p?.name as GrahaName;

              return (
                <tr key={p?.name} className="hover:bg-stone-50">
                  <td className="py-2.5 px-3 font-medium text-stone-950">
                    {PLANET_INFO[planetKey]?.symbol || ''}{' '}
                    <strong>{p?.name || 'Planet'}</strong>{' '}
                    <span className="text-stone-500 text-[12px]">
                      ({PLANET_INFO[planetKey]?.english || (isLagna ? 'Ascendant' : '')})
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-stone-800">
                    {totalDeg.toFixed(2)}°
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-medium text-stone-900">
                      {rasiObj?.sanskritName || 'Sign'}
                    </span>{' '}
                    <span className="text-stone-500 font-mono text-[12px]">
                      ({degInt}° {minInt}&apos; {secInt}&quot;)
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-medium text-stone-900">{p?.nakshatra || 'Ashwini'}</span>{' '}
                    <span className="text-stone-600 text-[12px]">
                      (Pada {p?.pada || 1} · {Number(p?.nakshatraPercentage || 0).toFixed(1)}%)
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-stone-800">{p?.nakshatraLord || 'Ketu'}</td>
                  <td className="py-2.5 px-3 font-medium text-stone-900">{p?.subLord || 'Guru'}</td>
                  <td className="py-2.5 px-3 font-medium text-stone-900">H{p?.house || 1}</td>
                  <td className="py-2.5 px-3 text-right font-medium">
                    {isLagna ? 'Ascendant' : isRetro ? 'Vakri (R)' : 'Direct'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Plain Calculation Notes */}
      <section className="space-y-1.5 pt-2 border-t border-stone-100 text-[13px] text-stone-700 leading-relaxed">
        <h3 className="font-vedic font-bold text-stone-950 text-[14.5px]">
          Reference Notes
        </h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>
            <strong className="text-stone-900">Nakshatra Padas (108 Quarters):</strong> Each of the 27 Nakshatras spans 13°20&apos;, divided into 4 Padas of 3°20&apos; aligned with Navamsha signs.
          </li>
          <li>
            <strong className="text-stone-900">KP Sub-Lord System:</strong> Divides every Nakshatra proportionally by Vimshottari Dasha years to refine event timing.
          </li>
          <li>
            <strong className="text-stone-900">Chitra Paksha Ayanamsha:</strong> Sidereal longitudes calculated relative to fixed star Spica (~24.25° offset from tropical zodiac).
          </li>
        </ul>
      </section>
    </div>
  );
}

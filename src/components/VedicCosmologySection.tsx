import React, { useState } from 'react';
import { PlanetPosition } from '../types';
import { calculateVedicCosmologySuite, VedicCosmologySuite } from '../vedicMath';

interface VedicCosmologySectionProps {
  natalMoonRasi: number;
  natalMoonDeg?: number;
  natalNakshatra: string;
  planets: PlanetPosition[];
  seekerName: string;
}

export function VedicCosmologySection({
  natalMoonRasi,
  natalMoonDeg = 15,
  natalNakshatra,
  planets,
}: VedicCosmologySectionProps) {
  const [activeTab, setActiveTab] = useState<'elements' | 'nakshatras' | 'sarvatobhadra'>('elements');

  const cosmologySuite: VedicCosmologySuite = React.useMemo(() => {
    return calculateVedicCosmologySuite(
      natalMoonRasi,
      natalMoonDeg,
      natalNakshatra,
      planets
    );
  }, [natalMoonRasi, natalMoonDeg, natalNakshatra, planets]);

  return (
    <section className="space-y-5 text-stone-800">
      <div>
        <h3 className="font-vedic font-bold text-[18px] text-stone-950">
          Vedic Cosmology &amp; Sarvatobhadra Chakra
        </h3>
        <p className="text-[13px] text-stone-600 mt-0.5">
          Pancha Mahabhuta elemental distribution, 6 Sensitive Vedha Nakshatras, and the 28-Star Sarvatobhadra Sphere.
        </p>
      </div>

      {/* Folder-style tab switcher */}
      <div className="flex items-end gap-1.5 border-b border-stone-300 overflow-x-auto scrollbar-none">
        {[
          { id: 'elements', label: 'Pancha Mahabhutas (Elements)' },
          { id: 'nakshatras', label: '6 Vedha Nakshatras' },
          { id: 'sarvatobhadra', label: 'Sarvatobhadra & Kalachakra' },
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

      {/* 1. Pancha Mahabhutas */}
      {activeTab === 'elements' && (
        <div className="space-y-3">
          <p className="text-[13.5px] text-stone-700 leading-relaxed">
            The fundamental cosmic elements (Tatvas) shaping your mind-body constitution and temperament.
          </p>
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Element (Tatva)</th>
                  <th className="py-2 px-3">Share</th>
                  <th className="py-2 px-3">Grahas in Element</th>
                  <th className="py-2 px-3">Constitutional Reading</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {cosmologySuite.panchaMahabhutas.map((em) => (
                  <tr key={em.element} className="hover:bg-stone-50/70">
                    <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">{em.element}</td>
                    <td className="py-2 px-3 font-mono font-semibold text-[#9E2A33] whitespace-nowrap">{em.percentage}%</td>
                    <td className="py-2 px-3 text-stone-800">
                      {em.planetsInElement.length > 0 ? em.planetsInElement.join(', ') : 'None'}
                    </td>
                    <td className="py-2 px-3 text-stone-700 leading-relaxed min-w-[240px]">{em.diagnosis}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. 6 Sensitive Vedha Nakshatras */}
      {activeTab === 'nakshatras' && (
        <div className="space-y-3">
          <p className="text-[13.5px] text-stone-700 leading-relaxed">
            Special sensitive constellations (Pancha Shaka Vedha) measured from Birth Star {natalNakshatra}.
          </p>
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Category</th>
                  <th className="py-2 px-3">Star #</th>
                  <th className="py-2 px-3">Nakshatra</th>
                  <th className="py-2 px-3">Ruling Lord</th>
                  <th className="py-2 px-3">Cosmology Verdict</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {cosmologySuite.specialNakshatras.map((sn) => (
                  <tr key={sn.category} className="hover:bg-stone-50/70">
                    <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">{sn.category}</td>
                    <td className="py-2 px-3 font-mono text-stone-700 whitespace-nowrap">#{sn.nakshatraNumber}</td>
                    <td className="py-2 px-3 font-medium text-[#7A1C24] whitespace-nowrap">{sn.nakshatraName}</td>
                    <td className="py-2 px-3 text-stone-700 whitespace-nowrap">{sn.rulingLord}</td>
                    <td className="py-2 px-3 text-stone-700 leading-relaxed min-w-[240px]">
                      {sn.celestialCosmologyVerdict}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Sarvatobhadra & Kalachakra */}
      {activeTab === 'sarvatobhadra' && (
        <div className="space-y-3 text-[13.5px] text-stone-700 leading-relaxed">
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Abhijit Intercalary Constellation:</strong>{' '}
              <span className="font-mono text-stone-900">{cosmologySuite.sarvatobhadraCoordinates.abhijitNakshatraSpan}</span>.
              In classical 28-nakshatra Sarvatobhadra cosmology, Abhijit (Vega) signifies sovereign victory and celestial protection.
            </li>
            <li>
              <strong>Precession of Equinoxes (Ayanamsha Shift):</strong>{' '}
              <span className="font-mono text-stone-900">{cosmologySuite.sarvatobhadraCoordinates.equinoxPrecessionRate}</span>.
              Current Chitra Paksha (Lahiri) Ayanamsha calibration stands at{' '}
              {cosmologySuite.sarvatobhadraCoordinates.chitraPakshaAyanamshaNow}, reconciling physical constellations with tropical seasons.
            </li>
            <li>
              <strong>Cosmic Kalachakra:</strong> The Great Vedic Yuga Cycle spans{' '}
              <strong>{cosmologySuite.sarvatobhadraCoordinates.cosmicKalachakraCycle}</strong>, harmonizing individual human breath with solar-system cycles.
            </li>
          </ul>
        </div>
      )}
    </section>
  );
}

import React, { useState } from 'react';
import { PlanetPosition } from '../types';
import { calculateJaiminiSuite, JaiminiSuite } from '../vedicMath';

interface JaiminiSectionProps {
  lagnaRasi: number;
  planets: PlanetPosition[];
  seekerName: string;
}

export function JaiminiSection({
  lagnaRasi,
  planets,
  seekerName,
}: JaiminiSectionProps) {
  const [activeSubView, setActiveSubView] = useState<'karakas' | 'karakamsha' | 'arudhas' | 'drishti'>('karakas');

  const jaiminiSuite: JaiminiSuite = React.useMemo(() => {
    return calculateJaiminiSuite(lagnaRasi, planets);
  }, [lagnaRasi, planets]);

  return (
    <div className="space-y-5 text-stone-800">
      <div className="border-b border-stone-200 pb-3">
        <h3 className="font-vedic font-bold text-stone-950 text-[17px]">
          Maharishi Jaimini Sutras — Chara Karakas &amp; Arudha Padas ({seekerName})
        </h3>
        <p className="text-[13px] text-stone-600">
          Atmakaraka (AK), Karakamsha Lagna, Arudha Lagna (AL), Upapada (UL), and Rasi Drishti.
        </p>
      </div>

      <div className="flex items-end gap-1.5 border-b border-stone-300 overflow-x-auto scrollbar-none">
        {[
          { id: 'karakas', label: '7 Chara Karakas' },
          { id: 'karakamsha', label: 'Karakamsha & Soul' },
          { id: 'arudhas', label: 'Arudha Padas (AL/UL)' },
          { id: 'drishti', label: 'Rasi Drishti' },
        ].map((tab) => {
          const isActive = activeSubView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubView(tab.id as any)}
              className={`px-3 py-1.5 rounded-t-lg rounded-b-none border -mb-px text-[12.5px] font-vedic transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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

      {activeSubView === 'karakas' && (
        <div className="space-y-2.5">
          <p className="text-[13px] text-stone-600">
            Atmakaraka (King of Chart): <strong>{jaiminiSuite.atmakaraka.planet}</strong> ({jaiminiSuite.atmakaraka.degreeInSign}°)
          </p>
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="px-3.5 py-2">#</th>
                  <th className="px-3.5 py-2">Chara Karaka</th>
                  <th className="px-3.5 py-2">Graha</th>
                  <th className="px-3.5 py-2">Degree</th>
                  <th className="px-3.5 py-2">Significance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {jaiminiSuite.karakas.map((k, idx) => (
                  <tr key={k.karaka}>
                    <td className="px-3.5 py-2 font-mono">{idx + 1}</td>
                    <td className="px-3.5 py-2 font-bold whitespace-nowrap">
                      {k.karaka} ({k.sanskritName})
                    </td>
                    <td className="px-3.5 py-2 font-semibold whitespace-nowrap">{k.planet}</td>
                    <td className="px-3.5 py-2 font-mono whitespace-nowrap">{k.degreeInSign}°</td>
                    <td className="px-3.5 py-2">{k.significance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubView === 'karakamsha' && (
        <div className="space-y-3 text-[13.5px] text-stone-700 leading-relaxed">
          <p>
            <strong>Karakamsha Lagna (KL):</strong> {jaiminiSuite.karakamshaRasiName} (Sign {jaiminiSuite.karakamshaRasi}) •{' '}
            <strong>Ishta Devata:</strong> {jaiminiSuite.karakamshaDeity}
          </p>
          <p>
            <strong>Atmakaraka Soul Purpose:</strong> Your Atmakaraka is <strong>{jaiminiSuite.atmakaraka.planet}</strong>; its Navamsha sign establishes Karakamsha Lagna and core soul mastery.
          </p>
          <p>
            <strong>Ishta Devata (12th from Karakamsha):</strong> Guided by {jaiminiSuite.karakamshaDeity}, daily prayers and meditation support inner clarity and moksha.
          </p>
          <p>
            <strong>Jaimini Soul Verdict:</strong> {jaiminiSuite.soulDestinyReading}
          </p>
        </div>
      )}

      {activeSubView === 'arudhas' && (
        <div className="overflow-x-auto border border-stone-200 rounded-lg">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <th className="px-3.5 py-2">Arudha Pada</th>
                <th className="px-3.5 py-2">Sign</th>
                <th className="px-3.5 py-2">Manifestation Domain</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              <tr>
                <td className="px-3.5 py-2 font-bold whitespace-nowrap">Arudha Lagna (AL)</td>
                <td className="px-3.5 py-2 font-semibold whitespace-nowrap">{jaiminiSuite.arudhaLagnaName}</td>
                <td className="px-3.5 py-2">Public image, social standing, and perceived stature.</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-bold whitespace-nowrap">Upapada Lagna (UL)</td>
                <td className="px-3.5 py-2 font-semibold whitespace-nowrap">{jaiminiSuite.upapadaLagnaName}</td>
                <td className="px-3.5 py-2">Spouse nature, family background, and marital bond durability.</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-bold whitespace-nowrap">Rajyapada (A10)</td>
                <td className="px-3.5 py-2 font-semibold whitespace-nowrap">{jaiminiSuite.rajyapadaName}</td>
                <td className="px-3.5 py-2">Professional authority, public projects, and executive honors.</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {activeSubView === 'drishti' && (
        <div className="overflow-x-auto border border-stone-200 rounded-lg">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <th className="px-3.5 py-2">Sign #</th>
                <th className="px-3.5 py-2">Rasi Sign</th>
                <th className="px-3.5 py-2">Jaimini Sign Aspects (Rasi Drishti)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {jaiminiSuite.rasiDrishtiMatrix.map((item) => (
                <tr key={item.sign}>
                  <td className="px-3.5 py-2 font-mono">{item.signNumber}</td>
                  <td className="px-3.5 py-2 font-bold whitespace-nowrap">{item.sign}</td>
                  <td className="px-3.5 py-2">{item.aspectsSigns.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { BhriguLalKitabSummary } from '../types';

interface BhriguLalKitabSectionProps {
  data: BhriguLalKitabSummary;
  seekerName: string;
  forcedView?: 'both' | 'bhrigu' | 'lalkitab';
}

export function BhriguLalKitabSection({
  data,
  seekerName,
  forcedView,
}: BhriguLalKitabSectionProps) {
  const [internalView, setInternalView] = useState<'both' | 'bhrigu' | 'lalkitab'>('both');
  const activeView = forcedView || internalView;

  return (
    <div className="space-y-5 text-stone-800">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-3">
        <div>
          <h3 className="font-vedic font-bold text-stone-950 text-[17px]">
            {activeView === 'bhrigu'
              ? 'Maharishi Bhrigu Samhita Interpretation'
              : activeView === 'lalkitab'
              ? 'Lal Kitab (Red Book) Interpretation & Upay'
              : 'Bhrigu Samhita & Lal Kitab Interpretation'}{' '}
            ({seekerName})
          </h3>
        </div>

        {!forcedView && (
          <div className="flex items-end gap-1 border-b border-stone-300">
            {[
              { id: 'both', label: 'Both Treatises' },
              { id: 'bhrigu', label: 'Bhrigu Samhita' },
              { id: 'lalkitab', label: 'Lal Kitab' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setInternalView(tab.id as any)}
                className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeView === tab.id
                    ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                    : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 1. Bhrigu Samhita */}
      {(activeView === 'both' || activeView === 'bhrigu') && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="font-vedic font-bold text-stone-950 text-[15px]">
              Maharishi Bhrigu Samhita (Nadi &amp; Karmic Blueprint)
            </h4>
            <span className="text-[12.5px] font-semibold text-stone-600">
              Bhrigu Bindu: {data.bhriguBindu.degree}°{data.bhriguBindu.minute}&apos; {data.bhriguBindu.rasiName} (House {data.bhriguBindu.houseFromLagna})
            </span>
          </div>

          <div className="space-y-2 text-[13.5px] text-stone-700 leading-relaxed">
            <p>
              <strong>Purva-Janma Samskara &amp; Soul Destiny:</strong> {data.karmicBlueprint}
            </p>
            <p>
              <strong>Bhrigu Bindu (Rahu–Moon Midpoint):</strong> {data.bhriguBindu.interpretation}
            </p>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="px-3.5 py-2">Age</th>
                  <th className="px-3.5 py-2">Planet</th>
                  <th className="px-3.5 py-2">House</th>
                  <th className="px-3.5 py-2">Bhagyodaya Milestone</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {data.bhagyodayaAges.map((item) => (
                  <tr key={item.age}>
                    <td className="px-3.5 py-2 font-bold whitespace-nowrap">Year {item.age}</td>
                    <td className="px-3.5 py-2 font-semibold whitespace-nowrap">{item.planet}</td>
                    <td className="px-3.5 py-2 whitespace-nowrap">H{item.house}</td>
                    <td className="px-3.5 py-2">{item.milestone}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 2. Lal Kitab */}
      {(activeView === 'both' || activeView === 'lalkitab') && (
        <section className="space-y-4">
          <h4 className="font-vedic font-bold text-stone-950 text-[15px]">
            Lal Kitab (Red Book) Rina &amp; Khana Analysis
          </h4>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="px-3.5 py-2">Rina (Karmic Debt)</th>
                  <th className="px-3.5 py-2">Status</th>
                  <th className="px-3.5 py-2">Indication</th>
                  <th className="px-3.5 py-2">Upay (Remedy)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {data.lalKitabRina.map((rina) => (
                  <tr key={rina.name}>
                    <td className="px-3.5 py-2 font-bold whitespace-nowrap">{rina.name}</td>
                    <td className="px-3.5 py-2 whitespace-nowrap font-semibold">{rina.status}</td>
                    <td className="px-3.5 py-2">{rina.reason}</td>
                    <td className="px-3.5 py-2 text-stone-700">{rina.upay}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="px-3.5 py-2">Graha</th>
                  <th className="px-3.5 py-2">Khana</th>
                  <th className="px-3.5 py-2">Pakka Ghar</th>
                  <th className="px-3.5 py-2">State</th>
                  <th className="px-3.5 py-2">Lal Kitab Phal</th>
                  <th className="px-3.5 py-2">Lal Kitab Upay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {data.lalKitabPlanetPlacements.map((item) => (
                  <tr key={item.planet}>
                    <td className="px-3.5 py-2 font-bold whitespace-nowrap">{item.planet}</td>
                    <td className="px-3.5 py-2 whitespace-nowrap">Khana {item.khana}</td>
                    <td className="px-3.5 py-2 whitespace-nowrap">{item.pakkaGhar}</td>
                    <td className="px-3.5 py-2 whitespace-nowrap">{item.status}</td>
                    <td className="px-3.5 py-2">{item.effect}</td>
                    <td className="px-3.5 py-2 text-stone-700">{item.remedy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

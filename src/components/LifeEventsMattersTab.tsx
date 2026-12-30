import React, { useState, useMemo } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { UserProfile, PlanetPosition, HouseInfo } from '../types';
import { LifeAspectProbabilitySection } from './LifeAspectProbabilitySection';
import { NorthIndianLifeAspectsTab } from './NorthIndianLifeAspectsTab';
import { computeLifeAspectProbabilities } from '../utils/lifeAspectAnalysisAndGuidance';
import { VEDIC_RASIS } from '../data';

interface LifeEventsMattersTabProps {
  activeProfile?: UserProfile;
  profiles: UserProfile[];
  natalPlanets: PlanetPosition[];
  natalHouses: HouseInfo[];
  lagnaRasi: number;
  onNavigateToGuidance?: () => void;
  onNavigateToMonthly?: () => void;
  onNavigateToDasha?: () => void;
  onNavigateToNorthIndianLife?: () => void;
}

export function LifeEventsMattersTab({
  activeProfile,
  profiles,
  natalPlanets,
  natalHouses,
  lagnaRasi,
  onNavigateToGuidance,
  onNavigateToMonthly,
  onNavigateToDasha,
  onNavigateToNorthIndianLife,
}: LifeEventsMattersTabProps) {
  const [viewMode, setViewMode] = useState<'north_indian_all' | 'event_probabilities'>('north_indian_all');
  const seekerName = activeProfile?.name || 'Seeker';
  const ascendantSign = VEDIC_RASIS[lagnaRasi - 1]?.sanskritName || 'Mesha';

  const aspects = useMemo(() => {
    return computeLifeAspectProbabilities(natalPlanets, natalHouses, lagnaRasi);
  }, [natalPlanets, natalHouses, lagnaRasi]);

  const snapshotRows = [
    { label: 'Business Acumen', item: aspects.find((a) => a.id === 'business'), fallbackPct: 74, fallbackNote: 'High' },
    { label: 'Home Acquisition', item: aspects.find((a) => a.id === 'home'), fallbackPct: 82, fallbackNote: 'High' },
    { label: 'Progeny Blessing', item: aspects.find((a) => a.id === 'kids_progeny'), fallbackPct: 78, fallbackNote: 'Santan Yoga' },
    { label: 'Marriage Harmony', item: aspects.find((a) => a.id === 'marriage_time'), fallbackPct: 70, fallbackNote: 'Favorable' },
    { label: 'Govt Job Authority', item: aspects.find((a) => a.id === 'governance_private_job'), fallbackPct: 62, fallbackNote: 'Moderate' },
    { label: 'Foreign Relocation', item: aspects.find((a) => a.id === 'foreign_settlement'), fallbackPct: 65, fallbackNote: 'Videsh Vasa' },
  ];

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-5 text-stone-800">
      {/* Minimal Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="font-vedic font-bold text-[18px] text-stone-950">
            Life Events &amp; Matters Analysis
          </h1>
          <p className="text-[13px] text-stone-600 mt-0.5">
            Parashari &amp; Jaimini bhava probabilities for {seekerName} (Lagna: {ascendantSign}, Born: {activeProfile?.birthDate || 'N/A'}).
          </p>
        </div>

        {onNavigateToGuidance && (
          <button
            type="button"
            onClick={onNavigateToGuidance}
            className="self-start md:self-auto px-3 py-1.5 rounded-lg bg-[#FFE6E0] hover:bg-[#FFD6CE] text-[#7A1C24] border border-[#DF8A7E] font-semibold text-[12.5px] flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
          >
            <span>Personalized Guidance</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Snapshot Summary Table */}
      <div className="overflow-x-auto border border-stone-200 rounded-lg">
        <table className="w-full text-left text-[13px] border-collapse">
          <thead>
            <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
              {snapshotRows.map((row) => (
                <th key={row.label} className="py-2 px-3 whitespace-nowrap">
                  {row.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white">
            <tr>
              {snapshotRows.map((row) => (
                <td key={row.label} className="py-2.5 px-3 whitespace-nowrap">
                  <span className="font-bold text-stone-950 text-[14px]">
                    {row.item?.probability ?? row.fallbackPct}%
                  </span>
                  <span className="block text-[11.5px] text-stone-500">
                    {row.label === 'Marriage Harmony'
                      ? row.item?.timingWindow.split(':')[1]?.trim() || row.fallbackNote
                      : row.item?.probabilityTier || row.fallbackNote}
                  </span>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Folder-Style View Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-stone-300">
        <div className="flex items-end gap-1 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setViewMode('north_indian_all')}
            className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              viewMode === 'north_indian_all'
                ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
            }`}
          >
            North Indian 12-Bhava Spectrum
          </button>

          <button
            type="button"
            onClick={() => setViewMode('event_probabilities')}
            className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              viewMode === 'event_probabilities'
                ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
            }`}
          >
            Karmic Life Probabilities (20 Domains)
          </button>
        </div>

        {onNavigateToNorthIndianLife && (
          <button
            type="button"
            onClick={onNavigateToNorthIndianLife}
            className="text-[12px] font-semibold text-[#9E2A33] hover:underline flex items-center gap-0.5 pb-1.5 cursor-pointer"
          >
            <span>Open Dedicated Tab</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {viewMode === 'north_indian_all' ? (
        <NorthIndianLifeAspectsTab
          activeProfile={activeProfile}
          profiles={profiles}
          natalPlanets={natalPlanets}
          natalHouses={natalHouses}
          lagnaRasi={lagnaRasi}
          onNavigateToGuidance={onNavigateToGuidance}
          onNavigateToMonthly={onNavigateToMonthly}
          onNavigateToDasha={onNavigateToDasha}
        />
      ) : (
        <LifeAspectProbabilitySection
          natalPlanets={natalPlanets}
          natalHouses={natalHouses}
          lagnaRasi={lagnaRasi}
          userName={seekerName}
        />
      )}

      {/* Plain Classical Methodology Footer */}
      <section className="pt-3 border-t border-stone-200 space-y-2.5">
        <h3 className="font-vedic font-bold text-[15px] text-stone-950">
          Classical Methodology &amp; Shastric Grounding
        </h3>
        <p className="text-[13.5px] text-stone-700 leading-relaxed">
          Probabilities synthesize three Jyotish pillars: <strong>Bhava Adhipati Strength</strong> (house lords in Kendra, Trikona, or Dusthana),{' '}
          <strong>Naisargika Karakatva</strong> (Budha for trade, Mangal for land, Shukra for marriage/vehicles, Guru for children, Surya for authority), and{' '}
          <strong>Special Parashari Yogas</strong> timed via Mahadashas and Gochar transits.
        </p>

        {(onNavigateToMonthly || onNavigateToDasha) && (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[12.5px]">
            {onNavigateToMonthly && (
              <button
                type="button"
                onClick={onNavigateToMonthly}
                className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-medium cursor-pointer flex items-center gap-1"
              >
                <span>12-Month Forecast</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
            {onNavigateToDasha && (
              <button
                type="button"
                onClick={onNavigateToDasha}
                className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-medium cursor-pointer flex items-center gap-1"
              >
                <span>Vimshottari Dasha Sequence</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { PlanetPosition, HouseInfo } from '../types';
import { computeLifeAspectProbabilities } from '../utils/lifeAspectAnalysisAndGuidance';

interface LifeAspectProbabilitySectionProps {
  natalPlanets: PlanetPosition[];
  natalHouses: HouseInfo[];
  lagnaRasi: number;
  userName?: string;
}

export function LifeAspectProbabilitySection({
  natalPlanets,
  natalHouses,
  lagnaRasi,
}: LifeAspectProbabilitySectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedItemId, setExpandedItemId] = useState<string | null>('business');

  const aspectItems = useMemo(() => {
    return computeLifeAspectProbabilities(natalPlanets, natalHouses, lagnaRasi);
  }, [natalPlanets, natalHouses, lagnaRasi]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'all') return aspectItems;
    if (selectedCategory === 'career_jobs') {
      return aspectItems.filter((i) =>
        [
          'job_change_new_job',
          'job_promotion',
          'career_transfer',
          'workplace_difficulties',
          'favour_from_seniors',
          'governance_private_job',
        ].includes(i.id)
      );
    }
    if (selectedCategory === 'business_enterprise') {
      return aspectItems.filter((i) =>
        ['business_start_inception', 'business', 'sudden_windfall', 'name_and_fame'].includes(i.id)
      );
    }
    if (selectedCategory === 'love_relationships') {
      return aspectItems.filter((i) =>
        ['love_life_romance', 'marriage_time', 'extra_marital_affairs'].includes(i.id)
      );
    }
    if (selectedCategory === 'home_property') {
      return aspectItems.filter((i) =>
        ['property_purchase', 'property_sale', 'home', 'luxury_vehicles'].includes(i.id)
      );
    }
    if (selectedCategory === 'progeny') {
      return aspectItems.filter((i) => ['kids_progeny'].includes(i.id));
    }
    if (selectedCategory === 'foreign_vitality') {
      return aspectItems.filter((i) => ['foreign_settlement', 'health_vitality'].includes(i.id));
    }
    if (selectedCategory === 'legal_karmic') {
      return aspectItems.filter((i) =>
        ['workplace_difficulties', 'legal_disputes', 'extra_marital_affairs'].includes(i.id)
      );
    }
    return aspectItems;
  }, [aspectItems, selectedCategory]);

  const getTierTextStyle = (tier: string) => {
    if (tier.startsWith('Very High') || tier.startsWith('High')) return 'text-emerald-800';
    if (tier.startsWith('Moderate')) return 'text-[#9E2A33]';
    if (tier.startsWith('Guarded')) return 'text-rose-800';
    return 'text-stone-700';
  };

  return (
    <section className="space-y-4">
      <div>
        <h3 className="font-vedic font-bold text-[16px] text-stone-950">
          Karmic Event Probabilities ({aspectItems.length} Domains)
        </h3>
        <p className="text-[13px] text-stone-600 mt-0.5">
          Select a category or click any row to inspect governing houses, yogas, timing windows, and remedies.
        </p>
      </div>

      {/* Folder-style category tabs */}
      <div className="flex items-end gap-1.5 border-b border-stone-300 overflow-x-auto scrollbar-none">
        {[
          { id: 'all', label: `All (${aspectItems.length})` },
          { id: 'career_jobs', label: 'Jobs & Promotion' },
          { id: 'business_enterprise', label: 'Business & Windfall' },
          { id: 'love_relationships', label: 'Love & Marriage' },
          { id: 'home_property', label: 'Home & Vehicles' },
          { id: 'progeny', label: 'Progeny' },
          { id: 'foreign_vitality', label: 'Foreign & Vitality' },
          { id: 'legal_karmic', label: 'Legal & Risks' },
        ].map((tab) => {
          const isActive = selectedCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedCategory(tab.id)}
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

      {/* Flat Expandable Table */}
      <div className="overflow-x-auto border border-stone-200 rounded-lg">
        <table className="w-full text-left text-[13px] border-collapse">
          <thead>
            <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
              <th className="py-2 px-3">Life Domain</th>
              <th className="py-2 px-3">Score</th>
              <th className="py-2 px-3">Tier</th>
              <th className="py-2 px-3">Summary Verdict</th>
              <th className="py-2 px-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 bg-white">
            {filteredItems.map((item) => {
              const isExpanded = expandedItemId === item.id;
              return (
                <React.Fragment key={item.id}>
                  <tr
                    onClick={() => setExpandedItemId(isExpanded ? null : item.id)}
                    className={`cursor-pointer transition-colors ${
                      isExpanded ? 'bg-[#FFF1EE]' : 'hover:bg-[#FFF8F6]'
                    }`}
                  >
                    <td className="py-2.5 px-3 font-semibold text-stone-950 whitespace-nowrap">
                      {item.title}
                      <span className="block text-[11px] font-normal text-stone-500">
                        {item.sanskritTitle}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-stone-900 whitespace-nowrap">
                      {item.probability}%
                    </td>
                    <td className={`py-2.5 px-3 font-semibold whitespace-nowrap ${getTierTextStyle(item.probabilityTier)}`}>
                      {item.probabilityTier.split('(')[0].trim()}
                    </td>
                    <td className="py-2.5 px-3 text-stone-700 min-w-[240px]">
                      {item.verdict}
                    </td>
                    <td className="py-2.5 px-3 text-right whitespace-nowrap text-[#9E2A33] font-semibold">
                      <span className="inline-flex items-center gap-1">
                        {isExpanded ? 'Hide' : 'Read'}
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </span>
                    </td>
                  </tr>

                  {isExpanded && (
                    <tr className="bg-[#FAF8F5]">
                      <td colSpan={5} className="px-4 py-3.5 text-[13px] text-stone-700 leading-relaxed space-y-2 border-t border-stone-200">
                        <ul className="list-disc pl-5 space-y-1.5">
                          <li>
                            <strong>Governing Bhavas &amp; Karakas:</strong> Houses {item.governingHouses.join(', ')} • Planets: {item.keyPlanets.join(', ')}
                          </li>
                          <li>
                            <strong>Sub-Metrics:</strong>{' '}
                            {item.metrics.map((m) => `${m.label}: ${m.value}`).join(' • ')}
                          </li>
                          <li>
                            <strong>Classical Yogas:</strong> {item.yogasDetected.join('; ')}
                          </li>
                          <li>
                            <strong>Timing Window:</strong> {item.timingWindow}
                          </li>
                          <li>
                            <strong>Parashari Synthesis:</strong> {item.detailedAnalysis}
                          </li>
                          <li>
                            <strong>Protective Measures (Upay):</strong> {item.protectiveMeasures}
                          </li>
                        </ul>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

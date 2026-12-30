import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { UserProfile, PlanetPosition, HouseInfo } from '../types';
import { PersonalizedGuidanceSection } from './PersonalizedGuidanceSection';
import { ConciseLifeReadingCard } from './ConciseLifeReadingCard';
import { computePersonalizedLifeGuidance } from '../utils/lifeAspectAnalysisAndGuidance';
import { generateConciseLifeReading } from '../utils/conciseLifeReading';
import { VEDIC_RASIS } from '../data';

interface PersonalizedGuidanceTabProps {
  activeProfile?: UserProfile;
  profiles: UserProfile[];
  natalPlanets: PlanetPosition[];
  natalHouses: HouseInfo[];
  lagnaRasi: number;
  onNavigateToLifeEvents?: () => void;
  onNavigateToUpay?: () => void;
  onNavigateToBirthCharts?: () => void;
}

export function PersonalizedGuidanceTab({
  activeProfile,
  natalPlanets,
  natalHouses,
  lagnaRasi,
  onNavigateToLifeEvents,
  onNavigateToUpay,
  onNavigateToBirthCharts,
}: PersonalizedGuidanceTabProps) {
  const [activeSubView, setActiveSubView] = useState<'life-reading' | 'strategic-roadmap'>('life-reading');
  const seekerName = activeProfile?.name || 'Seeker';
  const ascendantSign = VEDIC_RASIS[lagnaRasi - 1]?.sanskritName || 'Mesha';

  const guidance = useMemo(() => {
    return computePersonalizedLifeGuidance(natalPlanets, natalHouses, lagnaRasi);
  }, [natalPlanets, natalHouses, lagnaRasi]);

  const conciseReading = useMemo(() => {
    if (natalPlanets.length === 0) return null;
    return generateConciseLifeReading(natalPlanets, natalHouses, lagnaRasi, seekerName);
  }, [natalPlanets, natalHouses, lagnaRasi, seekerName]);

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-5 text-stone-800">
      {/* Minimal Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 border-b border-stone-200 pb-3">
        <div>
          <h1 className="font-vedic font-bold text-[18px] text-stone-950">
            Concise Life Reading &amp; Strategic Blueprint
          </h1>
          <p className="text-[13px] text-stone-600 mt-0.5">
            Holistic life synthesis, 7 destiny pillars, education, vocation, and wealth roadmap ({ascendantSign} Lagna).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-end gap-1">
            <button
              type="button"
              onClick={() => setActiveSubView('life-reading')}
              className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none cursor-pointer transition-colors ${
                activeSubView === 'life-reading'
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] font-medium'
              }`}
            >
              Concise Life Reading
            </button>
            <button
              type="button"
              onClick={() => setActiveSubView('strategic-roadmap')}
              className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none cursor-pointer transition-colors ${
                activeSubView === 'strategic-roadmap'
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] font-medium'
              }`}
            >
              Strategic Roadmap
            </button>
          </div>

          {onNavigateToLifeEvents && (
            <button
              type="button"
              onClick={onNavigateToLifeEvents}
              className="px-3 py-1 rounded-lg bg-[#FFE6E0] hover:bg-[#FFD6CE] text-[#7A1C24] border border-[#DF8A7E] font-semibold text-[12.5px] flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
            >
              <span>Life Events &amp; Matters</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {activeSubView === 'life-reading' && conciseReading && (
        <ConciseLifeReadingCard
          reading={conciseReading}
          onNavigateToLifeEvents={onNavigateToLifeEvents}
          onNavigateToUpay={onNavigateToUpay}
        />
      )}

      {activeSubView === 'strategic-roadmap' && (
        <div className="space-y-6">

      {/* Flat Snapshot Table */}
      <div className="overflow-x-auto border border-stone-200 rounded-lg">
        <table className="w-full text-left text-[13px] border-collapse">
          <thead>
            <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
              <th className="py-2 px-3">Recommended Study</th>
              <th className="py-2 px-3">Career Archetype</th>
              <th className="py-2 px-3">Settlement Verdict</th>
              <th className="py-2 px-3">Wealth Multiplier</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            <tr>
              <td className="py-2.5 px-3">
                <span className="font-semibold text-stone-950 block">
                  {guidance.education.recommendedStream.split('(')[0].trim()}
                </span>
                <span className="text-[12px] text-stone-500">
                  Exam Success: {guidance.education.examSuccessProbability}%
                </span>
              </td>
              <td className="py-2.5 px-3">
                <span className="font-semibold text-stone-950 block">
                  {guidance.occupation.careerArchetype}
                </span>
                <span className="text-[12px] text-stone-500">
                  {guidance.occupation.independentVsJobRatio.business}% Business / {guidance.occupation.independentVsJobRatio.salariedJob}% Job
                </span>
              </td>
              <td className="py-2.5 px-3">
                <span className="font-semibold text-stone-950 block">
                  {guidance.foreignVsMotherland.settlementVerdict.replace(' Favored', '')}
                </span>
                <span className="text-[12px] text-stone-500">
                  Abroad Prob: {guidance.foreignVsMotherland.foreignStayProbability}%
                </span>
              </td>
              <td className="py-2.5 px-3">
                <span className="font-semibold text-stone-950 block">
                  {guidance.maxWealth.dhanaYogaMultiplier}x Dhana Yoga
                </span>
                <span className="text-[12px] text-stone-500">
                  Peak Ages: {guidance.maxWealth.peakWealthAgeRange}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Main Interactive Guidance Section */}
      <PersonalizedGuidanceSection
        natalPlanets={natalPlanets}
        natalHouses={natalHouses}
        lagnaRasi={lagnaRasi}
        userName={seekerName}
      />

      {/* Life Stages Forecast (Plain List) */}
      <section className="pt-3 border-t border-stone-200 space-y-2.5">
        <h3 className="font-vedic font-bold text-[16px] text-stone-950">
          Life Stages Forecast
        </h3>
        <ul className="list-disc pl-5 space-y-1.5 text-[13.5px] text-stone-700 leading-relaxed">
          <li>
            <strong>Childhood:</strong> Foundational stability shaped by the 4th House of motherland/peace and Chandra&apos;s emotional base.
          </li>
          <li>
            <strong>Teenage:</strong> Learning aptitude guided by the 5th House of intellect, 9th House higher study, and Budha (Mercury).
          </li>
          <li>
            <strong>Adult:</strong> Professional realization anchored by the 10th House of karma, Saturnian endurance, and active Dasha maturity.
          </li>
        </ul>
      </section>

      {/* Mysticism & Practical Implementation (Plain Prose) */}
      <section className="pt-3 border-t border-stone-200 space-y-3 text-[13.5px] text-stone-700 leading-relaxed">
        <h3 className="font-vedic font-bold text-[16px] text-stone-950">
          Mysticism &amp; Practical Implementation
        </h3>
        <p>
          Spiritual growth is indicated by the 8th House (hidden wisdom), 9th House (Dharma), and 12th House (Moksha), with Ketu&apos;s placement acting as the primary catalyst for detachment and insight.
        </p>
        <p>
          <strong>Harmonization Basis:</strong> Counsel synthesizes Parashari Dashamsha (D10 career), 5th House Vidyakaraka, 9th House Bhagya, 12th House overseas links, and Indu Lagna prosperity points.
        </p>

        {(onNavigateToUpay || onNavigateToBirthCharts) && (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[12.5px]">
            {onNavigateToUpay && (
              <button
                type="button"
                onClick={onNavigateToUpay}
                className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-medium cursor-pointer flex items-center gap-1"
              >
                <span>Upay &amp; Remedies</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
            {onNavigateToBirthCharts && (
              <button
                type="button"
                onClick={onNavigateToBirthCharts}
                className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-medium cursor-pointer flex items-center gap-1"
              >
                <span>Natal Kundali &amp; Charts</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </section>
        </div>
      )}
    </div>
  );
}

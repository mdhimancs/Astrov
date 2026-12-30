import React, { useState, useMemo } from 'react';
import { PlanetPosition, HouseInfo } from '../types';
import { computePersonalizedLifeGuidance } from '../utils/lifeAspectAnalysisAndGuidance';

interface PersonalizedGuidanceSectionProps {
  natalPlanets: PlanetPosition[];
  natalHouses: HouseInfo[];
  lagnaRasi: number;
  userName?: string;
}

export function PersonalizedGuidanceSection({
  natalPlanets,
  natalHouses,
  lagnaRasi,
}: PersonalizedGuidanceSectionProps) {
  const [activeGuidanceTab, setActiveGuidanceTab] = useState<
    | 'education'
    | 'occupation'
    | 'business_start'
    | 'career_transition'
    | 'love_and_affairs'
    | 'foreign_stay'
    | 'wealth_calculator'
    | 'vastu_partners'
  >('business_start');

  const [selectedCareerPillar, setSelectedCareerPillar] = useState<
    'jobChange' | 'transfer' | 'promotion' | 'favourFromSeniors' | 'difficulties'
  >('jobChange');

  const [baseAnnualSavingsINR, setBaseAnnualSavingsINR] = useState<number>(500000);

  const guidance = useMemo(() => {
    return computePersonalizedLifeGuidance(natalPlanets, natalHouses, lagnaRasi);
  }, [natalPlanets, natalHouses, lagnaRasi]);

  const calculatedProjectedNetWorth = useMemo(() => {
    const mult = guidance.maxWealth.dhanaYogaMultiplier;
    return Math.round(baseAnnualSavingsINR * 20 * mult * 1.6);
  }, [baseAnnualSavingsINR, guidance.maxWealth.dhanaYogaMultiplier]);

  const formatCurrency = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Crores`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakhs`;
    return `₹${val.toLocaleString('en-IN')}`;
  };

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-vedic font-bold text-[16px] text-stone-950">
          Domain Guidance &amp; Strategic Calculators
        </h2>
        <p className="text-[13px] text-stone-600 mt-0.5">
          Tailored to your natal Lagna, karmic houses, and planetary strengths.
        </p>
      </div>

      {/* Folder-style 8-tab switcher */}
      <div className="flex items-end gap-1.5 border-b border-stone-300 overflow-x-auto scrollbar-none">
        {[
          { id: 'business_start', label: 'Business Start' },
          { id: 'career_transition', label: 'Job Change & Promotion' },
          { id: 'love_and_affairs', label: 'Love & Marital Affairs' },
          { id: 'occupation', label: 'Occupation' },
          { id: 'education', label: 'Education' },
          { id: 'foreign_stay', label: 'Foreign vs Motherland' },
          { id: 'wealth_calculator', label: 'Max Wealth Calculator' },
          { id: 'vastu_partners', label: 'Vastu & Co-Founders' },
        ].map((tab) => {
          const isActive = activeGuidanceTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveGuidanceTab(tab.id as any)}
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

      {/* 1. EDUCATION */}
      {activeGuidanceTab === 'education' && (
        <div className="space-y-4">
          <div className="space-y-1 text-[13.5px]">
            <p className="font-semibold text-stone-950">
              Recommended Stream: {guidance.education.recommendedStream}
            </p>
            <p className="text-stone-600">
              Competitive Exam Success: <strong>{guidance.education.examSuccessProbability}%</strong> • Foreign Degrees: <strong>{guidance.education.higherEducationAbroadProbability}%</strong>
            </p>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Academic Stream</th>
                  <th className="py-2 px-3">Match</th>
                  <th className="py-2 px-3">Key Careers</th>
                  <th className="py-2 px-3">Rationale</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {guidance.education.streamOptions.map((opt, idx) => (
                  <tr key={idx} className="hover:bg-stone-50/70">
                    <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">{opt.stream}</td>
                    <td className="py-2 px-3 font-mono font-bold text-[#9E2A33] whitespace-nowrap">{opt.suitabilityScore}%</td>
                    <td className="py-2 px-3 text-stone-700 min-w-[160px]">{opt.keyCareers.join(', ')}</td>
                    <td className="py-2 px-3 text-stone-700 leading-relaxed min-w-[220px]">{opt.rationale}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-[13.5px] text-stone-700 leading-relaxed">
            <strong>Study Environment:</strong> {guidance.education.optimalStudyEnvironment} Keeping a Saraswati Yantra or green emerald crystal near your study desk supports Budha&apos;s recall during exams.
          </p>
        </div>
      )}

      {/* 2. OCCUPATION */}
      {activeGuidanceTab === 'occupation' && (
        <div className="space-y-4">
          <div className="space-y-1 text-[13.5px]">
            <p className="font-semibold text-stone-950">
              Primary Career Vocation: {guidance.occupation.primaryVocation} ({guidance.occupation.careerArchetype})
            </p>
            <p className="text-stone-600">
              Business Venture: <strong>{guidance.occupation.independentVsJobRatio.business}%</strong> vs Salaried Executive: <strong>{guidance.occupation.independentVsJobRatio.salariedJob}%</strong> — {guidance.occupation.workCultureSuitability}
            </p>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Role / Vocation</th>
                  <th className="py-2 px-3">Synergy</th>
                  <th className="py-2 px-3">Industry</th>
                  <th className="py-2 px-3">Rationale</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {guidance.occupation.occupationOptions.map((occ, idx) => (
                  <tr key={idx} className="hover:bg-stone-50/70">
                    <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">{occ.role}</td>
                    <td className="py-2 px-3 font-mono font-bold text-emerald-800 whitespace-nowrap">{occ.alignmentScore}%</td>
                    <td className="py-2 px-3 text-stone-700 whitespace-nowrap">{occ.industry}</td>
                    <td className="py-2 px-3 text-stone-700 leading-relaxed min-w-[220px]">{occ.rationale}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2">
            <h4 className="font-vedic font-bold text-[14.5px] text-stone-950">
              Specific Commodity &amp; Business Sectors
            </h4>
            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                    <th className="py-2 px-3">Sector</th>
                    <th className="py-2 px-3">Match</th>
                    <th className="py-2 px-3">Ruling Planets</th>
                    <th className="py-2 px-3">Verdict &amp; Rationale</th>
                    <th className="py-2 px-3">Launch Timing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 bg-white">
                  {guidance.occupation.businessSectors.map((sec, idx) => (
                    <tr key={idx} className="hover:bg-stone-50/70">
                      <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">
                        {sec.sector}
                        <span className="block text-[11px] font-normal text-stone-500">{sec.sanskritTitle}</span>
                      </td>
                      <td className="py-2 px-3 font-mono font-bold text-[#9E2A33] whitespace-nowrap">{sec.suitabilityScore}%</td>
                      <td className="py-2 px-3 text-stone-700 whitespace-nowrap">{sec.rulingPlanets.join(', ')}</td>
                      <td className="py-2 px-3 text-stone-700 leading-relaxed min-w-[240px]">
                        <span className="font-medium text-stone-900">{sec.verdict}</span> — {sec.rationale}
                      </td>
                      <td className="py-2 px-3 text-stone-700 min-w-[160px]">{sec.optimalLaunchTiming}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. FOREIGN VS MOTHERLAND */}
      {activeGuidanceTab === 'foreign_stay' && (
        <div className="space-y-4">
          <p className="text-[13.5px] font-semibold text-stone-950">
            Settlement Verdict: {guidance.foreignVsMotherland.settlementVerdict}
          </p>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Path</th>
                  <th className="py-2 px-3">Probability</th>
                  <th className="py-2 px-3">Astrological Basis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                <tr>
                  <td className="py-2 px-3 font-semibold text-stone-900">Foreign Settlement (Abroad)</td>
                  <td className="py-2 px-3 font-mono font-bold text-stone-900">{guidance.foreignVsMotherland.foreignStayProbability}%</td>
                  <td className="py-2 px-3 text-stone-700">Rahu in 12th/9th bhava &amp; movable rasis drive overseas relocation.</td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-semibold text-stone-900">Motherland Root Prosperity</td>
                  <td className="py-2 px-3 font-mono font-bold text-stone-900">{guidance.foreignVsMotherland.motherlandProsperityScore}%</td>
                  <td className="py-2 px-3 text-stone-700">4th house Sukha bhava preserves ancestral property and domestic respect.</td>
                </tr>
              </tbody>
            </table>
          </div>

          <ul className="list-disc pl-5 space-y-1.5 text-[13.5px] text-stone-700 leading-relaxed">
            <li>
              <strong>Favorable Global Directions:</strong> {guidance.foreignVsMotherland.favorableGlobalDirections.join(', ')}
            </li>
            <li>
              <strong>Rationale:</strong> {guidance.foreignVsMotherland.rationale}
            </li>
          </ul>
        </div>
      )}

      {/* 4. JOB CHANGE, TRANSFER, PROMOTION */}
      {activeGuidanceTab === 'career_transition' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[13.5px]">
            <span className="font-semibold text-stone-950">
              Career Transition &amp; Senior Patronage Radar
            </span>
            <span className="font-semibold text-emerald-800">
              Expected Salary Uplift: {guidance.careerTransition.expectedSalaryHikeMultiplier}
            </span>
          </div>

          {/* Interactive Pillar Folder Tabs */}
          <div className="flex items-end gap-1.5 border-b border-stone-300 overflow-x-auto scrollbar-none">
            {[
              { id: 'jobChange' as const, label: `Job Change (${guidance.careerTransition.jobChangeProbability}%)` },
              { id: 'transfer' as const, label: `Transfer (${guidance.careerTransition.transferLikelihood}%)` },
              { id: 'promotion' as const, label: `Promotion (${guidance.careerTransition.nextPromotionProbability}%)` },
              { id: 'favourFromSeniors' as const, label: `Senior Favour (${guidance.careerTransition.favourFromSeniorsScore}%)` },
              { id: 'difficulties' as const, label: `Workplace Risk (${guidance.careerTransition.workplaceDifficultiesScore}%)` },
            ].map((pillar) => {
              const isSelected = selectedCareerPillar === pillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setSelectedCareerPillar(pillar.id)}
                  className={`px-3 py-1.5 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap cursor-pointer transition-colors shrink-0 ${
                    isSelected
                      ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                      : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                  }`}
                >
                  {pillar.label}
                </button>
              );
            })}
          </div>

          {guidance.careerTransition.pillars && (
            <div className="space-y-2 text-[13.5px] text-stone-700 leading-relaxed">
              {(() => {
                const current = guidance.careerTransition.pillars[selectedCareerPillar];
                return (
                  <>
                    <p className="font-semibold text-stone-950">
                      {current.title} ({current.sanskritTitle}) — Houses {current.governingHouses.map((h) => `${h}th`).join(', ')} • Karakas: {current.keyPlanets.join(', ')}
                    </p>
                    <p>{current.verdict}</p>
                    <ul className="list-disc pl-5 space-y-1">
                      <li><strong>Yogas Identified:</strong> {current.yogasDetected.join('; ')}</li>
                      <li><strong>Optimal Timing:</strong> {current.timingWindow}</li>
                      <li><strong>Strategic Advice:</strong> {current.strategicAdvice}</li>
                    </ul>
                  </>
                );
              })()}
            </div>
          )}

          {/* 24-Month Transition Windows Table */}
          <div className="space-y-2">
            <h4 className="font-vedic font-bold text-[14.5px] text-stone-950">
              24-Month Transition Timeline
            </h4>
            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                    <th className="py-2 px-3">Window</th>
                    <th className="py-2 px-3">Type</th>
                    <th className="py-2 px-3">Favorability</th>
                    <th className="py-2 px-3">Astrological Trigger</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 bg-white">
                  {guidance.careerTransition.transitionWindows.map((win, idx) => (
                    <tr key={idx} className="hover:bg-stone-50/70">
                      <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">{win.window}</td>
                      <td className="py-2 px-3 text-stone-800 whitespace-nowrap">{win.type}</td>
                      <td className="py-2 px-3 font-mono font-bold text-emerald-800 whitespace-nowrap">{win.favorabilityScore}%</td>
                      <td className="py-2 px-3 text-stone-700 min-w-[220px]">{win.astrologicalTrigger}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Workplace Politics & Remedies */}
          <div className="space-y-2 text-[13.5px] text-stone-700 leading-relaxed pt-1">
            <p className="font-semibold text-stone-950">
              Workplace Politics &amp; Defense Protocols (Vulnerability Risk: {guidance.careerTransition.workplaceDifficultiesScore}%)
            </p>
            <ul className="list-disc pl-5 space-y-1">
              {guidance.careerTransition.troublesomeDashaPeriods.map((tp, idx) => (
                <li key={`tp-${idx}`}><strong>Trigger Period:</strong> {tp}</li>
              ))}
              {guidance.careerTransition.remediesForWorkplacePolitics.map((rem, idx) => (
                <li key={`rem-${idx}`}><strong>Defense Action:</strong> {rem}</li>
              ))}
              <li>
                <strong>Strategic Counsel:</strong> {guidance.careerTransition.jobSwitchTiming}. Schedule major negotiations on Shukla Paksha Wednesdays or Thursdays.
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* 5. BUSINESS START & INCEPTION */}
      {activeGuidanceTab === 'business_start' && (
        <div className="space-y-4">
          <div className="space-y-1 text-[13.5px]">
            <p className="font-semibold text-stone-950">
              Nutan Vyapar Arambha (Starting a New Business)
            </p>
            <p className="text-stone-600">
              Inception Readiness: <strong>{guidance.businessStartGuidance.startupViabilityScore}%</strong> • Debt Risk:{' '}
              <strong>{guidance.businessStartGuidance.debtRiskScore < 50 ? 'Low' : 'Caution Advised'}</strong>
            </p>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Sole vs Partnership Split</th>
                  <th className="py-2 px-3">Loans &amp; Debt Leverage</th>
                  <th className="py-2 px-3">Optimal Launch Window</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                <tr>
                  <td className="py-2.5 px-3 text-stone-800 whitespace-nowrap">
                    Sole: {guidance.businessStartGuidance.soleVsPartnerSplit.sole}% • Partner: {guidance.businessStartGuidance.soleVsPartnerSplit.partnership}%
                  </td>
                  <td className="py-2.5 px-3 text-stone-700 min-w-[200px]">
                    {guidance.businessStartGuidance.debtVsBootstrapVerdict}
                  </td>
                  <td className="py-2.5 px-3 text-stone-700 min-w-[180px]">
                    {guidance.businessStartGuidance.optimalLaunchWindow}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Recommended Sector</th>
                  <th className="py-2 px-3">Alignment</th>
                  <th className="py-2 px-3">Astrological Reasoning</th>
                  <th className="py-2 px-3">Launch Tip</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {guidance.businessStartGuidance.recommendedSectors.map((sec, idx) => (
                  <tr key={idx} className="hover:bg-stone-50/70">
                    <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">{sec.sector}</td>
                    <td className="py-2 px-3 font-mono font-bold text-[#9E2A33] whitespace-nowrap">{sec.score}%</td>
                    <td className="py-2 px-3 text-stone-700 leading-relaxed min-w-[200px]">{sec.why}</td>
                    <td className="py-2 px-3 text-stone-700 min-w-[160px]">{sec.launchTip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2 text-[13.5px] text-stone-700 leading-relaxed">
            <p className="font-semibold text-stone-950">Muhurta Checklist &amp; Ground Rules</p>
            <ul className="list-disc pl-5 space-y-1">
              {guidance.businessStartGuidance.auspiciousMuhurtaChecklist.map((m, i) => (
                <li key={`m-${i}`}><strong>Muhurta:</strong> {m}</li>
              ))}
              {guidance.businessStartGuidance.strategicInceptionRules.map((rule, i) => (
                <li key={`r-${i}`}><strong>Rule:</strong> {rule}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 6. LOVE & MARITAL DYNAMICS */}
      {activeGuidanceTab === 'love_and_affairs' && (
        <div className="space-y-4 text-[13.5px] text-stone-700 leading-relaxed">
          <div className="space-y-1">
            <p className="font-semibold text-stone-950">
              Love, Romance &amp; Marital Fidelity Analysis
            </p>
            <p className="text-stone-600">
              Romantic Vitality: <strong>{guidance.loveAndMaritalDynamics.loveRomanceScore}%</strong> • Love Marriage:{' '}
              <strong>{guidance.loveAndMaritalDynamics.loveVsArrangedProbability.loveMarriage}%</strong> vs Arranged:{' '}
              <strong>{guidance.loveAndMaritalDynamics.loveVsArrangedProbability.arrangedMarriage}%</strong> • Affair Risk:{' '}
              <strong>{guidance.loveAndMaritalDynamics.extraMaritalRiskTier}</strong>
            </p>
          </div>

          <p>
            External romantic attraction arises when sensory desire (Venus) is stimulated by Rahu or Mars across the 5th, 7th, or 12th houses; Brihaspati&apos;s aspect on Venus or the 7th house protects marital vows.
          </p>

          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong>Courtship &amp; Soul Connection Windows:</strong> {guidance.loveAndMaritalDynamics.romanticTimingWindows.join('; ')}
            </li>
            <li>
              <strong>Vulnerability Trigger Dashas:</strong> {guidance.loveAndMaritalDynamics.affairTriggerPeriods.join('; ')}
            </li>
            <li>
              <strong>Fidelity Safeguards:</strong> {guidance.loveAndMaritalDynamics.fidelitySafeguards.join('; ')}
            </li>
            <li>
              <strong>Remedies for Sanctity:</strong> {guidance.loveAndMaritalDynamics.relationshipSanctityRemedies.join('; ')}
            </li>
            <li>
              <strong>Emotional Compatibility:</strong> {guidance.loveAndMaritalDynamics.emotionalCompatibilityInsights.join('; ')}
            </li>
          </ul>
        </div>
      )}

      {/* 7. MAX WEALTH CALCULATOR (INTERACTIVE INR) */}
      {activeGuidanceTab === 'wealth_calculator' && (
        <div className="space-y-4">
          <div className="space-y-1 text-[13.5px]">
            <p className="font-semibold text-stone-950">
              {guidance.maxWealth.peakNetWorthTier} (Indian Rupees)
            </p>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Dhana Yoga Multiplier</th>
                  <th className="py-2 px-3">Indu Lagna Wealth Score</th>
                  <th className="py-2 px-3">Peak Wealth Window</th>
                  <th className="py-2 px-3">Peak Mahadasha</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                <tr>
                  <td className="py-2.5 px-3 font-bold text-[#7A1C24]">{guidance.maxWealth.dhanaYogaMultiplier}x</td>
                  <td className="py-2.5 px-3 font-bold text-emerald-800">{guidance.maxWealth.induLagnaScore} / 100</td>
                  <td className="py-2.5 px-3 text-stone-800">{guidance.maxWealth.peakWealthAgeRange}</td>
                  <td className="py-2.5 px-3 text-stone-800">{guidance.maxWealth.peakWealthMahadasha.split('(')[0]}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Interactive Savings Slider */}
          <div className="py-3 border-y border-stone-200 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13.5px] font-semibold text-stone-950">
              <span>Annual Savings Simulation (INR):</span>
              <span>
                ₹{(baseAnnualSavingsINR / 100000).toFixed(2)} Lakhs (₹{baseAnnualSavingsINR.toLocaleString('en-IN')}) / year
              </span>
            </div>
            <input
              type="range"
              min={100000}
              max={5000000}
              step={50000}
              value={baseAnnualSavingsINR}
              onChange={(e) => setBaseAnnualSavingsINR(Number(e.target.value))}
              className="w-full accent-[#C4554D] cursor-pointer"
            />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[13.5px]">
              <span className="font-semibold text-stone-800">
                Projected Peak Net Worth Potential:{' '}
                <strong className="text-emerald-800 text-[16px]">{formatCurrency(calculatedProjectedNetWorth)}</strong>
              </span>
              <span className="text-[12.5px] text-stone-600">
                Reflects {guidance.maxWealth.dhanaYogaMultiplier}x Dhana Yoga multiplier &amp; Indu Lagna resonance.
              </span>
            </div>
          </div>

          {/* Recommended Asset Allocation Table */}
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Real Estate (Mangal)</th>
                  <th className="py-2 px-3">Equities (Budha)</th>
                  <th className="py-2 px-3">Gold (Guru)</th>
                  <th className="py-2 px-3">Enterprise Equity</th>
                  <th className="py-2 px-3">Liquid Treasury</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-stone-900">{guidance.maxWealth.assetAllocation.realEstate}%</td>
                  <td className="py-2.5 px-3 font-semibold text-stone-900">{guidance.maxWealth.assetAllocation.equityAndMarkets}%</td>
                  <td className="py-2.5 px-3 font-semibold text-stone-900">{guidance.maxWealth.assetAllocation.goldAndCommodities}%</td>
                  <td className="py-2.5 px-3 font-semibold text-stone-900">{guidance.maxWealth.assetAllocation.businessEnterprise}%</td>
                  <td className="py-2.5 px-3 font-semibold text-stone-900">{guidance.maxWealth.assetAllocation.liquidTreasury}%</td>
                </tr>
              </tbody>
            </table>
          </div>

          <ul className="list-disc pl-5 space-y-1 text-[13.5px] text-stone-700 leading-relaxed">
            <li><strong>Key Wealth Accelerators:</strong> {guidance.maxWealth.wealthDrivers.join('; ')}</li>
            <li><strong>Wealth Leaks to Avoid:</strong> {guidance.maxWealth.cautionaryLeakingHoles.join('; ')}</li>
          </ul>
        </div>
      )}

      {/* 8. VASTU & CO-FOUNDERS */}
      {activeGuidanceTab === 'vastu_partners' && (
        <div className="space-y-4">
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Work Desk Facing</th>
                  <th className="py-2 px-3">Sleeping Head Direction</th>
                  <th className="py-2 px-3">Lucky Colors &amp; Day</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                <tr>
                  <td className="py-2.5 px-3 font-semibold text-stone-900">{guidance.vastuAndDirections.workDeskFacing}</td>
                  <td className="py-2.5 px-3 font-semibold text-stone-900">{guidance.vastuAndDirections.sleepingHeadDirection}</td>
                  <td className="py-2.5 px-3 font-semibold text-stone-900">
                    {guidance.vastuAndDirections.luckyColor} • {guidance.vastuAndDirections.luckyDay}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="space-y-2 text-[13.5px] text-stone-700 leading-relaxed">
            <p className="font-semibold text-stone-950">
              Co-Founders, Loans &amp; Financial Risk (Partnership Success: {guidance.businessPartnerGuidance.partnershipSuccessScore}% • Debt Risk: {guidance.financialRiskGuidance.debtRiskLevel})
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Compatible Partner Signs:</strong> {guidance.businessPartnerGuidance.idealPartnerSigns.join(', ')}</li>
              <li><strong>Essential Traits:</strong> {guidance.businessPartnerGuidance.essentialTraits.join('; ')}</li>
              <li><strong>Partnership Red Flags:</strong> {guidance.businessPartnerGuidance.criticalRedFlags.join('; ')}</li>
              <li>
                <strong>Atmakaraka Mission ({guidance.atmakarakaMission.planet}):</strong> {guidance.atmakarakaMission.dharmicCalling}
              </li>
              <li><strong>Loan &amp; Credit Guidance:</strong> {guidance.financialRiskGuidance.loanAndDebtGuidance}</li>
              <li><strong>Guarantor Warning:</strong> {guidance.financialRiskGuidance.guarantorWarning}</li>
              <li><strong>Partnership Verdict:</strong> {guidance.financialRiskGuidance.partnershipVerdict}</li>
              <li><strong>Financial &amp; Legal Actions:</strong> {guidance.financialRiskGuidance.optimalFinancialActions.join('; ')}</li>
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}

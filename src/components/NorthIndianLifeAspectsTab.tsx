import React, { useState, useMemo } from 'react';
import {
  Compass,
  Sparkles,
  Award,
  Activity,
  Clock,
  Scale,
  Moon,
  Briefcase,
  Home,
  Users,
  Plane,
} from 'lucide-react';
import { UserProfile, PlanetPosition, HouseInfo } from '../types';
import { NorthIndianChart } from './NorthIndianChart';
import { DailyMoonTransitGuidance } from './DailyMoonTransitGuidance';
import {
  BusinessDomainTab,
  PropertyDomainTab,
  FamilyDomainTab,
  TravelDomainTab,
} from './LifeDomainTabs';
import { getNorthIndianCompleteAstrologySuite } from '../utils/northIndianLifeAspects';
import {
  computeLifeAspectProbabilities,
  computePersonalizedLifeGuidance,
} from '../utils/lifeAspectAnalysisAndGuidance';
import { calculateNatalYogas } from '../vedicMath';
import { VEDIC_RASIS } from '../data';

interface NorthIndianLifeAspectsTabProps {
  activeProfile?: UserProfile;
  profiles: UserProfile[];
  natalPlanets: PlanetPosition[];
  natalHouses: HouseInfo[];
  lagnaRasi: number;
  onNavigateToGuidance?: () => void;
  onNavigateToMonthly?: () => void;
  onNavigateToDasha?: () => void;
  onNavigateToBirthCharts?: () => void;
}

export function NorthIndianLifeAspectsTab({
  activeProfile,
  natalPlanets,
  natalHouses,
  lagnaRasi,
  onNavigateToDasha,
}: NorthIndianLifeAspectsTabProps) {
  const [activeSubTab, setActiveSubTab] = useState<
    | 'sarva_bhavas'
    | 'classical_yogas'
    | 'jaimini_karakas'
    | 'ayurdaya_health'
    | 'life_epochs'
    | 'quick_matrix'
    | 'daily_moon'
    | 'bhagya_luck'
    | 'business_enterprise'
    | 'property_assets'
    | 'family_lineage'
    | 'travel_foreign'
  >('sarva_bhavas');

  const [selectedHouseNumber, setSelectedHouseNumber] = useState<number>(1);

  const suite = useMemo(
    () =>
      getNorthIndianCompleteAstrologySuite(
        natalPlanets,
        natalHouses,
        lagnaRasi,
        activeProfile?.birthDate
      ),
    [natalPlanets, natalHouses, lagnaRasi, activeProfile?.birthDate]
  );

  const lifeProbabilities = useMemo(
    () => computeLifeAspectProbabilities(natalPlanets, natalHouses, lagnaRasi),
    [natalPlanets, natalHouses, lagnaRasi]
  );

  const lifeGuidance = useMemo(
    () => computePersonalizedLifeGuidance(natalPlanets, natalHouses, lagnaRasi),
    [natalPlanets, natalHouses, lagnaRasi]
  );

  const combinedYogasAndDoshas = useMemo(() => {
    const base = [...suite.classicalYogas];
    const normalizeKey = (value: string) =>
      value.toLowerCase().replace(/viparita/g, 'vipareeta').replace(/[^a-z]/g, '');
    const seen = new Set(base.map((y) => normalizeKey(y.name)));

    const extraNatalYogas = calculateNatalYogas(lagnaRasi, natalPlanets);
    for (const ny of extraNatalYogas) {
      const key = normalizeKey(ny.name);
      if (seen.has(key)) continue;
      seen.add(key);
      base.push({
        id: `natal_${key}`,
        name: ny.name,
        sanskritName: ny.sanskritName,
        category: (ny.category || ny.auspiciousness || 'Classical Yoga') as any,
        planetsInvolved: ny.planetsInvolved,
        housesInvolved: [],
        strength: 'High' as any,
        isDosha: /dosha/i.test(ny.name) || /dosha/i.test(ny.category || ''),
        description: ny.significance || ny.effect,
        lifeResult: ny.effect,
        cancellationNote: ny.activationExplanation,
      });
    }

    return base;
  }, [suite.classicalYogas, lagnaRasi, natalPlanets]);

  const activeHouseAspect = useMemo(
    () =>
      suite.allTwelveBhavas.find((b) => b.houseNumber === selectedHouseNumber) ||
      suite.allTwelveBhavas[0],
    [suite, selectedHouseNumber]
  );

  const handleInspectHouse = (houseNumber: number) => {
    setSelectedHouseNumber(houseNumber);
    setActiveSubTab('sarva_bhavas');
  };

  const seekerName = activeProfile?.name || 'Seeker';
  const ascendantSign = VEDIC_RASIS[lagnaRasi - 1]?.sanskritName || 'Mesha';
  const ascendantLord = VEDIC_RASIS[lagnaRasi - 1]?.lord || 'Mangal';

  return (
    <div className="space-y-3 pb-6 bg-[#FFFEFC] p-3 rounded-xl border border-stone-200/80 text-[13.5px]">
      {/* Minimal Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2">
        <h2 className="font-vedic font-black text-[17px] text-stone-900">
          Sarva Bhava Phala Nirnaya ({seekerName})
        </h2>
        <span className="text-[12.5px] text-stone-600 font-medium">
          Lagna: <strong>{ascendantSign}</strong> ({ascendantLord})
        </span>
      </div>

      {/* Compact Single-Row Sub-Navigation Tabs */}
      <div className="flex flex-nowrap items-end gap-1 overflow-x-auto scrollbar-none border-b border-stone-300 pt-1 text-[12.5px]">
        {[
          { id: 'sarva_bhavas' as const, label: '12 Bhavas' },
          { id: 'business_enterprise' as const, label: 'Business' },
          { id: 'property_assets' as const, label: 'Property' },
          { id: 'family_lineage' as const, label: 'Family' },
          { id: 'travel_foreign' as const, label: 'Travel' },
          { id: 'bhagya_luck' as const, label: 'Luck (9th)' },
          { id: 'classical_yogas' as const, label: 'Yogas & Doshas' },
          { id: 'jaimini_karakas' as const, label: 'Karakas' },
          { id: 'ayurdaya_health' as const, label: 'Health' },
          { id: 'life_epochs' as const, label: 'Life Epochs' },
          { id: 'quick_matrix' as const, label: 'Matrix' },
          { id: 'daily_moon' as const, label: 'Daily Moon' },
        ].map((tab) => {
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`px-2 py-1.5 rounded-t-lg rounded-b-none transition-colors border -mb-px cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[#FFE6E0] text-[#7A1C24] border-[#DF8A7E] font-bold'
                  : 'bg-white text-stone-700 border-stone-300 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 1. 12 BHAVAS: Chart + Single Details Table + 12-Row Summary Table */}
      {activeSubTab === 'sarva_bhavas' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
            <div className="lg:col-span-5 flex justify-center">
              <NorthIndianChart
                houses={natalHouses}
                onSelectHouse={(h) => setSelectedHouseNumber(h.houseNumber)}
                selectedHouseNumber={selectedHouseNumber}
              />
            </div>

            <div className="lg:col-span-7 overflow-x-auto rounded-xl border border-stone-200 bg-white">
              <table className="w-full text-left text-[13.5px] border-collapse">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200">
                    <th colSpan={2} className="px-3.5 py-2.5 font-vedic font-black text-stone-900 text-[15px]">
                      House {activeHouseAspect.houseNumber}: {activeHouseAspect.sanskritName} ({activeHouseAspect.strengthScore}%)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-800">
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500 w-1/3">Domain</td>
                    <td className="px-3.5 py-2">{activeHouseAspect.englishTitle}</td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Sign &amp; Lord</td>
                    <td className="px-3.5 py-2 font-semibold">
                      {activeHouseAspect.rasiName} ({activeHouseAspect.signLord} in H{activeHouseAspect.bhaveshaPlacement.house}, {activeHouseAspect.bhaveshaPlacement.dignity})
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Karaka / SAV Bindus</td>
                    <td className="px-3.5 py-2">
                      {activeHouseAspect.naturalKaraka.planet} ({activeHouseAspect.naturalKaraka.status}) • {activeHouseAspect.ashtakavargaBindus.points} / 337
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Planets in House</td>
                    <td className="px-3.5 py-2">
                      {activeHouseAspect.planetsInHouse.length > 0
                        ? activeHouseAspect.planetsInHouse.map((p) => `${p.symbol} ${p.name} (${p.degree}°)`).join(', ')
                        : 'None'}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Aspects (Drishti)</td>
                    <td className="px-3.5 py-2">
                      {activeHouseAspect.aspectingPlanets.length > 0
                        ? activeHouseAspect.aspectingPlanets.map((a) => `${a.symbol} ${a.planet}`).join(', ')
                        : 'None'}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Reading</td>
                    <td className="px-3.5 py-2 leading-relaxed">{activeHouseAspect.predictions.coreReading}</td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Timeline</td>
                    <td className="px-3.5 py-2">{activeHouseAspect.predictions.timingAndDashas}</td>
                  </tr>
                  <tr>
                    <td className="px-3.5 py-2 font-semibold text-stone-500">Remedy</td>
                    <td className="px-3.5 py-2">
                      {activeHouseAspect.predictions.vedicRemedy.mantra} • {activeHouseAspect.predictions.vedicRemedy.deityOrDonation}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-stone-700 font-bold">
                  <th className="px-3 py-2">House</th>
                  <th className="px-3 py-2">Bhava</th>
                  <th className="px-3 py-2">Sign</th>
                  <th className="px-3 py-2">Lord Placement</th>
                  <th className="px-3 py-2">Strength</th>
                  <th className="px-3 py-2">Verdict</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {suite.allTwelveBhavas.map((b) => (
                  <tr
                    key={b.houseNumber}
                    onClick={() => setSelectedHouseNumber(b.houseNumber)}
                    className={`cursor-pointer ${
                      b.houseNumber === selectedHouseNumber ? 'bg-[#FFF1EE] font-semibold' : 'hover:bg-[#FFF8F6]'
                    }`}
                  >
                    <td className="px-3 py-1.5 font-bold text-[#9E2A33]">H{b.houseNumber}</td>
                    <td className="px-3 py-1.5">{b.sanskritName}</td>
                    <td className="px-3 py-1.5">{b.rasiName}</td>
                    <td className="px-3 py-1.5">{b.signLord} in H{b.bhaveshaPlacement.house} ({b.bhaveshaPlacement.dignity})</td>
                    <td className="px-3 py-1.5 font-bold text-emerald-700">{b.strengthScore}%</td>
                    <td className="px-3 py-1.5">{b.verdict.split(' ')[0]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. YOGAS & DOSHAS TABLE */}
      {activeSubTab === 'classical_yogas' && (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-left text-[13.5px] border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-stone-700 font-bold">
                <th className="px-3.5 py-2">Yoga / Dosha</th>
                <th className="px-3.5 py-2">Category</th>
                <th className="px-3.5 py-2">Life Result</th>
                <th className="px-3.5 py-2">Note / Remedy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {combinedYogasAndDoshas.length > 0 ? (
                combinedYogasAndDoshas.map((yoga) => (
                  <tr key={yoga.id} className={yoga.isDosha ? 'bg-rose-50/30' : ''}>
                    <td className="px-3.5 py-2 font-bold whitespace-nowrap">
                      {yoga.name}
                      <div className="text-[11.5px] font-normal text-stone-500">{yoga.sanskritName}</div>
                    </td>
                    <td className="px-3.5 py-2 whitespace-nowrap">{yoga.category}</td>
                    <td className="px-3.5 py-2">{yoga.lifeResult}</td>
                    <td className="px-3.5 py-2 text-stone-700">
                      {yoga.cancellationNote || yoga.remedy || yoga.description}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-3.5 py-4 text-center text-stone-500">
                    No major classical yogas or doshas detected for this birth chart.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* 3. JAIMINI CHARA KARAKAS TABLE */}
      {activeSubTab === 'jaimini_karakas' && (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-left text-[13.5px] border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-stone-700 font-bold">
                <th className="px-3.5 py-2">Karaka</th>
                <th className="px-3.5 py-2">Planet</th>
                <th className="px-3.5 py-2">Position</th>
                <th className="px-3.5 py-2">Significance</th>
                <th className="px-3.5 py-2">Soul Mission</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {suite.jaiminiKarakas.map((k) => (
                <tr key={k.karakaName}>
                  <td className="px-3.5 py-2 font-bold whitespace-nowrap">{k.karakaName}</td>
                  <td className="px-3.5 py-2 font-semibold text-[#9E2A33] whitespace-nowrap">{k.symbol} {k.graha}</td>
                  <td className="px-3.5 py-2 whitespace-nowrap">{k.degreeInSign}° {k.rasiName} (H{k.house})</td>
                  <td className="px-3.5 py-2 text-stone-600">{k.significance}</td>
                  <td className="px-3.5 py-2">{k.soulMissionAndLifeManifestation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 4. AYURDAYA & HEALTH TABLE */}
      {activeSubTab === 'ayurdaya_health' && (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-left text-[13.5px] border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200">
                <th colSpan={2} className="px-3.5 py-2.5 font-vedic font-black text-stone-900 text-[15px]">
                  Ayurdaya (Longevity) &amp; Health Vitality
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              <tr>
                <td className="px-3.5 py-2 font-semibold text-stone-500 w-1/3">Longevity Category</td>
                <td className="px-3.5 py-2 font-bold text-emerald-800">{suite.ayurdayaHealth.longevityCategory}</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-stone-500">Prana Shakti (Vitality)</td>
                <td className="px-3.5 py-2 font-bold text-emerald-700">{suite.ayurdayaHealth.pranaShaktiScore}%</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-stone-500">Ayurvedic Constitution</td>
                <td className="px-3.5 py-2">
                  <strong>{suite.ayurdayaHealth.ayurvedicDoshaConstitution.primary}</strong> — {suite.ayurdayaHealth.ayurvedicDoshaConstitution.characteristics}
                </td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-stone-500">Sensitive Organs</td>
                <td className="px-3.5 py-2">{suite.ayurdayaHealth.ayurvedicDoshaConstitution.vulnerableOrgans.join(', ')}</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-stone-500">Dietary Guidance</td>
                <td className="px-3.5 py-2">{suite.ayurdayaHealth.ayurvedicDoshaConstitution.dietaryGuidance}</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-stone-500">Protective Factors</td>
                <td className="px-3.5 py-2">{suite.ayurdayaHealth.protectiveFactors.join(' • ')}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* 5. LIFE EPOCHS TABLE */}
      {activeSubTab === 'life_epochs' && (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-left text-[13.5px] border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-stone-700 font-bold">
                <th className="px-3.5 py-2">Age Range</th>
                <th className="px-3.5 py-2">Epoch</th>
                <th className="px-3.5 py-2">Houses</th>
                <th className="px-3.5 py-2">Theme</th>
                <th className="px-3.5 py-2">Key Advice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {suite.lifeEpochs.map((epoch) => (
                <tr key={epoch.epochNumber}>
                  <td className="px-3.5 py-2 font-bold text-[#9E2A33] whitespace-nowrap">{epoch.ageRange}</td>
                  <td className="px-3.5 py-2 font-bold whitespace-nowrap">{epoch.title}</td>
                  <td className="px-3.5 py-2 whitespace-nowrap">{epoch.activatedBhavas.map((h) => `H${h}`).join(', ')}</td>
                  <td className="px-3.5 py-2">{epoch.rulingLifeTheme}</td>
                  <td className="px-3.5 py-2 text-stone-700">{epoch.keyAdvice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 6. QUICK DIAGNOSTIC MATRIX TABLE */}
      {activeSubTab === 'quick_matrix' && (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-stone-50 text-stone-800 font-bold border-b border-stone-200">
                <th className="px-3 py-2">House</th>
                <th className="px-3 py-2">Life Dimension</th>
                <th className="px-3 py-2">Sign &amp; Lord</th>
                <th className="px-3 py-2">Placement</th>
                <th className="px-3 py-2">Strength</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Prime Manifestation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {suite.quickSummaryTable.map((row) => (
                <tr
                  key={row.houseNumber}
                  onClick={() => handleInspectHouse(row.houseNumber)}
                  className="hover:bg-[#FFF5F3] cursor-pointer"
                >
                  <td className="px-3 py-2 font-bold text-[#9E2A33]">H{row.houseNumber}</td>
                  <td className="px-3 py-2 font-medium">{row.lifeDomain}</td>
                  <td className="px-3 py-2 text-stone-600">{row.rulingSign}</td>
                  <td className="px-3 py-2">{row.lordPlacement}</td>
                  <td className="px-3 py-2 font-bold text-emerald-700">{row.strengthScore}%</td>
                  <td className="px-3 py-2">{row.verdict}</td>
                  <td className="px-3 py-2 text-stone-700">{row.predictionHighlight}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 7. LUCK & BHAGYA (9TH HOUSE) TABLE */}
      {activeSubTab === 'bhagya_luck' && (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-left text-[13.5px] border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200">
                <th colSpan={2} className="px-3.5 py-2.5 font-vedic font-black text-stone-900 text-[15px]">
                  9th House — Luck &amp; Bhagya ({suite.allTwelveBhavas[8]?.strengthScore}% Blessed)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              <tr>
                <td className="px-3.5 py-2 font-semibold text-stone-500 w-1/3">Sign &amp; Lord</td>
                <td className="px-3.5 py-2 font-bold">
                  {suite.allTwelveBhavas[8]?.rasiName} (Lord: {suite.allTwelveBhavas[8]?.signLord} in H{suite.allTwelveBhavas[8]?.bhaveshaPlacement.house})
                </td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-stone-500">Reading</td>
                <td className="px-3.5 py-2">{suite.allTwelveBhavas[8]?.predictions.coreReading}</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-stone-500">Peak Timing</td>
                <td className="px-3.5 py-2">{suite.allTwelveBhavas[8]?.predictions.timingAndDashas}</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-stone-500">1. Timing (Muhurta)</td>
                <td className="px-3.5 py-2">Start important ventures during waxing moon (Shukla Paksha), Thursdays or Fridays.</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-stone-500">2. Colors &amp; Direction</td>
                <td className="px-3.5 py-2">Yellow, gold, or white for meetings; face North or East while negotiating.</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-stone-500">3. Charity &amp; Respect</td>
                <td className="px-3.5 py-2">Honor mentors and elders; donate yellow sweets, turmeric, or books on Thursdays.</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-stone-500">4. Daily Mantra</td>
                <td className="px-3.5 py-2 font-semibold">“Om Gurave Namah” or Gayatri Mantra at sunrise.</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* 8. DAILY MOON */}
      {activeSubTab === 'daily_moon' && (
        <DailyMoonTransitGuidance
          activeProfile={activeProfile}
          natalPlanets={natalPlanets}
          natalLagnaRasi={lagnaRasi}
          onNavigateToDasha={onNavigateToDasha}
        />
      )}

      {/* 9–12. BUSINESS, PROPERTY, FAMILY, TRAVEL */}
      {activeSubTab === 'business_enterprise' && (
        <BusinessDomainTab
          seekerName={seekerName}
          allTwelveBhavas={suite.allTwelveBhavas}
          natalPlanets={natalPlanets}
          probabilities={lifeProbabilities}
          guidance={lifeGuidance}
          onInspectHouse={handleInspectHouse}
        />
      )}

      {activeSubTab === 'property_assets' && (
        <PropertyDomainTab
          seekerName={seekerName}
          allTwelveBhavas={suite.allTwelveBhavas}
          natalPlanets={natalPlanets}
          probabilities={lifeProbabilities}
          guidance={lifeGuidance}
          onInspectHouse={handleInspectHouse}
        />
      )}

      {activeSubTab === 'family_lineage' && (
        <FamilyDomainTab
          seekerName={seekerName}
          allTwelveBhavas={suite.allTwelveBhavas}
          natalPlanets={natalPlanets}
          probabilities={lifeProbabilities}
          guidance={lifeGuidance}
          onInspectHouse={handleInspectHouse}
        />
      )}

      {activeSubTab === 'travel_foreign' && (
        <TravelDomainTab
          seekerName={seekerName}
          allTwelveBhavas={suite.allTwelveBhavas}
          natalPlanets={natalPlanets}
          probabilities={lifeProbabilities}
          guidance={lifeGuidance}
          onInspectHouse={handleInspectHouse}
        />
      )}
    </div>
  );
}

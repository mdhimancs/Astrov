import React from 'react';
import { PlanetPosition } from '../types';
import { NorthIndianBhavaLifeAspect } from '../utils/northIndianLifeAspects';
import {
  AspectProbabilityItem,
  LifeGuidanceProfile,
} from '../utils/lifeAspectAnalysisAndGuidance';

interface SharedDomainProps {
  seekerName: string;
  allTwelveBhavas: NorthIndianBhavaLifeAspect[];
  natalPlanets: PlanetPosition[];
  probabilities: AspectProbabilityItem[];
  guidance: LifeGuidanceProfile;
  onInspectHouse: (houseNumber: number) => void;
}

const findProb = (items: AspectProbabilityItem[], id: string) =>
  items.find((item) => item.id === id);

const getHouse = (bhavas: NorthIndianBhavaLifeAspect[], num: number) =>
  bhavas.find((b) => b.houseNumber === num) || bhavas[0];

const MOVABLE_SIGNS = ['Mesha', 'Karka', 'Tula', 'Makara'];
const DUAL_SIGNS = ['Mithuna', 'Kanya', 'Dhanu', 'Meena'];

const TableWrap = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
    <table className="w-full text-left text-[13.5px] border-collapse">
      <thead>
        <tr className="bg-stone-50 border-b border-stone-200">
          <th colSpan={10} className="px-3.5 py-2.5 font-vedic font-black text-stone-900 text-[15px]">
            {title}
          </th>
        </tr>
      </thead>
      {children}
    </table>
  </div>
);

// ==========================================
// 1. BUSINESS & ENTERPRISE TAB
// ==========================================
export function BusinessDomainTab({
  seekerName,
  allTwelveBhavas,
  probabilities,
  guidance,
  onInspectHouse,
}: SharedDomainProps) {
  const h2 = getHouse(allTwelveBhavas, 2);
  const h7 = getHouse(allTwelveBhavas, 7);
  const h10 = getHouse(allTwelveBhavas, 10);
  const h11 = getHouse(allTwelveBhavas, 11);

  const bizProb = findProb(probabilities, 'business');
  const bizStartProb = findProb(probabilities, 'business_start_inception');
  const biz = guidance.businessStartGuidance;
  const partner = guidance.businessPartnerGuidance;
  const finRisk = guidance.financialRiskGuidance;
  const sectors = guidance.occupation.businessSectors;
  const split = guidance.occupation.independentVsJobRatio;

  return (
    <div className="space-y-3">
      <TableWrap title={`Business & Entrepreneurship (${seekerName})`}>
        <tbody className="divide-y divide-stone-100 text-stone-800">
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500 w-1/3">Business vs Job Split</td>
            <td className="px-3.5 py-2 font-bold">Business: {split.business}% • Salaried Job: {split.salariedJob}%</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Ownership Split</td>
            <td className="px-3.5 py-2 font-bold">Solo: {biz.soleVsPartnerSplit.sole}% • Partnership: {biz.soleVsPartnerSplit.partnership}%</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Startup Viability</td>
            <td className="px-3.5 py-2 font-bold text-emerald-700">{biz.startupViabilityScore}% {bizProb ? `(Overall Business Score: ${bizProb.probability}%)` : ''}</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Key Houses</td>
            <td className="px-3.5 py-2 space-x-3">
              {[h2, h7, h10, h11].map((h) => (
                <button
                  key={h.houseNumber}
                  type="button"
                  onClick={() => onInspectHouse(h.houseNumber)}
                  className="underline text-[#9E2A33] font-semibold cursor-pointer"
                >
                  H{h.houseNumber} ({h.rasiName}, {h.strengthScore}%)
                </button>
              ))}
            </td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Capital &amp; Debt Risk</td>
            <td className="px-3.5 py-2">{biz.debtVsBootstrapVerdict} — Risk: <strong>{finRisk.debtRiskLevel}</strong>. {finRisk.loanAndDebtGuidance}</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Launch Window</td>
            <td className="px-3.5 py-2">{biz.optimalLaunchWindow}{bizStartProb ? ` • ${bizStartProb.timingWindow}` : ''}</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Partner Signs</td>
            <td className="px-3.5 py-2">{partner.idealPartnerSigns.join(', ')} (Compatibility: {partner.partnershipSuccessScore}%)</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Desk Vastu &amp; Day</td>
            <td className="px-3.5 py-2">Facing: {guidance.vastuAndDirections.workDeskFacing} • Day: {guidance.vastuAndDirections.luckyDay} • Color: {guidance.vastuAndDirections.luckyColor}</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Caution</td>
            <td className="px-3.5 py-2 text-rose-800">{finRisk.guarantorWarning}</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Remedy</td>
            <td className="px-3.5 py-2">{h10.predictions.vedicRemedy.mantra} • {h2.predictions.vedicRemedy.deityOrDonation}</td>
          </tr>
        </tbody>
      </TableWrap>

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="w-full text-left text-[13.5px] border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-stone-700 font-bold">
              <th className="px-3.5 py-2">Business Sector</th>
              <th className="px-3.5 py-2">Score</th>
              <th className="px-3.5 py-2">Ruling Planets</th>
              <th className="px-3.5 py-2">Verdict</th>
              <th className="px-3.5 py-2">Rationale</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-stone-800">
            {sectors.map((sec, idx) => (
              <tr key={idx}>
                <td className="px-3.5 py-2 font-bold">{sec.sector}</td>
                <td className="px-3.5 py-2 font-bold text-emerald-700">{sec.suitabilityScore}%</td>
                <td className="px-3.5 py-2">{sec.rulingPlanets.join(', ')}</td>
                <td className="px-3.5 py-2">{sec.verdict}</td>
                <td className="px-3.5 py-2 text-stone-700">{sec.rationale}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ==========================================
// 2. PROPERTY, REAL ESTATE & ASSETS TAB
// ==========================================
export function PropertyDomainTab({
  seekerName,
  allTwelveBhavas,
  probabilities,
  guidance,
  onInspectHouse,
}: SharedDomainProps) {
  const h4 = getHouse(allTwelveBhavas, 4);
  const h2 = getHouse(allTwelveBhavas, 2);
  const buyProb = findProb(probabilities, 'property_purchase');
  const saleProb = findProb(probabilities, 'property_sale');
  const vehicleProb = findProb(probabilities, 'luxury_vehicles');
  const vastu = guidance.vastuAndDirections;

  return (
    <div className="space-y-3">
      <TableWrap title={`Property, Real Estate & Vehicles (${seekerName})`}>
        <tbody className="divide-y divide-stone-100 text-stone-800">
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500 w-1/3">4th House (Estate)</td>
            <td className="px-3.5 py-2">
              <button type="button" onClick={() => onInspectHouse(4)} className="underline text-[#9E2A33] font-bold cursor-pointer">
                H4 {h4.rasiName} (Lord: {h4.signLord}) — {h4.strengthScore}%
              </button>
              {' '}• Karaka: {h4.naturalKaraka.planet} ({h4.naturalKaraka.status})
            </td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Asset Pattern</td>
            <td className="px-3.5 py-2">{guidance.lifeAspects.housesProperty} (2nd house stability: {h2.strengthScore}%)</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Luxury Vehicles</td>
            <td className="px-3.5 py-2">{vehicleProb ? `${vehicleProb.probability}% — ${vehicleProb.verdict}` : 'Moderate'}</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Vastu Directions</td>
            <td className="px-3.5 py-2">Home Facing: <strong>{vastu.auspiciousFacing}</strong> • Sleeping Head: <strong>{vastu.sleepingHeadDirection}</strong></td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">4th House Reading</td>
            <td className="px-3.5 py-2">{h4.predictions.coreReading}</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Remedy</td>
            <td className="px-3.5 py-2">{h4.predictions.vedicRemedy.mantra} • {h4.predictions.vedicRemedy.dailyPractice}</td>
          </tr>
        </tbody>
      </TableWrap>

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="w-full text-left text-[13.5px] border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-stone-700 font-bold">
              <th className="px-3.5 py-2">Action</th>
              <th className="px-3.5 py-2">Score</th>
              <th className="px-3.5 py-2">Tier</th>
              <th className="px-3.5 py-2">Houses / Planets</th>
              <th className="px-3.5 py-2">Timing</th>
              <th className="px-3.5 py-2">Guidance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-stone-800">
            {[
              { label: 'Property Purchase', item: buyProb },
              { label: 'Property Sale', item: saleProb },
            ].map(({ label, item }) =>
              item ? (
                <tr key={label}>
                  <td className="px-3.5 py-2 font-bold">{label}</td>
                  <td className="px-3.5 py-2 font-bold text-emerald-700">{item.probability}%</td>
                  <td className="px-3.5 py-2">{item.probabilityTier}</td>
                  <td className="px-3.5 py-2">{item.governingHouses.map((h) => `H${h}`).join(', ')} / {item.keyPlanets.join(', ')}</td>
                  <td className="px-3.5 py-2">{item.timingWindow}</td>
                  <td className="px-3.5 py-2 text-stone-700">{item.verdict} {item.protectiveMeasures}</td>
                </tr>
              ) : null
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ==========================================
// 3. FAMILY, LINEAGE & RELATIONSHIPS TAB
// ==========================================
export function FamilyDomainTab({
  seekerName,
  allTwelveBhavas,
  probabilities,
  guidance,
  onInspectHouse,
}: SharedDomainProps) {
  const h2 = getHouse(allTwelveBhavas, 2);
  const h3 = getHouse(allTwelveBhavas, 3);
  const h4 = getHouse(allTwelveBhavas, 4);
  const h5 = getHouse(allTwelveBhavas, 5);
  const h7 = getHouse(allTwelveBhavas, 7);
  const h9 = getHouse(allTwelveBhavas, 9);

  const familyPillars = [
    { label: 'Kutumba & Lineage', bhava: h2 },
    { label: 'Mother & Home Bliss', bhava: h4 },
    { label: 'Siblings & Allies', bhava: h3 },
    { label: 'Children & Progeny', bhava: h5 },
    { label: 'Spouse & Marriage', bhava: h7 },
    { label: 'Father & Ancestors', bhava: h9 },
  ];

  const harmonyIndex = Math.round(
    (h2.strengthScore + h4.strengthScore + h5.strengthScore + h7.strengthScore + h9.strengthScore) / 5
  );
  const marriageProb = findProb(probabilities, 'marriage_time');
  const kidsProb = findProb(probabilities, 'kids_progeny');
  const loveDyn = guidance.loveAndMaritalDynamics;

  return (
    <div className="space-y-3">
      <TableWrap title={`Family & Lineage Summary (${seekerName})`}>
        <tbody className="divide-y divide-stone-100 text-stone-800">
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500 w-1/3">Family Harmony Index</td>
            <td className="px-3.5 py-2 font-bold text-emerald-700">{harmonyIndex}%</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Marriage Outlook</td>
            <td className="px-3.5 py-2">
              Love: <strong>{loveDyn.loveVsArrangedProbability.loveMarriage}%</strong> • Arranged: <strong>{loveDyn.loveVsArrangedProbability.arrangedMarriage}%</strong>
              {marriageProb ? ` — ${marriageProb.timingWindow}. ${marriageProb.verdict}` : ''}
            </td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Children &amp; Progeny</td>
            <td className="px-3.5 py-2">{kidsProb ? `${kidsProb.probability}% — ${kidsProb.verdict}` : '—'}</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Remedy</td>
            <td className="px-3.5 py-2">{h2.predictions.vedicRemedy.mantra} • {h2.predictions.vedicRemedy.deityOrDonation}</td>
          </tr>
        </tbody>
      </TableWrap>

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="w-full text-left text-[13.5px] border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-stone-700 font-bold">
              <th className="px-3.5 py-2">Relation</th>
              <th className="px-3.5 py-2">House</th>
              <th className="px-3.5 py-2">Sign &amp; Lord</th>
              <th className="px-3.5 py-2">Score</th>
              <th className="px-3.5 py-2">Reading</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-stone-800">
            {familyPillars.map(({ label, bhava }) => (
              <tr key={bhava.houseNumber}>
                <td className="px-3.5 py-2 font-bold whitespace-nowrap">{label}</td>
                <td className="px-3.5 py-2">
                  <button
                    type="button"
                    onClick={() => onInspectHouse(bhava.houseNumber)}
                    className="underline text-[#9E2A33] font-bold cursor-pointer"
                  >
                    H{bhava.houseNumber}
                  </button>
                </td>
                <td className="px-3.5 py-2 whitespace-nowrap">{bhava.rasiName} ({bhava.signLord} in H{bhava.bhaveshaPlacement.house})</td>
                <td className="px-3.5 py-2 font-bold text-emerald-700">{bhava.strengthScore}%</td>
                <td className="px-3.5 py-2 text-stone-700">{bhava.predictions.coreReading}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ==========================================
// 4. TRAVEL, PILGRIMAGE & FOREIGN SETTLEMENT TAB
// ==========================================
export function TravelDomainTab({
  seekerName,
  allTwelveBhavas,
  natalPlanets,
  probabilities,
  guidance,
  onInspectHouse,
}: SharedDomainProps) {
  const h3 = getHouse(allTwelveBhavas, 3);
  const h7 = getHouse(allTwelveBhavas, 7);
  const h9 = getHouse(allTwelveBhavas, 9);
  const h12 = getHouse(allTwelveBhavas, 12);

  const foreignProb = findProb(probabilities, 'foreign_settlement');
  const fvm = guidance.foreignVsMotherland;

  const rahuPlanet = natalPlanets.find((p) => p.name === 'Rahu');
  const moonPlanet = natalPlanets.find((p) => p.name === 'Chandra');

  const movableCount = [h3, h7, h9, h12].filter((h) => MOVABLE_SIGNS.includes(h.rasiName)).length;
  const dualCount = [h3, h7, h9, h12].filter((h) => DUAL_SIGNS.includes(h.rasiName)).length;
  const mobilityIndex = Math.min(
    98,
    Math.round((h3.strengthScore + h9.strengthScore + h12.strengthScore) / 3 + movableCount * 5 + dualCount * 3)
  );

  const travelPillars = [
    { label: 'Short Travel & Work Trips', bhava: h3 },
    { label: 'Long Travel & Pilgrimage', bhava: h9 },
    { label: 'Foreign Lands & Settlement', bhava: h12 },
  ];

  return (
    <div className="space-y-3">
      <TableWrap title={`Travel & Foreign Settlement (${seekerName})`}>
        <tbody className="divide-y divide-stone-100 text-stone-800">
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500 w-1/3">Settlement Verdict</td>
            <td className="px-3.5 py-2 font-bold text-[#7A1C24]">{fvm.settlementVerdict}</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Foreign vs Motherland</td>
            <td className="px-3.5 py-2">Foreign Stay: <strong>{fvm.foreignStayProbability}%</strong> • Motherland: <strong>{fvm.motherlandProsperityScore}%</strong></td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Mobility Index</td>
            <td className="px-3.5 py-2">{mobilityIndex}% ({movableCount} movable signs) • Rahu H{rahuPlanet?.house || '—'}, Moon H{moonPlanet?.house || '—'}</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Favorable Directions</td>
            <td className="px-3.5 py-2">{fvm.favorableGlobalDirections.join(', ')}</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Prime Travel Window</td>
            <td className="px-3.5 py-2">{fvm.travelTiming}</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Summary &amp; Precaution</td>
            <td className="px-3.5 py-2">{fvm.rationale}{foreignProb ? ` ${foreignProb.protectiveMeasures}` : ''}</td>
          </tr>
          <tr>
            <td className="px-3.5 py-2 font-semibold text-stone-500">Remedy</td>
            <td className="px-3.5 py-2">{h9.predictions.vedicRemedy.mantra} • {h12.predictions.vedicRemedy.deityOrDonation}</td>
          </tr>
        </tbody>
      </TableWrap>

      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="w-full text-left text-[13.5px] border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-stone-700 font-bold">
              <th className="px-3.5 py-2">Travel Type</th>
              <th className="px-3.5 py-2">House</th>
              <th className="px-3.5 py-2">Sign &amp; Lord</th>
              <th className="px-3.5 py-2">Score</th>
              <th className="px-3.5 py-2">Reading</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-stone-800">
            {travelPillars.map(({ label, bhava }) => (
              <tr key={bhava.houseNumber}>
                <td className="px-3.5 py-2 font-bold whitespace-nowrap">{label}</td>
                <td className="px-3.5 py-2">
                  <button
                    type="button"
                    onClick={() => onInspectHouse(bhava.houseNumber)}
                    className="underline text-[#9E2A33] font-bold cursor-pointer"
                  >
                    H{bhava.houseNumber}
                  </button>
                </td>
                <td className="px-3.5 py-2 whitespace-nowrap">{bhava.rasiName} ({bhava.signLord} in H{bhava.bhaveshaPlacement.house})</td>
                <td className="px-3.5 py-2 font-bold text-emerald-700">{bhava.strengthScore}%</td>
                <td className="px-3.5 py-2 text-stone-700">{bhava.predictions.coreReading}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

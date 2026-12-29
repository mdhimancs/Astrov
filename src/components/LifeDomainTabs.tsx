import React from 'react';
import {
  Briefcase,
  Home,
  Users,
  Plane,
  Compass,
  Shield,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  TrendingUp,
  Car,
  Heart,
  Baby,
  Globe,
  MapPin,
  Building2,
} from 'lucide-react';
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

const ScoreBar = ({ score, colorClass = 'bg-amber-500' }: { score: number; colorClass?: string }) => (
  <div className="flex items-center space-x-2">
    <div className="flex-1 bg-stone-200/80 h-2 rounded-full overflow-hidden">
      <div
        className={`${colorClass} h-full rounded-full transition-all duration-300`}
        style={{ width: `${Math.max(0, Math.min(100, score))}%` }}
      />
    </div>
    <span className="font-bold text-stone-800 text-[10.5px] w-8 text-right">{score}%</span>
  </div>
);

const MOVABLE_SIGNS = ['Mesha', 'Karka', 'Tula', 'Makara'];
const DUAL_SIGNS = ['Mithuna', 'Kanya', 'Dhanu', 'Meena'];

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
    <div className="space-y-2.5">
      {/* Header Card */}
      <div className="bg-gradient-to-r from-[#FFFEFC] via-[#FDFBF7] to-[#FFFEFC] text-stone-900 p-3 rounded-xl border border-stone-200/80 shadow-xs space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-amber-50 text-amber-800 border border-amber-200/80">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-vedic font-black text-amber-950 text-[14.5px]">
                Business, Trade &amp; Entrepreneurship ({seekerName})
              </h2>
              <p className="text-[11px] text-stone-600">
                Parashari analysis of the 7th (trade &amp; partners), 10th (enterprise), 11th (gains) &amp; 2nd (capital) houses
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {bizProb && (
              <span className="px-2.5 py-1 rounded bg-amber-50 text-amber-900 text-[10.5px] font-bold border border-amber-200/80">
                Business Score: {bizProb.probability}%
              </span>
            )}
            <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 text-[10.5px] font-bold border border-emerald-200/80">
              Startup Viability: {biz.startupViabilityScore}%
            </span>
          </div>
        </div>

        {/* KPI Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-stone-200/70 text-[10px]">
          <button
            onClick={() => onInspectHouse(7)}
            className="text-left bg-white hover:bg-[#FDFBF7] p-2 rounded border border-stone-200/70 transition-colors"
          >
            <span className="text-stone-500 uppercase text-[9px] font-semibold block">7th House (Trade)</span>
            <span className="text-amber-900 font-bold block">{h7.rasiName} • {h7.strengthScore}%</span>
          </button>
          <button
            onClick={() => onInspectHouse(10)}
            className="text-left bg-white hover:bg-[#FDFBF7] p-2 rounded border border-stone-200/70 transition-colors"
          >
            <span className="text-stone-500 uppercase text-[9px] font-semibold block">10th House (Karma)</span>
            <span className="text-amber-900 font-bold block">{h10.rasiName} • {h10.strengthScore}%</span>
          </button>
          <button
            onClick={() => onInspectHouse(11)}
            className="text-left bg-white hover:bg-[#FDFBF7] p-2 rounded border border-stone-200/70 transition-colors"
          >
            <span className="text-stone-500 uppercase text-[9px] font-semibold block">11th House (Profit)</span>
            <span className="text-emerald-700 font-bold block">{h11.rasiName} • {h11.strengthScore}%</span>
          </button>
          <div className="bg-white p-2 rounded border border-stone-200/70">
            <span className="text-stone-500 uppercase text-[9px] font-semibold block">Debt Risk Level</span>
            <span className="text-stone-900 font-bold block truncate">{finRisk.debtRiskLevel}</span>
          </div>
        </div>
      </div>

      {/* Business vs Job & Sole vs Partnership Splits */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div className="bg-white/95 p-3 rounded-xl border border-stone-200/80 shadow-2xs space-y-2">
          <span className="font-vedic font-bold text-[12px] text-amber-950 block border-b border-stone-200/60 pb-1">
            Independent Business vs Salaried Career
          </span>
          <div className="space-y-1.5 text-[10.5px]">
            <div>
              <div className="flex justify-between mb-0.5 text-stone-700">
                <span className="font-semibold">Independent Business</span>
                <span className="font-bold text-amber-900">{split.business}%</span>
              </div>
              <ScoreBar score={split.business} colorClass="bg-amber-500" />
            </div>
            <div>
              <div className="flex justify-between mb-0.5 text-stone-700">
                <span className="font-semibold">Salaried / Corporate Role</span>
                <span className="font-bold text-stone-700">{split.salariedJob}%</span>
              </div>
              <ScoreBar score={split.salariedJob} colorClass="bg-stone-400" />
            </div>
          </div>
          {bizProb && (
            <p className="text-[10.5px] text-stone-700 leading-snug bg-[#FDFBF7] p-2 rounded border border-stone-200/60">
              {bizProb.detailedAnalysis}
            </p>
          )}
        </div>

        <div className="bg-white/95 p-3 rounded-xl border border-stone-200/80 shadow-2xs space-y-2">
          <span className="font-vedic font-bold text-[12px] text-amber-950 block border-b border-stone-200/60 pb-1">
            Ownership Structure &amp; Capital Approach
          </span>
          <div className="space-y-1.5 text-[10.5px]">
            <div>
              <div className="flex justify-between mb-0.5 text-stone-700">
                <span className="font-semibold">Solo Proprietorship</span>
                <span className="font-bold text-emerald-800">{biz.soleVsPartnerSplit.sole}%</span>
              </div>
              <ScoreBar score={biz.soleVsPartnerSplit.sole} colorClass="bg-emerald-500" />
            </div>
            <div>
              <div className="flex justify-between mb-0.5 text-stone-700">
                <span className="font-semibold">Joint Venture / Partnership</span>
                <span className="font-bold text-amber-900">{biz.soleVsPartnerSplit.partnership}%</span>
              </div>
              <ScoreBar score={biz.soleVsPartnerSplit.partnership} colorClass="bg-amber-400" />
            </div>
          </div>
          <div className="bg-[#FDFBF7] p-2 rounded border border-stone-200/60 text-[10.5px] space-y-1">
            <div className="flex justify-between">
              <span className="font-semibold text-stone-600">Capital Verdict:</span>
              <span className="font-bold text-amber-950">{biz.debtVsBootstrapVerdict}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold text-stone-600">Optimal Launch Window:</span>
              <span className="text-emerald-800 font-semibold">{biz.optimalLaunchWindow}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Best Business Sectors */}
      <div className="bg-white/95 p-3 rounded-xl border border-stone-200/80 shadow-2xs space-y-2">
        <div className="flex items-center justify-between border-b border-stone-200/60 pb-1.5">
          <div className="flex items-center space-x-1.5">
            <TrendingUp className="w-4 h-4 text-amber-800" />
            <h3 className="font-vedic font-bold text-[12.5px] text-amber-950">
              Most Favorable Business Sectors
            </h3>
          </div>
          <span className="text-[10px] text-stone-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/70">
            Ranked by natal planet strength
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
          {sectors.map((sec, idx) => (
            <div key={idx} className="bg-[#FDFBF7] p-2.5 rounded-lg border border-stone-200/70 space-y-1.5">
              <div className="flex items-start justify-between gap-1.5">
                <div>
                  <span className="font-bold text-stone-900 text-[11.5px] block">{sec.sector}</span>
                  <span className="text-[9.5px] text-stone-500">{sec.sanskritTitle}</span>
                </div>
                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-950 border border-amber-300/70 text-[10px] font-bold shrink-0">
                  {sec.suitabilityScore}%
                </span>
              </div>
              <p className="text-[10px] text-stone-700 leading-snug">{sec.rationale}</p>
              <div className="pt-1 border-t border-stone-200/60 flex items-center justify-between text-[9.5px] text-stone-600">
                <span>Rulers: {sec.rulingPlanets.join(', ')}</span>
                <span className="text-emerald-800 font-medium">{sec.verdict}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Partnership & Financial Risk Guidance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div className="bg-white/95 p-3 rounded-xl border border-stone-200/80 shadow-2xs space-y-2">
          <span className="font-vedic font-bold text-[12px] text-amber-950 flex items-center space-x-1.5 border-b border-stone-200/60 pb-1">
            <Users className="w-3.5 h-3.5 text-amber-800" />
            <span>Business Partner Compatibility ({partner.partnershipSuccessScore}%)</span>
          </span>
          <div className="text-[10px] space-y-1.5">
            <div>
              <span className="font-semibold text-stone-600 block mb-0.5">Ideal Partner Signs:</span>
              <div className="flex flex-wrap gap-1">
                {partner.idealPartnerSigns.map((s, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200/70 font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <span className="font-semibold text-stone-600 block mb-0.5">Essential Traits:</span>
              <ul className="space-y-0.5 text-stone-700">
                {partner.essentialTraits.map((t, i) => (
                  <li key={i} className="flex items-start space-x-1.5">
                    <CheckCircle2 className="w-3 h-3 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <span className="font-semibold text-rose-800 block mb-0.5">Red Flags to Avoid:</span>
              <ul className="space-y-0.5 text-stone-700">
                {partner.criticalRedFlags.map((r, i) => (
                  <li key={i} className="flex items-start space-x-1.5">
                    <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-white/95 p-3 rounded-xl border border-stone-200/80 shadow-2xs space-y-2">
          <span className="font-vedic font-bold text-[12px] text-amber-950 flex items-center space-x-1.5 border-b border-stone-200/60 pb-1">
            <Shield className="w-3.5 h-3.5 text-amber-800" />
            <span>Launch Readiness, Desk Vastu &amp; Remedies</span>
          </span>
          <div className="grid grid-cols-3 gap-1.5 text-[10px]">
            <div className="bg-[#FDFBF7] p-1.5 rounded border border-stone-200/70">
              <span className="text-stone-500 block">Desk Facing</span>
              <span className="font-bold text-stone-900">{guidance.vastuAndDirections.workDeskFacing}</span>
            </div>
            <div className="bg-[#FDFBF7] p-1.5 rounded border border-stone-200/70">
              <span className="text-stone-500 block">Power Day</span>
              <span className="font-bold text-stone-900">{guidance.vastuAndDirections.luckyDay}</span>
            </div>
            <div className="bg-[#FDFBF7] p-1.5 rounded border border-stone-200/70">
              <span className="text-stone-500 block">Lucky Hue</span>
              <span className="font-bold text-stone-900 truncate block">{guidance.vastuAndDirections.luckyColor}</span>
            </div>
          </div>
          <div className="text-[10px] space-y-1 bg-[#FDFBF7] p-2 rounded border border-stone-200/60">
            <span className="font-semibold text-amber-950 block">Loan &amp; Debt Caution:</span>
            <p className="text-stone-700 leading-snug">{finRisk.loanAndDebtGuidance}</p>
            <p className="text-rose-800 leading-snug font-medium">{finRisk.guarantorWarning}</p>
          </div>
          <div className="text-[10px] space-y-1 bg-amber-50/40 p-2 rounded border border-amber-200/70">
            <span className="font-semibold text-amber-950 block">Remedial Support (2nd &amp; 10th Lords):</span>
            <p className="text-stone-700"><span className="font-semibold">Mantra:</span> {h10.predictions.vedicRemedy.mantra}</p>
            <p className="text-stone-700"><span className="font-semibold">Capital Remedy:</span> {h2.predictions.vedicRemedy.deityOrDonation}</p>
          </div>
          {bizStartProb && (
            <p className="text-[10px] text-stone-600 flex items-center space-x-1">
              <Clock className="w-3 h-3 text-amber-800 shrink-0" />
              <span><strong className="text-stone-800">Key Trigger Window:</strong> {bizStartProb.timingWindow}</span>
            </p>
          )}
        </div>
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
    <div className="space-y-2.5">
      {/* Header Card */}
      <div className="bg-gradient-to-r from-[#FFFEFC] via-[#FDFBF7] to-[#FFFEFC] text-stone-900 p-3 rounded-xl border border-stone-200/80 shadow-xs space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-amber-50 text-amber-800 border border-amber-200/80">
              <Home className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-vedic font-black text-amber-950 text-[14.5px]">
                Property, Real Estate, Vehicles &amp; Home Peace ({seekerName})
              </h2>
              <p className="text-[11px] text-stone-600">
                4th House (Sukha &amp; Bhumi Bhava), Mangal (land karaka) &amp; Shukra (vehicles/comforts) assessment
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {buyProb && (
              <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 text-[10.5px] font-bold border border-emerald-200/80">
                Purchase Favor: {buyProb.probability}%
              </span>
            )}
            {saleProb && (
              <span className="px-2.5 py-1 rounded bg-amber-50 text-amber-900 text-[10.5px] font-bold border border-amber-200/80">
                Sale Liquidity: {saleProb.probability}%
              </span>
            )}
          </div>
        </div>

        {/* KPI Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-stone-200/70 text-[10px]">
          <button
            onClick={() => onInspectHouse(4)}
            className="text-left bg-white hover:bg-[#FDFBF7] p-2 rounded border border-stone-200/70 transition-colors"
          >
            <span className="text-stone-500 uppercase text-[9px] font-semibold block">4th House (Estate)</span>
            <span className="text-amber-900 font-bold block">{h4.rasiName} ({h4.signLord}) • {h4.strengthScore}%</span>
          </button>
          <div className="bg-white p-2 rounded border border-stone-200/70">
            <span className="text-stone-500 uppercase text-[9px] font-semibold block">Bhumi Karaka Status</span>
            <span className="text-stone-900 font-bold block">{h4.naturalKaraka.planet} ({h4.naturalKaraka.status})</span>
          </div>
          <div className="bg-white p-2 rounded border border-stone-200/70">
            <span className="text-stone-500 uppercase text-[9px] font-semibold block">Luxury Vehicles</span>
            <span className="text-emerald-700 font-bold block">{vehicleProb ? `${vehicleProb.probability}% Favored` : 'Moderate'}</span>
          </div>
          <div className="bg-white p-2 rounded border border-stone-200/70">
            <span className="text-stone-500 uppercase text-[9px] font-semibold block">Home Facing (Vastu)</span>
            <span className="text-amber-900 font-bold block truncate">{vastu.auspiciousFacing}</span>
          </div>
        </div>
      </div>

      {/* Purchase vs Sale Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {[
          { item: buyProb, icon: Building2, title: 'Property Purchase & Acquisition', accent: 'bg-emerald-500' },
          { item: saleProb, icon: TrendingUp, title: 'Property Sale & Real Estate Liquidation', accent: 'bg-amber-500' },
        ].map(({ item, icon: Icon, title, accent }, idx) =>
          item ? (
            <div key={idx} className="bg-white/95 p-3 rounded-xl border border-stone-200/80 shadow-2xs space-y-2">
              <div className="flex items-center justify-between border-b border-stone-200/60 pb-1.5">
                <div className="flex items-center space-x-1.5">
                  <Icon className="w-4 h-4 text-amber-800" />
                  <span className="font-vedic font-bold text-[12px] text-amber-950">{title}</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200/70 text-[10px] font-bold">
                  {item.probabilityTier}
                </span>
              </div>

              <ScoreBar score={item.probability} colorClass={accent} />

              <p className="text-[10.5px] font-semibold text-stone-800">{item.verdict}</p>
              <p className="text-[10.5px] text-stone-700 leading-snug bg-[#FDFBF7] p-2 rounded border border-stone-200/60">
                {item.detailedAnalysis}
              </p>

              <div className="text-[10px] text-stone-600 flex flex-wrap gap-x-3 gap-y-1">
                <span><strong className="text-stone-800">Houses:</strong> {item.governingHouses.map((h) => `H${h}`).join(', ')}</span>
                <span><strong className="text-stone-800">Planets:</strong> {item.keyPlanets.join(', ')}</span>
              </div>

              <div className="bg-amber-50/40 p-2 rounded border border-amber-200/70 text-[10px] space-y-0.5">
                <span className="font-semibold text-amber-950 flex items-center space-x-1">
                  <Clock className="w-3 h-3 text-amber-800" />
                  <span>Timing Window: {item.timingWindow}</span>
                </span>
                <p className="text-stone-700">{item.protectiveMeasures}</p>
              </div>
            </div>
          ) : null
        )}
      </div>

      {/* 4th House Deep Reading & Vehicles/Vastu */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
        <div className="md:col-span-7 bg-white/95 p-3 rounded-xl border border-stone-200/80 shadow-2xs space-y-2">
          <div className="flex items-center justify-between border-b border-stone-200/60 pb-1.5">
            <span className="font-vedic font-bold text-[12px] text-amber-950">
              4th House Estate Synthesis &amp; Ancestral Wealth
            </span>
            <button
              onClick={() => onInspectHouse(4)}
              className="text-[10px] text-amber-900 hover:underline font-semibold"
            >
              Inspect H4 Dossier →
            </button>
          </div>
          <p className="text-[10.5px] text-stone-800 leading-relaxed">{h4.predictions.coreReading}</p>
          <p className="text-[10.5px] text-stone-700 leading-relaxed bg-[#FDFBF7] p-2 rounded border border-stone-200/60">
            <strong className="text-amber-950">Asset Accumulation Pattern (2nd &amp; 4th): </strong>
            {guidance.lifeAspects.housesProperty} (2nd house stability: {h2.strengthScore}%).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10px]">
            {h4.predictions.concreteManifestations.slice(0, 4).map((m, i) => (
              <div key={i} className="flex items-start space-x-1.5 bg-[#FDFBF7] p-1.5 rounded border border-stone-200/60">
                <CheckCircle2 className="w-3 h-3 text-emerald-700 shrink-0 mt-0.5" />
                <span className="text-stone-700 leading-tight">{m}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-5 bg-white/95 p-3 rounded-xl border border-stone-200/80 shadow-2xs space-y-2">
          <span className="font-vedic font-bold text-[12px] text-amber-950 flex items-center space-x-1.5 border-b border-stone-200/60 pb-1.5">
            <Car className="w-4 h-4 text-amber-800" />
            <span>Vehicles, Vastu &amp; Remedies</span>
          </span>
          {vehicleProb && (
            <div className="bg-[#FDFBF7] p-2 rounded border border-stone-200/70 space-y-1 text-[10px]">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-stone-800">Conveyance &amp; Luxury Vehicles</span>
                <span className="font-bold text-emerald-800">{vehicleProb.probability}%</span>
              </div>
              <ScoreBar score={vehicleProb.probability} colorClass="bg-emerald-500" />
              <p className="text-stone-700 leading-snug">{vehicleProb.verdict}</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-1.5 text-[10px]">
            <div className="bg-[#FDFBF7] p-1.5 rounded border border-stone-200/70">
              <span className="text-stone-500 block">Auspicious Entrance</span>
              <span className="font-bold text-stone-900">{vastu.auspiciousFacing}</span>
            </div>
            <div className="bg-[#FDFBF7] p-1.5 rounded border border-stone-200/70">
              <span className="text-stone-500 block">Sleeping Head Dir.</span>
              <span className="font-bold text-stone-900">{vastu.sleepingHeadDirection}</span>
            </div>
          </div>
          <div className="bg-amber-50/40 p-2 rounded border border-amber-200/70 text-[10px] space-y-1">
            <span className="font-semibold text-amber-950 block">Bhumi &amp; Griha Shanti Remedy:</span>
            <p className="text-stone-700"><span className="font-semibold">Mantra:</span> {h4.predictions.vedicRemedy.mantra}</p>
            <p className="text-stone-700"><span className="font-semibold">Practice:</span> {h4.predictions.vedicRemedy.dailyPractice}</p>
          </div>
        </div>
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
    { label: 'Kutumba & Lineage', bhava: h2, icon: Users, note: 'Immediate family, values & shared wealth' },
    { label: 'Mother & Home Bliss', bhava: h4, icon: Home, note: 'Emotional nourishment & domestic peace' },
    { label: 'Siblings & Allies', bhava: h3, icon: Sparkles, note: 'Younger siblings, mutual effort & bonds' },
    { label: 'Children & Progeny', bhava: h5, icon: Baby, note: 'Sanatan sukha, joy & creative legacy' },
    { label: 'Spouse & Partnership', bhava: h7, icon: Heart, note: 'Marital harmony & lifelong companionship' },
    { label: 'Father & Ancestors', bhava: h9, icon: Shield, note: 'Pitru blessings, lineage & elder guidance' },
  ];

  const harmonyIndex = Math.round(
    (h2.strengthScore + h4.strengthScore + h5.strengthScore + h7.strengthScore + h9.strengthScore) / 5
  );

  const marriageProb = findProb(probabilities, 'marriage_time');
  const kidsProb = findProb(probabilities, 'kids_progeny');
  const loveDyn = guidance.loveAndMaritalDynamics;

  return (
    <div className="space-y-2.5">
      {/* Header Card */}
      <div className="bg-gradient-to-r from-[#FFFEFC] via-[#FDFBF7] to-[#FFFEFC] text-stone-900 p-3 rounded-xl border border-stone-200/80 shadow-xs space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-amber-50 text-amber-800 border border-amber-200/80">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-vedic font-black text-amber-950 text-[14.5px]">
                Family, Lineage &amp; Domestic Harmony ({seekerName})
              </h2>
              <p className="text-[11px] text-stone-600">
                Integrated Kutumba reading spanning parents, siblings, spouse, children &amp; ancestral blessings
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 text-[10.5px] font-bold border border-emerald-200/80 shrink-0">
            Family Harmony Index: {harmonyIndex}%
          </span>
        </div>
      </div>

      {/* 6 Family Pillars Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {familyPillars.map(({ label, bhava, icon: Icon, note }) => (
          <div
            key={bhava.houseNumber}
            className="bg-white/95 p-3 rounded-xl border border-stone-200/80 shadow-2xs space-y-2 flex flex-col justify-between"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between border-b border-stone-200/60 pb-1">
                <div className="flex items-center space-x-1.5">
                  <Icon className="w-3.5 h-3.5 text-amber-800" />
                  <span className="font-vedic font-bold text-[12px] text-amber-950">{label}</span>
                </div>
                <button
                  onClick={() => onInspectHouse(bhava.houseNumber)}
                  className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200/70 text-[9.5px] font-bold hover:bg-amber-100"
                >
                  H{bhava.houseNumber}
                </button>
              </div>
              <ScoreBar
                score={bhava.strengthScore}
                colorClass={bhava.strengthScore >= 70 ? 'bg-emerald-500' : bhava.strengthScore >= 50 ? 'bg-amber-500' : 'bg-stone-400'}
              />
              <p className="text-[9.5px] text-stone-500 italic">{note}</p>
              <div className="text-[10px] text-stone-700">
                <strong className="text-stone-900">{bhava.rasiName}</strong> (Lord: {bhava.signLord} in H{bhava.bhaveshaPlacement.house}, {bhava.bhaveshaPlacement.dignity})
              </div>
              <p className="text-[10px] text-stone-700 leading-snug line-clamp-3">
                {bhava.predictions.coreReading}
              </p>
            </div>
            <div className="pt-1 border-t border-stone-200/60 text-[9.5px] text-stone-600 flex items-center space-x-1">
              <Clock className="w-3 h-3 text-amber-800 shrink-0" />
              <span className="truncate" title={bhava.predictions.timingAndDashas}>
                {bhava.predictions.timingAndDashas}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Marriage & Children Probabilities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div className="bg-white/95 p-3 rounded-xl border border-stone-200/80 shadow-2xs space-y-2">
          <span className="font-vedic font-bold text-[12px] text-amber-950 flex items-center space-x-1.5 border-b border-stone-200/60 pb-1">
            <Heart className="w-3.5 h-3.5 text-amber-800" />
            <span>Marriage &amp; Relationship Outlook</span>
          </span>
          <div className="grid grid-cols-2 gap-2 text-[10px]">
            <div className="bg-[#FDFBF7] p-2 rounded border border-stone-200/70">
              <span className="text-stone-500 block">Love Marriage</span>
              <span className="font-bold text-amber-900 text-[12px]">{loveDyn.loveVsArrangedProbability.loveMarriage}%</span>
            </div>
            <div className="bg-[#FDFBF7] p-2 rounded border border-stone-200/70">
              <span className="text-stone-500 block">Arranged / Family-Led</span>
              <span className="font-bold text-stone-800 text-[12px]">{loveDyn.loveVsArrangedProbability.arrangedMarriage}%</span>
            </div>
          </div>
          {marriageProb && (
            <p className="text-[10.5px] text-stone-700 leading-snug bg-[#FDFBF7] p-2 rounded border border-stone-200/60">
              <strong className="text-amber-950">Timing ({marriageProb.probability}%): </strong>
              {marriageProb.timingWindow}. {marriageProb.verdict}
            </p>
          )}
        </div>

        <div className="bg-white/95 p-3 rounded-xl border border-stone-200/80 shadow-2xs space-y-2">
          <span className="font-vedic font-bold text-[12px] text-amber-950 flex items-center space-x-1.5 border-b border-stone-200/60 pb-1">
            <Baby className="w-3.5 h-3.5 text-amber-800" />
            <span>Children, Progeny &amp; Kutumba Remedies</span>
          </span>
          {kidsProb && (
            <div className="bg-[#FDFBF7] p-2 rounded border border-stone-200/60 text-[10.5px] space-y-1">
              <div className="flex justify-between">
                <span className="font-semibold text-stone-800">Progeny Blessing Score</span>
                <span className="font-bold text-emerald-800">{kidsProb.probability}%</span>
              </div>
              <p className="text-stone-700 leading-snug">{kidsProb.verdict}</p>
            </div>
          )}
          <div className="bg-amber-50/40 p-2 rounded border border-amber-200/70 text-[10px] space-y-1">
            <span className="font-semibold text-amber-950 block">Family Harmony Remedy (2nd &amp; 4th Houses):</span>
            <p className="text-stone-700"><span className="font-semibold">Mantra:</span> {h2.predictions.vedicRemedy.mantra}</p>
            <p className="text-stone-700"><span className="font-semibold">Seva:</span> {h2.predictions.vedicRemedy.deityOrDonation}</p>
          </div>
        </div>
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
    { label: 'Short Travel & Work Trips', bhava: h3, icon: MapPin, subtitle: 'Frequent local/regional commutes & ventures' },
    { label: 'Long Travel & Pilgrimage', bhava: h9, icon: Compass, subtitle: 'Higher learning, spiritual journeys & global luck' },
    { label: 'Foreign Lands & Settlement', bhava: h12, icon: Globe, subtitle: 'Overseas residence, visas & cross-border life' },
  ];

  return (
    <div className="space-y-2.5">
      {/* Header Card */}
      <div className="bg-gradient-to-r from-[#FFFEFC] via-[#FDFBF7] to-[#FFFEFC] text-stone-900 p-3 rounded-xl border border-stone-200/80 shadow-xs space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-amber-50 text-amber-800 border border-amber-200/80">
              <Plane className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-vedic font-black text-amber-950 text-[14.5px]">
                Travel, Pilgrimage &amp; Foreign Settlement ({seekerName})
              </h2>
              <p className="text-[11px] text-stone-600">
                3rd (short journeys), 9th (long &amp; dharmic voyages) &amp; 12th (overseas residence) evaluation
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded bg-amber-50 text-amber-900 text-[10.5px] font-bold border border-amber-200/80 shrink-0">
            {fvm.settlementVerdict}
          </span>
        </div>

        {/* KPI Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-stone-200/70 text-[10px]">
          <div className="bg-white p-2 rounded border border-stone-200/70">
            <span className="text-stone-500 uppercase text-[9px] font-semibold block">Overall Mobility</span>
            <span className="text-amber-900 font-bold block">{mobilityIndex}% ({movableCount} Chara signs)</span>
          </div>
          <div className="bg-white p-2 rounded border border-stone-200/70">
            <span className="text-stone-500 uppercase text-[9px] font-semibold block">Foreign Stay Odds</span>
            <span className="text-emerald-700 font-bold block">{fvm.foreignStayProbability}%</span>
          </div>
          <div className="bg-white p-2 rounded border border-stone-200/70">
            <span className="text-stone-500 uppercase text-[9px] font-semibold block">Motherland Prosperity</span>
            <span className="text-stone-900 font-bold block">{fvm.motherlandProsperityScore}%</span>
          </div>
          <div className="bg-white p-2 rounded border border-stone-200/70">
            <span className="text-stone-500 uppercase text-[9px] font-semibold block">Key Travel Influencers</span>
            <span className="text-stone-900 font-bold block truncate">
              Rahu H{rahuPlanet?.house || '—'} • Moon H{moonPlanet?.house || '—'}
            </span>
          </div>
        </div>
      </div>

      {/* 3 Travel House Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {travelPillars.map(({ label, bhava, icon: Icon, subtitle }) => (
          <div
            key={bhava.houseNumber}
            className="bg-white/95 p-3 rounded-xl border border-stone-200/80 shadow-2xs space-y-2 flex flex-col justify-between"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between border-b border-stone-200/60 pb-1">
                <div className="flex items-center space-x-1.5">
                  <Icon className="w-3.5 h-3.5 text-amber-800" />
                  <span className="font-vedic font-bold text-[12px] text-amber-950">{label}</span>
                </div>
                <button
                  onClick={() => onInspectHouse(bhava.houseNumber)}
                  className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200/70 text-[9.5px] font-bold hover:bg-amber-100"
                >
                  H{bhava.houseNumber}
                </button>
              </div>
              <ScoreBar
                score={bhava.strengthScore}
                colorClass={bhava.strengthScore >= 70 ? 'bg-emerald-500' : 'bg-amber-500'}
              />
              <p className="text-[9.5px] text-stone-500 italic">{subtitle}</p>
              <div className="text-[10px] text-stone-700">
                <strong className="text-stone-900">{bhava.rasiName}</strong> (Lord: {bhava.signLord} in H{bhava.bhaveshaPlacement.house}, {bhava.bhaveshaPlacement.dignity})
              </div>
              <p className="text-[10px] text-stone-700 leading-snug line-clamp-3">
                {bhava.predictions.coreReading}
              </p>
            </div>
            <div className="pt-1 border-t border-stone-200/60 text-[9.5px] text-stone-600 flex items-center space-x-1">
              <Clock className="w-3 h-3 text-amber-800 shrink-0" />
              <span className="truncate" title={bhava.predictions.timingAndDashas}>
                {bhava.predictions.timingAndDashas}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Foreign vs Motherland & Directions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div className="bg-white/95 p-3 rounded-xl border border-stone-200/80 shadow-2xs space-y-2">
          <span className="font-vedic font-bold text-[12px] text-amber-950 flex items-center space-x-1.5 border-b border-stone-200/60 pb-1">
            <Globe className="w-3.5 h-3.5 text-amber-800" />
            <span>Foreign Stay vs Motherland Synthesis</span>
          </span>
          <div className="space-y-1.5 text-[10.5px]">
            <div>
              <div className="flex justify-between mb-0.5 text-stone-700">
                <span className="font-semibold">Foreign Stay &amp; Relocation</span>
                <span className="font-bold text-emerald-800">{fvm.foreignStayProbability}%</span>
              </div>
              <ScoreBar score={fvm.foreignStayProbability} colorClass="bg-emerald-500" />
            </div>
            <div>
              <div className="flex justify-between mb-0.5 text-stone-700">
                <span className="font-semibold">Native Motherland Prosperity</span>
                <span className="font-bold text-amber-900">{fvm.motherlandProsperityScore}%</span>
              </div>
              <ScoreBar score={fvm.motherlandProsperityScore} colorClass="bg-amber-500" />
            </div>
          </div>
          <p className="text-[10.5px] text-stone-700 leading-snug bg-[#FDFBF7] p-2 rounded border border-stone-200/60">
            {fvm.rationale}
          </p>
          <div>
            <span className="font-semibold text-stone-600 text-[10px] block mb-1">Favorable Travel Directions:</span>
            <div className="flex flex-wrap gap-1 text-[10px]">
              {fvm.favorableGlobalDirections.map((dir, i) => (
                <span key={i} className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200/70 font-medium">
                  {dir}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white/95 p-3 rounded-xl border border-stone-200/80 shadow-2xs space-y-2">
          <span className="font-vedic font-bold text-[12px] text-amber-950 flex items-center space-x-1.5 border-b border-stone-200/60 pb-1">
            <Shield className="w-3.5 h-3.5 text-amber-800" />
            <span>Timing Windows, Visa Factors &amp; Safe Travel Remedies</span>
          </span>
          <div className="bg-[#FDFBF7] p-2 rounded border border-stone-200/60 text-[10.5px] space-y-1">
            <div className="flex items-center space-x-1 font-semibold text-amber-950">
              <Clock className="w-3 h-3 text-amber-800" />
              <span>Prime Travel Window</span>
            </div>
            <p className="text-stone-700 leading-snug">{fvm.travelTiming}</p>
          </div>
          {foreignProb && (
            <div className="bg-[#FDFBF7] p-2 rounded border border-stone-200/60 text-[10px] space-y-1">
              <span className="font-semibold text-stone-800 block">{foreignProb.verdict}</span>
              <p className="text-stone-700 leading-snug">{foreignProb.protectiveMeasures}</p>
            </div>
          )}
          <div className="bg-amber-50/40 p-2 rounded border border-amber-200/70 text-[10px] space-y-1">
            <span className="font-semibold text-amber-950 block">Travel Protection Remedy (9th &amp; 12th Houses):</span>
            <p className="text-stone-700"><span className="font-semibold">Mantra:</span> {h9.predictions.vedicRemedy.mantra}</p>
            <p className="text-stone-700"><span className="font-semibold">Charity:</span> {h12.predictions.vedicRemedy.deityOrDonation}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

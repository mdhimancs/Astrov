import React, { useState } from 'react';
import {
  Compass,
  Sparkles,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Award,
  Heart,
  TrendingUp,
  Brain,
  Sun,
  Flame,
  CheckCircle2,
} from 'lucide-react';
import { ConciseLifeReading } from '../utils/conciseLifeReading';

interface ConciseLifeReadingCardProps {
  reading: ConciseLifeReading;
  onNavigateToLifeEvents?: () => void;
  onNavigateToUpay?: () => void;
  onNavigateToDasha?: () => void;
}

export function ConciseLifeReadingCard({
  reading,
  onNavigateToLifeEvents,
  onNavigateToUpay,
  onNavigateToDasha,
}: ConciseLifeReadingCardProps) {
  const [expandedPillarId, setExpandedPillarId] = useState<string | null>(null);

  const togglePillar = (id: string) => {
    setExpandedPillarId((prev) => (prev === id ? null : id));
  };

  const getPillarIcon = (id: string) => {
    switch (id) {
      case 'lagna_vitality':
        return <Sun className="w-4 h-4 text-[#C4554D]" />;
      case 'mind_emotions':
        return <Brain className="w-4 h-4 text-sky-700" />;
      case 'career_vocation':
        return <Award className="w-4 h-4 text-purple-700" />;
      case 'wealth_assets':
        return <TrendingUp className="w-4 h-4 text-emerald-700" />;
      case 'partnership_marriage':
        return <Heart className="w-4 h-4 text-rose-700" />;
      case 'dharma_soul_purpose':
        return <Sparkles className="w-4 h-4 text-amber-700" />;
      case 'timing_dasha_phase':
        return <Compass className="w-4 h-4 text-indigo-700" />;
      default:
        return <ShieldCheck className="w-4 h-4 text-stone-700" />;
    }
  };

  return (
    <div className="w-full space-y-4 text-stone-900">
      {/* 1. EXECUTIVE HOLISTIC SUMMARY BANNER */}
      <div className="rounded-xl border border-[#F0D6D1] bg-gradient-to-br from-[#FFF9F8] via-[#FFFEFD] to-[#FFF6F3] p-4 sm:p-5 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#F5E2DE] pb-3">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded bg-[#FFE6E0] text-[#7A1C24] font-bold text-[11px] uppercase tracking-wider border border-[#DF8A7E]">
                Parashari &amp; Jaimini Synthesis
              </span>
              <span className="text-[12px] font-medium text-stone-500">
                Core Astrological Blueprint
              </span>
            </div>
            <h2 className="font-vedic font-bold text-stone-950 text-[18px] sm:text-[20px] flex items-center gap-2">
              <span>Concise Life Reading</span>
              <span className="text-stone-400 font-normal text-[15px]">|</span>
              <span className="font-normal text-stone-700 text-[15px]">संक्षिप्त जीवन फलादेश</span>
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0 self-start sm:self-auto bg-white/80 backdrop-blur-sm border border-stone-200 rounded-lg px-3 py-1.5 shadow-3xs">
            <div className="text-right">
              <span className="text-[11px] font-semibold text-stone-500 block uppercase">Overall Life Potential</span>
              <span className="text-[18px] font-mono font-black text-[#9E2A33] leading-none">
                {reading.overallLifeScore} <span className="text-[13px] font-normal text-stone-500">/ 100</span>
              </span>
            </div>
            <div className="w-10 h-10 rounded-full border-2 border-emerald-500 flex items-center justify-center font-bold text-emerald-800 text-[12px] bg-emerald-50">
              {reading.overallLifeScore}%
            </div>
          </div>
        </div>

        {/* Quick Astrological Metrics Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-2 pt-1 text-[12.5px]">
          <div className="bg-white border border-stone-200 rounded px-2.5 py-1.5">
            <span className="text-stone-500 text-[11px] block font-medium">Ascendant (Lagna)</span>
            <span className="font-bold text-stone-900">{reading.lagnaSign} ({reading.lagnaLord})</span>
          </div>
          <div className="bg-white border border-stone-200 rounded px-2.5 py-1.5">
            <span className="text-stone-500 text-[11px] block font-medium">Moon Sign &amp; Star</span>
            <span className="font-bold text-stone-900">{reading.moonSign} • {reading.moonNakshatra}</span>
          </div>
          <div className="bg-white border border-stone-200 rounded px-2.5 py-1.5">
            <span className="text-stone-500 text-[11px] block font-medium">Sun Sign (Surya)</span>
            <span className="font-bold text-stone-900">{reading.sunSign}</span>
          </div>
          <div className="bg-white border border-stone-200 rounded px-2.5 py-1.5">
            <span className="text-stone-500 text-[11px] block font-medium">Atmakaraka (Soul Planet)</span>
            <span className="font-bold text-[#7A1C24]">{reading.atmakaraka.planet} (House {reading.atmakaraka.house})</span>
          </div>
          <div className="col-span-2 sm:col-span-4 lg:col-span-1 bg-white border border-stone-200 rounded px-2.5 py-1.5">
            <span className="text-stone-500 text-[11px] block font-medium">Dominant Element</span>
            <span className="font-bold text-amber-900">{reading.dominantElement}</span>
          </div>
        </div>

        {/* Holistic Executive Synthesis Paragraph */}
        <div className="bg-white border border-[#EED7D2] rounded-lg p-3 text-[13.5px] text-stone-800 leading-relaxed">
          <p className="font-medium text-stone-900 mb-1 flex items-center gap-1.5 text-[14px]">
            <Sparkles className="w-4 h-4 text-[#9E2A33]" />
            <span>Executive Life Synthesis:</span>
          </p>
          <p>{reading.executiveSummary}</p>
        </div>
      </div>

      {/* 2. THE 7 LIFE PILLARS — ACCORDION & DETAILED SNAPSHOTS */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-vedic font-bold text-stone-900 text-[16px]">
            The 7 Pillars of Life Destiny
          </h3>
          <span className="text-[12px] text-stone-500 font-medium">
            Click any pillar to explore calculations &amp; strategic guidance
          </span>
        </div>

        <div className="space-y-2">
          {reading.pillars.map((pillar) => {
            const isExpanded = expandedPillarId === pillar.id;

            return (
              <div
                key={pillar.id}
                className="rounded-xl border border-stone-200 bg-white transition-all overflow-hidden"
              >
                {/* Pillar Header / Toggle */}
                <button
                  type="button"
                  onClick={() => togglePillar(pillar.id)}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-stone-50/70 cursor-pointer transition-colors"
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div className="p-1.5 rounded-lg bg-stone-100 shrink-0">
                      {getPillarIcon(pillar.id)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-stone-900 text-[13.5px] truncate">
                          {pillar.sanskritName}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${pillar.badgeColor} shrink-0`}>
                          {pillar.keyVerdict}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-stone-600 truncate mt-0.5">
                        {pillar.headline}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 shrink-0 ml-2">
                    <div className="hidden sm:flex items-center space-x-1.5">
                      <span className="text-[12px] font-mono font-bold text-stone-700">
                        {pillar.strengthRating}%
                      </span>
                      <div className="w-16 bg-stone-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-[#9E2A33] h-full rounded-full"
                          style={{ width: `${pillar.strengthRating}%` }}
                        />
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-stone-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-stone-400" />
                    )}
                  </div>
                </button>

                {/* Pillar Expanded Content */}
                {isExpanded && (
                  <div className="px-3.5 pb-3.5 pt-1 border-t border-stone-100 space-y-3 bg-[#FCFAF8]">
                    <p className="text-[13px] text-stone-800 leading-relaxed">
                      {pillar.summary}
                    </p>

                    {/* Specific Astrological Metrics Table */}
                    <div className="overflow-x-auto border border-stone-200 rounded-lg bg-white">
                      <table className="w-full text-left text-[12.5px] border-collapse">
                        <tbody>
                          {pillar.specificDetails.map((detail, idx) => (
                            <tr
                              key={detail.label}
                              className={idx % 2 === 0 ? 'bg-white' : 'bg-stone-50/50'}
                            >
                              <td className="py-1.5 px-3 font-semibold text-stone-500 w-1/3 border-r border-stone-100">
                                {detail.label}
                              </td>
                              <td className="py-1.5 px-3 font-medium text-stone-900">
                                {detail.value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Actionable Guidance Note */}
                    <div className="flex items-start space-x-2 bg-amber-50/70 border border-amber-200 rounded-lg p-2.5 text-[12.5px] text-amber-950">
                      <CheckCircle2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-semibold text-amber-900">Strategic Guidance: </strong>
                        <span>{pillar.actionableGuidance}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. CHIEF LIFE QUESTIONS & CHART-BACKED ACTION PLANS */}
      {reading.chiefQuestions && reading.chiefQuestions.length > 0 && (
        <div className="space-y-3 pt-1">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-b border-stone-200 pb-2">
            <h3 className="font-vedic font-bold text-stone-950 text-[16px]">
              Chief Life Questions &amp; Strategic Chart Answers
            </h3>
            <span className="text-[12px] text-stone-500">
              High-Paying Job, Research, ₹100–200 Cr Portfolio, Impact, Marriage, In-Law Boundaries &amp; Protection from Enemies/Ill Fame
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {reading.chiefQuestions.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-xl border border-stone-200 bg-white p-4 space-y-2.5 shadow-2xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 border-b border-stone-100 pb-2">
                  <div>
                    <h4 className="font-bold text-stone-950 text-[14.5px]">
                      {idx + 1}. {item.question}
                    </h4>
                    <p className="text-[11.5px] font-mono text-[#7A1C24] mt-0.5">
                      Vedic Basis: {item.vedicBasis}
                    </p>
                  </div>
                  <span className="self-start shrink-0 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono font-bold text-[12px]">
                    Chart Support: {item.score}%
                  </span>
                </div>

                <p className="text-[13.5px] text-stone-800 leading-relaxed">
                  {item.directAnswer}
                </p>

                <div className="bg-[#FAF8F5] border border-stone-200 rounded-lg p-3 space-y-1.5">
                  <span className="text-[11.5px] font-bold uppercase tracking-wider text-stone-600 block">
                    Actionable Strategy
                  </span>
                  <ul className="list-disc pl-4 space-y-1 text-[13px] text-stone-700 leading-snug">
                    {item.actionPlan.map((step, sIdx) => (
                      <li key={sIdx}>{step}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-start space-x-2 bg-amber-50/70 border border-amber-200 rounded-lg p-2.5 text-[12.5px] text-amber-950">
                  <Sparkles className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-semibold text-amber-900">Targeted Vedic Upay: </strong>
                    <span>{item.vedicRemedy}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. TAILORED KARMIC REMEDIAL BLUEPRINT */}
      <div className="rounded-xl border border-stone-200 bg-white p-4 sm:p-5 space-y-3 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 border-b border-stone-100 pb-2">
          <h3 className="font-vedic font-bold text-stone-950 text-[16px] flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-[#9E2A33]" />
            <span>Essential Life Remedies &amp; Karmic Alignment</span>
          </h3>
          <span className="text-[12px] text-stone-500">
            Harmonizing Lagna Lord &amp; Core Atmakaraka
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[13px]">
          <div className="bg-[#FAF8F5] border border-stone-200 rounded-lg p-3 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
              Ishta Devata &amp; Daily Deity
            </span>
            <p className="font-bold text-stone-900">{reading.karmicRemedies.ishtaDevata}</p>
            <p className="text-[12px] text-stone-600 mt-1">
              Provides constant energetic shielding and clarifies decision-making during testing periods.
            </p>
          </div>

          <div className="bg-[#FAF8F5] border border-stone-200 rounded-lg p-3 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
              Primary Beej Mantra &amp; Stotra
            </span>
            <p className="font-mono font-bold text-[#7A1C24] text-[12.5px]">{reading.karmicRemedies.beejMantra}</p>
            <p className="text-[12px] text-stone-600 mt-1">
              Recite 108 times at dawn or during Brahma Muhurta facing East to fortify personal aura.
            </p>
          </div>

          <div className="bg-[#FAF8F5] border border-stone-200 rounded-lg p-3 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
              Benefic Gemstone &amp; Metal
            </span>
            <p className="font-bold text-stone-900">{reading.karmicRemedies.beneficGemMetal}</p>
            <p className="text-[12px] text-stone-600 mt-1">
              Wear on an auspicious planetary transit day after proper cleansing in raw milk and gangajal.
            </p>
          </div>

          <div className="bg-[#FAF8F5] border border-stone-200 rounded-lg p-3 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
              Auspicious Days &amp; Colors
            </span>
            <p className="font-bold text-stone-900">{reading.karmicRemedies.luckyColorsAndDays}</p>
            <p className="text-[12px] text-stone-600 mt-1">
              Use for critical career meetings, contract negotiations, and initiating key enterprises.
            </p>
          </div>
        </div>

        <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-3 text-[13px] text-emerald-950 flex items-start space-x-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold text-emerald-900">Core Karmic Daan &amp; Seva: </strong>
            <span>{reading.karmicRemedies.vitalKarmaGuidance}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

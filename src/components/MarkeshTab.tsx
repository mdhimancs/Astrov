import React, { useMemo } from 'react';
import { Shield, AlertTriangle, Flame, Compass, Sparkles, Award, Clock } from 'lucide-react';
import { UserProfile } from '../types';
import { VEDIC_RASIS } from '../data';

interface MarkeshTabProps {
  activeProfile: UserProfile;
  natalPlanets: any[];
  natalHouses: any[];
  lagnaRasi: number; // 1 to 12
  onNavigateToDasha?: () => void;
  onNavigateToUpay?: () => void;
}

// Mapping of Lagna rasi to 2nd house and 7th house lords
const LAGNA_MARAKA_DATA: Record<number, {
  lagnaName: string;
  lord: string;
  house2Sign: string;
  lord2: string;
  house7Sign: string;
  lord7: string;
  marakaSignificance: string;
  remedies: string[];
}> = {
  1: { // Aries
    lagnaName: 'Aries (Mesha)',
    lord: 'Mars (Mangal)',
    house2Sign: 'Taurus (Vrishabha)',
    lord2: 'Venus (Shukra)',
    house7Sign: 'Libra (Tula)',
    lord7: 'Venus (Shukra)',
    marakaSignificance: 'Venus as the lord of both 2nd and 7th houses is the supreme Maraka for Aries ascendants. Afflictions to Venus or its periods require careful health and financial prudence.',
    remedies: ['Perform Mahamrityunjaya Mantra Japa during challenging dasha periods', 'Donate white silk and white sweets on Fridays', 'Worship Goddess Mahalakshmi and Lord Shiva']
  },
  2: { // Taurus
    lagnaName: 'Taurus (Vrishabha)',
    lord: 'Venus (Shukra)',
    house2Sign: 'Gemini (Mithuna)',
    lord2: 'Mercury (Budha)',
    house7Sign: 'Scorpio (Vrishchika)',
    lord7: 'Mars (Mangal)',
    marakaSignificance: 'Mercury (2nd lord) and Mars (7th lord) act as primary Marakas. Mars also rules the 12th house (expenditure/loss), making Mars dasha particularly transformative.',
    remedies: ['Recite Vishnu Sahasranama for Mercury pacification', 'Perform Rudrabhishek on Mondays for Mars/Shiva harmony', 'Donate red lentils (masoor dal) on Tuesdays']
  },
  3: { // Gemini
    lagnaName: 'Gemini (Mithuna)',
    lord: 'Mercury (Budha)',
    house2Sign: 'Cancer (Karka)',
    lord2: 'Moon (Chandra)',
    house7Sign: 'Sagittarius (Dhanu)',
    lord7: 'Jupiter (Guru)',
    marakaSignificance: 'Moon and Jupiter hold Maraka responsibilities for Gemini. Jupiter also rules the 10th house, blending career peaks with transformational timing.',
    remedies: ['Offer milk and white flowers to Shiva Lingam on Mondays', 'Respect teachers and elders; donate yellow items on Thursdays', 'Maintain balanced emotional poise']
  },
  4: { // Cancer
    lagnaName: 'Cancer (Karka)',
    lord: 'Moon (Chandra)',
    house2Sign: 'Leo (Simha)',
    lord2: 'Sun (Surya)',
    house7Sign: 'Capricorn (Makara)',
    lord7: 'Saturn (Shani)',
    marakaSignificance: 'Sun and Saturn are the primary Marakas. Saturn as 7th and 8th lord is a potent functional malefic and Maraka for Cancerians.',
    remedies: ['Recite Aditya Hridaya Stotram on Sundays for Sun', 'Light a mustard oil lamp under a Peepal tree on Saturdays for Saturn', 'Perform Hanuman Chalisa daily']
  },
  5: { // Leo
    lagnaName: 'Leo (Simha)',
    lord: 'Sun (Surya)',
    house2Sign: 'Virgo (Kanya)',
    lord2: 'Mercury (Budha)',
    house7Sign: 'Aquarius (Kumbha)',
    lord7: 'Saturn (Shani)',
    marakaSignificance: 'Mercury and Saturn are the primary Marakas. Saturn rules 6th and 7th houses, combining debt/litigation energies with Maraka potential.',
    remedies: ['Feed stray dogs and help the elderly on Saturdays', 'Wear an energized Emerald only under expert Jyotish guidance if Mercury is benefic', 'Regular Pranayama and Surya Namaskar']
  },
  6: { // Virgo
    lagnaName: 'Virgo (Kanya)',
    lord: 'Mercury (Budha)',
    house2Sign: 'Libra (Tula)',
    lord2: 'Venus (Shukra)',
    house7Sign: 'Pisces (Meena)',
    lord7: 'Jupiter (Guru)',
    marakaSignificance: 'Venus and Jupiter act as Marakas. Venus rules 2nd and 9th houses, balancing fortune with wealth conservation.',
    remedies: ['Honor women and keep clean fragrant surroundings on Fridays', 'Donate turmeric and yellow lentils on Thursdays', 'Perform Vishnu Puja']
  },
  7: { // Libra
    lagnaName: 'Libra (Tula)',
    lord: 'Venus (Shukra)',
    house2Sign: 'Scorpio (Vrishchika)',
    lord2: 'Mars (Mangal)',
    house7Sign: 'Aries (Mesha)',
    lord7: 'Mars (Mangal)',
    marakaSignificance: 'Mars is the sole supreme Maraka for Libra ascendants as it rules both the 2nd and 7th houses. Mars periods require mindful conflict resolution and vitality care.',
    remedies: ['Worship Lord Hanuman daily with Hanuman Chalisa', 'Perform Mangal Shanti during Mars Mahadasha or Antardasha', 'Donate blood if medically fit or give charity on Tuesdays']
  },
  8: { // Scorpio
    lagnaName: 'Scorpio (Vrishchika)',
    lord: 'Mars (Mangal)',
    house2Sign: 'Sagittarius (Dhanu)',
    lord2: 'Jupiter (Guru)',
    house7Sign: 'Taurus (Vrishabha)',
    lord7: 'Venus (Shukra)',
    marakaSignificance: 'Jupiter and Venus function as Marakas. Venus rules 7th and 12th houses, making wealth and relationship sectors focal points during its sub-periods.',
    remedies: ['Observe fast on Thursdays and feed cows', 'Offer white sweets and water to Goddess Lakshmi on Fridays', 'Meditate on inner peace']
  },
  9: { // Sagittarius
    lagnaName: 'Sagittarius (Dhanu)',
    lord: 'Jupiter (Guru)',
    house2Sign: 'Capricorn (Makara)',
    lord2: 'Saturn (Shani)',
    house7Sign: 'Gemini (Mithuna)',
    lord7: 'Mercury (Budha)',
    marakaSignificance: 'Saturn and Mercury act as Marakas. Saturn rules 2nd and 3rd houses, carrying strong karmic and communication weight.',
    remedies: ['Chant Shani Beej Mantra on Saturday evenings', 'Recite Vishnu Sahasranama for Mercury', 'Practice disciplined daily routine']
  },
  10: { // Capricorn
    lagnaName: 'Capricorn (Makara)',
    lord: 'Saturn (Shani)',
    house2Sign: 'Aquarius (Kumbha)',
    lord2: 'Saturn (Shani)',
    house7Sign: 'Cancer (Karka)',
    lord7: 'Moon (Chandra)',
    marakaSignificance: 'Saturn (lagna and 2nd lord) and Moon (7th lord) are primary Marakas. Moon represents emotional fluctuations and public interactions during transit hits.',
    remedies: ['Wear Neelam only with expert consultation; otherwise worship Shani dev directly', 'Recite Chandra Beej Mantra on full moon nights', 'Provide assistance to dairy farmers or cattle']
  },
  11: { // Aquarius
    lagnaName: 'Aquarius (Kumbha)',
    lord: 'Saturn (Shani)',
    house2Sign: 'Pisces (Meena)',
    lord2: 'Jupiter (Guru)',
    house7Sign: 'Leo (Simha)',
    lord7: 'Sun (Surya)',
    marakaSignificance: 'Jupiter and Sun act as Marakas for Aquarius. Sun rules the 7th house, governing partnerships, authority clashes, and vitality.',
    remedies: ['Offer water to the rising Sun every morning', 'Donate yellow items on Thursdays for Jupiter', 'Maintain harmonious partnership ethics']
  },
  12: { // Pisces
    lagnaName: 'Pisces (Meena)',
    lord: 'Jupiter (Guru)',
    house2Sign: 'Aries (Mesha)',
    lord2: 'Mars (Mangal)',
    house7Sign: 'Virgo (Kanya)',
    lord7: 'Mercury (Budha)',
    marakaSignificance: 'Mars and Mercury act as Marakas. Mercury rules 4th and 7th houses, linking home environment and partnerships with Maraka activation.',
    remedies: ['Recite Hanuman Chalisa on Tuesdays', 'Chant Budha Gayatri Mantra on Wednesdays', 'Perform acts of selfless service']
  }
};

export function MarkeshTab({
  activeProfile,
  natalPlanets,
  natalHouses,
  lagnaRasi,
  onNavigateToDasha,
  onNavigateToUpay
}: MarkeshTabProps) {
  const marakaInfo = useMemo(() => {
    return LAGNA_MARAKA_DATA[lagnaRasi] || LAGNA_MARAKA_DATA[1];
  }, [lagnaRasi]);

  // Find planets occupying 2nd and 7th houses
  const planetsInH2 = useMemo(() => {
    return natalPlanets.filter((p: any) => p.house === 2);
  }, [natalPlanets]);

  const planetsInH7 = useMemo(() => {
    return natalPlanets.filter((p: any) => p.house === 7);
  }, [natalPlanets]);

  return (
    <div className="space-y-3 font-sans">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-stone-900 via-stone-950 to-amber-950 rounded-lg p-3 text-white border border-amber-900/50 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-vedic font-black text-[16px] text-amber-200 tracking-wide uppercase">
                Markesh &amp; Maraka Analysis ({marakaInfo.lagnaName})
              </h2>
              <p className="text-[12px] text-stone-300">
                Understanding Death-Inflicting Houses (2nd &amp; 7th Sthanas), Functional Malefics &amp; Vitality Protection
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onNavigateToDasha && (
              <button
                type="button"
                onClick={onNavigateToDasha}
                className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold text-[11.5px] transition-all cursor-pointer shadow-2xs flex items-center space-x-1"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Check Dasha Timing</span>
              </button>
            )}
            {onNavigateToUpay && (
              <button
                type="button"
                onClick={onNavigateToUpay}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white font-bold text-[11.5px] transition-all cursor-pointer border border-white/20 flex items-center space-x-1"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Remedies &amp; Upay</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Core Concepts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {/* 2nd House Maraka */}
        <div className="bg-white/90 rounded-lg border border-amber-200/90 p-2.5 space-y-2 shadow-2xs">
          <div className="flex items-center justify-between border-b border-stone-100 pb-1.5">
            <span className="font-vedic font-black text-amber-950 text-[13px] uppercase">
              2nd House (Dhana &amp; Maraka)
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-bold">
              Sign: {marakaInfo.house2Sign}
            </span>
          </div>
          <p className="text-[12px] text-stone-700 leading-snug">
            Ruled by <strong className="text-amber-950">{marakaInfo.lord2}</strong>. The 2nd house governs accumulated wealth, speech, family, and primary sustenance. As a Maraka sthana, its lord and occupant planets carry death-inflicting or severe exhaustion potential during unfavorable dasha periods.
          </p>
          <div className="pt-1 border-t border-stone-100">
            <span className="text-[11px] font-bold text-stone-900 block mb-0.5">Planets Occupying 2nd House:</span>
            {planetsInH2.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {planetsInH2.map((p: any) => (
                  <span key={p.name} className="px-1.5 py-0.5 rounded bg-amber-100/80 text-amber-950 text-[11px] font-bold">
                    {p.name} ({p.rasiName})
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-[11px] text-stone-500 italic">No planets occupying the 2nd house natively.</span>
            )}
          </div>
        </div>

        {/* 7th House Maraka */}
        <div className="bg-white/90 rounded-lg border border-amber-200/90 p-2.5 space-y-2 shadow-2xs">
          <div className="flex items-center justify-between border-b border-stone-100 pb-1.5">
            <span className="font-vedic font-black text-amber-950 text-[13px] uppercase">
              7th House (Kalatra &amp; Primary Maraka)
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-bold">
              Sign: {marakaInfo.house7Sign}
            </span>
          </div>
          <p className="text-[12px] text-stone-700 leading-snug">
            Ruled by <strong className="text-amber-950">{marakaInfo.lord7}</strong>. The 7th house is the strongest Maraka house in Vedic Astrology, representing partnerships, public dealings, and life expiration factors. Its lord requires careful pacification if afflicted.
          </p>
          <div className="pt-1 border-t border-stone-100">
            <span className="text-[11px] font-bold text-stone-900 block mb-0.5">Planets Occupying 7th House:</span>
            {planetsInH7.length > 0 ? (
              <div className="flex flex-wrap gap-1">
                {planetsInH7.map((p: any) => (
                  <span key={p.name} className="px-1.5 py-0.5 rounded bg-amber-100/80 text-amber-950 text-[11px] font-bold">
                    {p.name} ({p.rasiName})
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-[11px] text-stone-500 italic">No planets occupying the 7th house natively.</span>
            )}
          </div>
        </div>

        {/* Astrological Synthesis */}
        <div className="bg-gradient-to-br from-amber-50/90 via-[#FAF8F5] to-amber-100/50 rounded-lg border border-amber-300/80 p-2.5 space-y-2 shadow-2xs">
          <div className="flex items-center space-x-1.5 border-b border-amber-200/80 pb-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-800" />
            <span className="font-vedic font-black text-amber-950 text-[13px] uppercase">
              Maraka Synthesis &amp; Timing
            </span>
          </div>
          <p className="text-[11.5px] text-stone-800 leading-snug">
            {marakaInfo.marakaSignificance}
          </p>
          <div className="text-[11px] text-amber-900 font-semibold bg-amber-200/50 p-1.5 rounded border border-amber-300">
            💡 <span className="underline">Rule</span>: Maraka effects manifest primarily when the Dasha of the Maraka lord (or occupant) operates concurrently with afflictions in transit (such as Saturn or Rahu transiting over natal Maraka points).
          </div>
        </div>
      </div>

      {/* Recommended Upay & Pacification */}
      <div className="bg-white/95 rounded-lg border border-amber-200/90 p-3 space-y-2 shadow-2xs">
        <div className="flex items-center space-x-1.5 border-b border-stone-100 pb-1.5">
          <Sparkles className="w-4 h-4 text-amber-700" />
          <h3 className="font-vedic font-black text-stone-950 text-[13.5px] uppercase tracking-wider">
            Vedic Pacification &amp; Protection Upay for {marakaInfo.lagnaName}
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {marakaInfo.remedies.map((rem, idx) => (
            <div key={idx} className="bg-amber-50/60 rounded p-2 border border-amber-200/80 flex items-start space-x-2">
              <span className="w-5 h-5 rounded-full bg-amber-700 text-white text-[11px] font-black flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <p className="text-[11.5px] text-stone-800 font-medium leading-snug">
                {rem}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

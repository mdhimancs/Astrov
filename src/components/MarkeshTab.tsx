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
    <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-4">
      {/* Minimal Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
        <div>
          <h2 className="font-vedic font-bold text-stone-900">
            Markesh &amp; Maraka ({marakaInfo.lagnaName})
          </h2>
          <p className="text-stone-600 text-[12.5px]">
            {activeProfile?.name || 'Seeker'} · Lagna Lord: <strong>{marakaInfo.lord}</strong>
          </p>
        </div>

        <div className="flex items-center gap-3 text-[12.5px]">
          {onNavigateToDasha && (
            <button
              type="button"
              onClick={onNavigateToDasha}
              className="font-semibold text-[#9E2A33] hover:text-[#7A1C24] cursor-pointer"
            >
              Check Dasha Timing →
            </button>
          )}
          {onNavigateToUpay && (
            <button
              type="button"
              onClick={onNavigateToUpay}
              className="font-semibold text-[#9E2A33] hover:text-[#7A1C24] cursor-pointer"
            >
              Remedies &amp; Upay →
            </button>
          )}
        </div>
      </div>

      {/* Maraka Summary Table */}
      <div className="overflow-x-auto rounded-lg border border-stone-200">
        <table className="w-full text-left border-collapse">
          <thead className="bg-[#FAF8F5] border-b border-stone-200">
            <tr>
              <th className="px-3 py-2">House</th>
              <th className="px-3 py-2">Sign</th>
              <th className="px-3 py-2">Maraka Lord</th>
              <th className="px-3 py-2">Planets Occupying</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-stone-800">
            <tr>
              <td className="px-3 py-2 font-bold">2nd House (Dhana &amp; Maraka)</td>
              <td className="px-3 py-2">{marakaInfo.house2Sign}</td>
              <td className="px-3 py-2 font-semibold text-[#9E2A33]">{marakaInfo.lord2}</td>
              <td className="px-3 py-2">
                {planetsInH2.length > 0
                  ? planetsInH2.map((p: any) => `${p.name} (${p.rasiName})`).join(', ')
                  : 'None'}
              </td>
            </tr>
            <tr>
              <td className="px-3 py-2 font-bold">7th House (Primary Maraka)</td>
              <td className="px-3 py-2">{marakaInfo.house7Sign}</td>
              <td className="px-3 py-2 font-semibold text-[#9E2A33]">{marakaInfo.lord7}</td>
              <td className="px-3 py-2">
                {planetsInH7.length > 0
                  ? planetsInH7.map((p: any) => `${p.name} (${p.rasiName})`).join(', ')
                  : 'None'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Plain Synthesis & Rule */}
      <div className="space-y-1 text-stone-800 px-1">
        <p><strong>Summary:</strong> {marakaInfo.marakaSignificance}</p>
        <p className="text-stone-600">
          <strong>Rule:</strong> Maraka effects activate mainly when the Dasha of a Maraka lord or occupant coincides with difficult transits (such as Saturn or Rahu over natal Maraka points).
        </p>
      </div>

      {/* Remedies Table */}
      <div className="overflow-x-auto rounded-lg border border-stone-200">
        <table className="w-full text-left border-collapse">
          <thead className="bg-[#FAF8F5] border-b border-stone-200">
            <tr>
              <th className="px-3 py-2 w-12">#</th>
              <th className="px-3 py-2">Recommended Pacification &amp; Protection Upay</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-stone-800">
            {marakaInfo.remedies.map((rem, idx) => (
              <tr key={idx}>
                <td className="px-3 py-2 font-bold text-[#9E2A33]">{idx + 1}</td>
                <td className="px-3 py-2">{rem}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

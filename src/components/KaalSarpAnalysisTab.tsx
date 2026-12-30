import React, { useState, useMemo, useEffect } from 'react';
import { UserProfile, PlanetPosition } from '../types';
import { VEDIC_RASIS } from '../data';

interface KaalSarpAnalysisTabProps {
  currentProfile?: UserProfile;
  natalPlanets: PlanetPosition[];
  natalHouses: any[];
  lagnaRasi: number;
  onNavigateToUpay?: () => void;
  onNavigateToDasha?: () => void;
}

export interface KaalSarpTypeInfo {
  id: number;
  name: string;
  sanskritName: string;
  rahuHouse: number;
  ketuHouse: number;
  focusBhavas: string;
  coreEffects: string;
  careerImpact: string;
  maritalImpact: string;
  healthImpact: string;
  rajaYogaPotential: string;
  specificUpay: string[];
}

export const KAAL_SARP_YOGAS: KaalSarpTypeInfo[] = [
  {
    id: 1,
    name: 'Anant Kaal Sarp Yog',
    sanskritName: 'अनन्त कालसर्प योग',
    rahuHouse: 1,
    ketuHouse: 7,
    focusBhavas: '1st House (Self, Personality, Health) & 7th House (Spouse, Partnerships)',
    coreEffects: 'Intense mental restlessness, early identity struggle, self-doubt, and periodic health strain. Often delayed marriage or ideological friction with business partners.',
    careerImpact: 'Initial hurdles in career establishment until age 27. Post-maturity yields commanding executive leadership, individual autonomy, and public fame.',
    maritalImpact: 'Occasional misunderstandings with spouse due to unspoken expectations. Requires conscious warmth and transparent communication.',
    healthImpact: 'Nervous tension, headaches, and physical stamina fluctuations under severe professional deadlines.',
    rajaYogaPotential: 'Transforms the native into an indomitable self-made achiever with exceptional crisis-management capability.',
    specificUpay: [
      'Recite Maha Mrityunjaya Mantra 108 times daily facing East using a Pran-Pratishthit Rudraksha mala.',
      'Wear an authentic 8-Mukhi Rudraksha (Ganesha/Rahu pacifier) energized on Shukla Paksha Monday.',
      'Offer a small silver snake (Nag) to a Shiva Lingam on Nag Panchami or during solar eclipse.',
      'Avoid entering into unwritten verbal business partnerships without formal legal contracts.',
    ],
  },
  {
    id: 2,
    name: 'Kulik Kaal Sarp Yog',
    sanskritName: 'कुलिक कालसर्प योग',
    rahuHouse: 2,
    ketuHouse: 8,
    focusBhavas: '2nd House (Wealth, Speech, Family) & 8th House (Longevity, Inheritances)',
    coreEffects: 'Sudden financial volatility, friction with paternal family members, harsh or misunderstood speech, and vulnerability to impulsive dietary habits.',
    careerImpact: 'Income volatility in early career with sudden income windfalls followed by unexpected expenses. Excellent research, forensic, or financial audit success after age 33.',
    maritalImpact: 'Extended in-law family friction or property discussions causing domestic tension. Requires gentle speech and avoiding arguments over money.',
    healthImpact: 'Sensitivity in throat, vocal cords, teeth, and right eye. Need for moderate eating habits and low spice intake.',
    rajaYogaPotential: 'Sharp financial foresight, profound understanding of hidden asset flows, and high wealth accumulation in the second half of life.',
    specificUpay: [
      'Keep a solid silver square piece (4x4 cm) in your wallet or locker.',
      'Feed soaked bajra or grains to wild pigeons and birds daily on the terrace.',
      'Strictly avoid tobacco, alcohol, and abusive language to prevent Rahu afflictions on the 2nd house.',
      'Offer raw milk and 5 bilva leaves to Lord Shiva every Monday morning.',
    ],
  },
  {
    id: 3,
    name: 'Vasuki Kaal Sarp Yog',
    sanskritName: 'वासुकि कालसर्प योग',
    rahuHouse: 3,
    ketuHouse: 9,
    focusBhavas: '3rd House (Courage, Siblings, Commutes) & 9th House (Dharma, Fortune, Father)',
    coreEffects: 'Tension or distance with younger siblings, frequent outstation travels with delayed returns, and philosophical friction with orthodox traditions or mentors.',
    careerImpact: 'Tremendous marketing prowess, high entrepreneurial risk tolerance, and media acumen. Career surges ahead exponentially after age 36.',
    maritalImpact: 'Generally harmonious, though frequent professional travels can cause domestic loneliness. Involves shared spiritual pilgrimages.',
    healthImpact: 'Shoulder tightness, earache or hearing sensitivities, and respiratory bronchial stiffness under fatigue.',
    rajaYogaPotential: 'Gives the courage of a lion; native conquers markets through self-driven valor and independent initiative.',
    specificUpay: [
      'Wear a pure solid copper bracelet on the right wrist on a Tuesday morning.',
      'Recite the Hanuman Chalisa 3 times daily before stepping out for commercial negotiations.',
      'Plant a pomegranate or sweet fruit sapling in a temple courtyard or public park.',
      'Seek the blessings of elders and your father before commencing major new ventures.',
    ],
  },
  {
    id: 4,
    name: 'Shankhapal Kaal Sarp Yog',
    sanskritName: 'शंखपाल कालसर्प योग',
    rahuHouse: 4,
    ketuHouse: 10,
    focusBhavas: '4th House (Domestic Bliss, Mother, Land) & 10th House (Karma, Profession)',
    coreEffects: 'Emotional restlessness, frequent residential relocations, concern regarding mother’s vitality, real estate transaction bottlenecks, and vehicle breakdowns.',
    careerImpact: 'Frequent shifts in jobs, titles, or corporate offices before stabilizing. Reaches towering managerial or administrative authority post-42.',
    maritalImpact: 'Domestic peace easily disturbed by external professional stress. Home must be kept peaceful, uncluttered, and sacred.',
    healthImpact: 'Chest congestion, emotional hyperacidity, sleep disturbances, and erratic blood pressure during heavy transit stresses.',
    rajaYogaPotential: 'Exceptional capacity to mobilize mass organizations, lead municipal/corporate infrastructure, and build substantial land assets.',
    specificUpay: [
      'Pour raw cow milk mixed with gangajal around the root of a sacred Peepal tree on Saturdays.',
      'Immerse 4 dry coconuts with husks in clean running river water on Amavasya days.',
      'Touch your mother’s feet every morning to dissolve 4th house nodal afflictions.',
      'Place a bowl of raw sea salt in the Northeast corner of your living room to absorb negative Vastu vibrations.',
    ],
  },
  {
    id: 5,
    name: 'Padma Kaal Sarp Yog',
    sanskritName: 'पद्म कालसर्प योग',
    rahuHouse: 5,
    ketuHouse: 11,
    focusBhavas: '5th House (Intellect, Children, Creativity) & 11th House (Gains, Social Circle)',
    coreEffects: 'Obstacles or delays in higher collegiate education, anxiety regarding children or progeny, betrayal by opportunistic friends, and speculative stock market losses.',
    careerImpact: 'High intellectual creativity, strategic game theory mastery, and analytical innovation. Lucrative advisory and software breakthroughs after age 30.',
    maritalImpact: 'Requires mutual support regarding parenting philosophies. Children develop strong independent careers after early guidance.',
    healthImpact: 'Stomach ulceration, sluggish intestinal digestion, and ocular strain from excessive night reading.',
    rajaYogaPotential: 'Endows deep philosophical insight, poetic or technical genius, and spiritual mantra-siddhi.',
    specificUpay: [
      'Recite the Saraswati Stotram and Gayatri Mantra 24 times every morning at sunrise.',
      'Feed green spinach or fresh grass to cows (Gau Seva) on Wednesdays.',
      'Avoid speculative intraday stock trading, lottery tickets, and unhedged derivatives.',
      'Donate educational textbooks, stationery, and warm clothes to orphan children on Thursdays.',
    ],
  },
  {
    id: 6,
    name: 'Mahapadma Kaal Sarp Yog',
    sanskritName: 'महापद्म कालसर्प योग',
    rahuHouse: 6,
    ketuHouse: 12,
    focusBhavas: '6th House (Enemies, Debts, Litigation) & 12th House (Foreign Lands, Expenses)',
    coreEffects: 'Encounter with jealous competitors, recurring legal complications or tax disputes, temporary financial debts, and feeling drained by distant relatives.',
    careerImpact: 'Supreme "Shatru-Hanta" (destroyer of rivals) potential. Outstanding success in legal advocacy, surgery, cybersecurity, and international business.',
    maritalImpact: 'Health of spouse requires seasonal care; expenditure on travel and healthcare needs systematic budgeting.',
    healthImpact: 'Lower abdominal sensitivities, kidney filtration fatigue, and insomnia when work pressure mounts.',
    rajaYogaPotential: 'Every crisis and adversarial attack becomes a stepping stone to greater prominence, legal triumph, and global victory.',
    specificUpay: [
      'Feed stray black dogs with sweet mustard-oil rotis on Saturday evenings.',
      'Donate dark wool blankets and iron utensils to leprosy or destitute relief shelters.',
      'Recite the Batuk Bhairav Stotram or Maha Mrityunjaya Mantra on Tuesdays and Saturdays.',
      'Keep your bathroom and drainage vents spotlessly clean and free from water clogging.',
    ],
  },
  {
    id: 7,
    name: 'Takshak Kaal Sarp Yog',
    sanskritName: 'तक्षक कालसर्प योग',
    rahuHouse: 7,
    ketuHouse: 1,
    focusBhavas: '7th House (Kalatra, Marriage, Public Image) & 1st House (Self, Atma)',
    coreEffects: 'Delayed wedlock (often beyond age 28–30), temperamental mismatches with business partners, public scrutiny, and self-doubt counterbalanced by charismatic allure.',
    careerImpact: 'Massive public popularity and overseas commercial success, particularly in public relations, diplomacy, media, and foreign trade.',
    maritalImpact: 'Crucial to practice mutual non-judgmental space; both partners must refrain from secretive financial decisions.',
    healthImpact: 'Reproductive vitality, lower back stiffness, and dehydration during intense travel schedules.',
    rajaYogaPotential: 'Unlocks magnetic public charm, commanding trade negotiations, and global commercial recognition.',
    specificUpay: [
      'Perform traditional Rudrabhisheka with pure sugarcane juice and honey on Pradosha Vrat.',
      'Float 11 whole dry coconuts in a natural river stream on Amavasya facing South.',
      'Gift silver jewelry or white silk apparel to your wife on anniversaries and Karwa Chauth.',
      'Wear a silver ring with a natural Pearl or Moonstone on the little finger on a Monday night.',
    ],
  },
  {
    id: 8,
    name: 'Karkotak Kaal Sarp Yog',
    sanskritName: 'कर्कोटक कालसर्प योग',
    rahuHouse: 8,
    ketuHouse: 2,
    focusBhavas: '8th House (Ayush, Sudden Shocks, Occult) & 2nd House (Speech, Accumulated Wealth)',
    coreEffects: 'Subconscious fear of accidents, sudden unprovoked reputation challenges, delays in receiving ancestral inheritance, and sharp, defensive speech under pressure.',
    careerImpact: 'Phenomenal success in forensic science, intelligence, investigative journalism, petroleum, mining, and crisis leadership.',
    maritalImpact: 'Requires deep trust; family disputes over property must be resolved through calm legal arbitrations rather than emotional shouting.',
    healthImpact: 'Accident susceptibility during Mars-Rahu transits; chronic inflammation or piles/fistula vulnerability if eating overly spicy foods.',
    rajaYogaPotential: 'Gives the native an uncanny sixth sense, penetrating occult intuition, and legendary recovery power from catastrophic setbacks.',
    specificUpay: [
      'Offer mustard oil and black sesame seeds to Lord Shani on Saturdays at a traditional temple.',
      'Recite the Rinmochaka Mangala Stotram on Tuesdays to dissolve sudden debt and litigation doshas.',
      'Feed black dogs, ants, and fish with wheat dough balls on Saturdays.',
      'Drive vehicles with disciplined defensive awareness and never operate machines during Rahu Kaal.',
    ],
  },
  {
    id: 9,
    name: 'Shankhachur Kaal Sarp Yog',
    sanskritName: 'शंखचूड़ कालसर्प योग',
    rahuHouse: 9,
    ketuHouse: 3,
    focusBhavas: '9th House (Bhagya, Higher Truth, Father) & 3rd House (Initiative, Siblings)',
    coreEffects: 'Fluctuating luck (Bhagya Mandata), disputes with administrative superiors or religious dogma, misunderstandings with father, and late institutional recognition.',
    careerImpact: 'Late blossoming career; initial struggles yield unmatched strategic depth, visionary publishing, higher judiciary, or civil services distinction post-36.',
    maritalImpact: 'Harmonious domestic life when family engages together in charity and Dharmic pilgrimages.',
    healthImpact: 'Thigh and hip joint stiffness, sciatic nerve sensitivities, and liver sluggishness under prolonged sedentary study.',
    rajaYogaPotential: 'Creates a fearless truth-seeker, revolutionary reformer, and revered institutional mentor of international stature.',
    specificUpay: [
      'Touch the feet of your father, gurus, and spiritual preceptors every morning.',
      'Donate yellow religious books, Gita commentaries, and yellow dal to scholars on Thursdays.',
      'Chant "Om Gurave Namah" and "Om Rahave Namah" 108 times during Sandhya Kaal (sunset transition).',
      'Undertake an annual pilgrimage to a consecrated Jyotirlinga or sacred river Teertha.',
    ],
  },
  {
    id: 10,
    name: 'Ghatak Kaal Sarp Yog',
    sanskritName: 'घातक कालसर्प योग',
    rahuHouse: 10,
    ketuHouse: 4,
    focusBhavas: '10th House (Karma, Profession, Status) & 4th House (Domestic Happiness, Mother)',
    coreEffects: 'Frequent workplace politics, supervisory friction, career transfers, temporary demotions or sudden changes of business direction, and parental health worries.',
    careerImpact: 'Forces the native to build formidable institutional expertise; eventually crowns the individual with massive corporate or political sovereignty.',
    maritalImpact: 'Requires protecting domestic sanctuary from executive burnout; keeping evenings dedicated to family companionship.',
    healthImpact: 'Knee joint fatigue, cardiovascular strain from high executive cortisol, and sleep fragmentation.',
    rajaYogaPotential: 'Historically present in top Prime Ministers, CEOs, and military commanders who rise to unmatched heights amidst turbulent times.',
    specificUpay: [
      'Pour fresh clean water on a Shiva Lingam every Monday morning with bilateral hands.',
      'Place a solid brass idol of Lord Ganesha in the Northwest corner of your corporate office.',
      'Distribute sweet besan laddoos to daily-wage laborers and domestic helpers on Saturdays.',
      'Recite the Aditya Hridaya Stotram on Sunday mornings facing the rising Sun.',
    ],
  },
  {
    id: 11,
    name: 'Vishdhar Kaal Sarp Yog',
    sanskritName: 'विषधर कालसर्प योग',
    rahuHouse: 11,
    ketuHouse: 5,
    focusBhavas: '11th House (Labha, Wealth Influx, Elder Siblings) & 5th House (Intellect, Progeny)',
    coreEffects: 'Erratic income cycles (sudden windfalls alternating with dry spells), strained relations with elder brothers or sisters, memory fatigue, and ocular strain.',
    careerImpact: 'Exponential compounding wealth in mature adulthood; stellar success in venture syndicates, international trade, and mass digital networking.',
    maritalImpact: 'Stable and supportive, though planning for children’s higher education requires disciplined early financial provisioning.',
    healthImpact: 'Eye sensitivities, heart palpitation after caffeine, and ear canal infections during seasonal transitions.',
    rajaYogaPotential: 'Produces massive commercial prosperity, expansive multi-continent social connections, and generous philanthropic capability.',
    specificUpay: [
      'Offer raw barley grains (Jau) mixed with milk into running river water on Mondays.',
      'Wear a natural 4-Mukhi or 8-Mukhi Rudraksha pendant in a pure silver casing.',
      'Recite the Kanakadhara Stotram on Friday mornings to stabilize 11th house Labha cashflow.',
      'Donate warm blankets, grains, and sesame oil to senior citizens on Saturdays.',
    ],
  },
  {
    id: 12,
    name: 'Sheshnag Kaal Sarp Yog',
    sanskritName: 'शेषनाग कालसर्प योग',
    rahuHouse: 12,
    ketuHouse: 6,
    focusBhavas: '12th House (Moksha, Foreign Residence, Expenses) & 6th House (Diseases, Debts)',
    coreEffects: 'Insomnia, vivid dreams of falling or snakes, heavy expenditures on legal disputes or foreign relocations, feeling misunderstood by native peers, and isolation.',
    careerImpact: 'Outstanding success overseas, in multinational corporations, research laboratories, spiritual institutions, and export-import shipping.',
    maritalImpact: 'Fosters shared spiritual devotion; native prefers quiet private companionship away from noisy public gossip.',
    healthImpact: 'Ocular dryness, foot/ankle sprains, and immune fatigue requiring Ayurvedic seasonal cleansing (Panchakarma).',
    rajaYogaPotential: 'The ultimate spiritual liberator: bestows deep meditative realization, foreign prosperity, and ultimate karmic Moksha.',
    specificUpay: [
      'Keep green fennel seeds (saunf) wrapped in a red silk cloth beneath your sleeping pillow.',
      'Chant the Maha Mrityunjaya Mantra 108 times before retiring to sleep to neutralize disturbing dreams.',
      'Donate footwear, umbrellas, and warm socks to poor pilgrims and temple ascetics.',
      'Light a pure cow-ghee lamp in a Shiva temple every Monday evening.',
    ],
  },
];

export function KaalSarpAnalysisTab({
  currentProfile,
  natalPlanets,
  natalHouses,
  lagnaRasi,
  onNavigateToUpay,
  onNavigateToDasha,
}: KaalSarpAnalysisTabProps) {
  const [selectedYogId, setSelectedYogId] = useState<number>(1);

  // 1. Calculate Kaal Sarp Applicability based on natal chart
  const diagnosis = useMemo(() => {
    const rahu = natalPlanets.find((p) => p.name === 'Rahu');
    const ketu = natalPlanets.find((p) => p.name === 'Ketu');
    const rahuHouse = rahu?.house || 1;
    const ketuHouse = ketu?.house || ((rahuHouse + 5) % 12) + 1;

    const physicalPlanets = natalPlanets.filter((p) =>
      ['Surya', 'Chandra', 'Mangal', 'Budha', 'Guru', 'Shukra', 'Shani'].includes(p.name)
    );

    // Helper: is house strictly between H1 and H2 clockwise
    const isClockwiseBetween = (h: number, start: number, end: number) => {
      if (start < end) {
        return h > start && h < end;
      } else {
        return h > start || h < end;
      }
    };

    // Arc 1: Rahu -> Ketu
    // Arc 2: Ketu -> Rahu
    const arc1Planets = physicalPlanets.filter((p) =>
      isClockwiseBetween(p.house, rahuHouse, ketuHouse)
    );
    const arc2Planets = physicalPlanets.filter((p) =>
      isClockwiseBetween(p.house, ketuHouse, rahuHouse)
    );
    const conjunctRahu = physicalPlanets.filter((p) => p.house === rahuHouse);
    const conjunctKetu = physicalPlanets.filter((p) => p.house === ketuHouse);

    let status: 'applicable' | 'partial' | 'not_applicable' = 'not_applicable';
    let statusLabel = 'Not Applicable (Clear / Nir-Dosh)';
    let statusDescription = 'Your 7 physical planets are distributed on both sides of the nodal axis. There is no Kaal Sarp constriction in your horoscope.';

    if (arc1Planets.length === 0 || arc2Planets.length === 0) {
      status = 'applicable';
      statusLabel = 'APPLICABLE: Full (Purna) Kaal Sarp Yog';
      statusDescription = 'All 7 physical planets are completely hemmed within one half of the nodal axis between Rahu and Ketu. Full Kaal Sarp Yog is actively formed.';
    } else if (arc1Planets.length === 1 || arc2Planets.length === 1) {
      status = 'partial';
      statusLabel = 'APPLICABLE (Partial): Anshik / Kanshil Kaal Sarp Yog';
      const escapedPlanet = arc1Planets.length === 1 ? arc1Planets[0].name : arc2Planets[0].name;
      statusDescription = `6 planets are hemmed within the nodal axis while only one planet (${escapedPlanet}) has broken out. This forms a Partial (Anshik) Kaal Sarp Yog with moderate intensity.`;
    }

    const yogInfo = KAAL_SARP_YOGAS.find((y) => y.rahuHouse === rahuHouse) || KAAL_SARP_YOGAS[0];

    return {
      status,
      statusLabel,
      statusDescription,
      rahuHouse,
      ketuHouse,
      arc1Planets,
      arc2Planets,
      conjunctRahu,
      conjunctKetu,
      activeYog: yogInfo,
    };
  }, [natalPlanets]);

  // Keep default selected Yog synced with the active natal chart configuration
  useEffect(() => {
    if (diagnosis.activeYog) {
      setSelectedYogId(diagnosis.activeYog.id);
    }
  }, [diagnosis.activeYog]);

  const activeLibraryYog = KAAL_SARP_YOGAS.find((y) => y.id === selectedYogId) || KAAL_SARP_YOGAS[0];
  const lagnaRasiObj = VEDIC_RASIS[lagnaRasi - 1] || VEDIC_RASIS[0];

  const statusText =
    diagnosis.status === 'applicable'
      ? 'Applicable (Full)'
      : diagnosis.status === 'partial'
      ? 'Applicable (Partial)'
      : 'Not Applicable';

  const statusColorClass =
    diagnosis.status === 'applicable'
      ? 'text-rose-800 bg-rose-50 border-rose-200'
      : diagnosis.status === 'partial'
      ? 'text-[#7A1C24] bg-[#FFF1EE] border-[#EAB1A8]'
      : 'text-emerald-800 bg-emerald-50 border-emerald-200';

  const conjunctSummary =
    [
      ...diagnosis.conjunctRahu.map((p) => `${p.name} (Rahu)`),
      ...diagnosis.conjunctKetu.map((p) => `${p.name} (Ketu)`),
    ].join(', ') || 'None';

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-6 text-stone-800">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-200">
        <div>
          <h2 className="font-vedic font-bold text-stone-950 text-[18px]">
            Kaal Sarp Dosh Analysis
          </h2>
          <p className="text-[13px] text-stone-600">
            {currentProfile?.name || 'Seeker'} · {lagnaRasiObj.sanskritName} Lagna · Rahu H{diagnosis.rahuHouse} / Ketu H{diagnosis.ketuHouse} · {diagnosis.activeYog.name}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className={`px-2.5 py-1 rounded border text-[12px] font-bold ${statusColorClass}`}>
            {statusText}
          </span>
          {onNavigateToUpay && (
            <button
              type="button"
              onClick={onNavigateToUpay}
              className="text-[12px] font-semibold text-[#9E2A33] hover:text-[#7A1C24] underline cursor-pointer"
            >
              Upay Remedies
            </button>
          )}
          {onNavigateToDasha && (
            <button
              type="button"
              onClick={onNavigateToDasha}
              className="text-[12px] font-semibold text-stone-700 hover:text-stone-950 underline cursor-pointer"
            >
              Dasha
            </button>
          )}
        </div>
      </div>

      {/* 1. DIAGNOSTIC ASSESSMENT & PLANETARY DISTRIBUTION */}
      <section className="space-y-3">
        <h3 className="font-vedic font-bold text-stone-950 text-[15px]">
          1. Nodal Axis Assessment
        </h3>
        <p className="text-[13.5px] leading-relaxed text-stone-700">
          <strong className="text-stone-900">{diagnosis.statusLabel}:</strong>{' '}
          {diagnosis.statusDescription}
        </p>

        <div className="overflow-x-auto border border-stone-200 rounded-lg">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <th className="py-2 px-3">Nodal Parameter</th>
                <th className="py-2 px-3">Chart Placement &amp; Planets</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              <tr>
                <td className="py-2 px-3 font-medium text-stone-900 w-56">Configuration</td>
                <td className="py-2 px-3">
                  {diagnosis.activeYog.name} ({diagnosis.activeYog.sanskritName}) — {diagnosis.activeYog.focusBhavas}
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium text-stone-900">Arc 1 (Rahu ➔ Ketu)</td>
                <td className="py-2 px-3">
                  {diagnosis.arc1Planets.map((p) => `${p.name} (H${p.house})`).join(', ') || 'None'}
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium text-stone-900">Arc 2 (Ketu ➔ Rahu)</td>
                <td className="py-2 px-3">
                  {diagnosis.arc2Planets.map((p) => `${p.name} (H${p.house})`).join(', ') || 'None'}
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium text-stone-900">Conjunct Nodes</td>
                <td className="py-2 px-3">{conjunctSummary}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. LIFE-PATH EFFECTS */}
      <section className="space-y-2.5 pt-2 border-t border-stone-100">
        <h3 className="font-vedic font-bold text-stone-950 text-[15px]">
          2. Life-Path Patterns ({diagnosis.activeYog.name})
        </h3>
        <ul className="space-y-1.5 text-[13.5px] leading-relaxed text-stone-700 list-disc pl-5">
          <li>
            <strong className="text-stone-900">Career &amp; Work:</strong> {diagnosis.activeYog.careerImpact}
          </li>
          <li>
            <strong className="text-stone-900">Marriage &amp; Home:</strong> {diagnosis.activeYog.maritalImpact}
          </li>
          <li>
            <strong className="text-stone-900">Health &amp; Vitality:</strong> {diagnosis.activeYog.healthImpact}
          </li>
          <li>
            <strong className="text-stone-900">Maturity Potential:</strong> {diagnosis.activeYog.rajaYogaPotential}
          </li>
        </ul>
        <p className="text-[13px] text-stone-600 leading-relaxed pt-1">
          While classical texts note early delays, nodal constriction often builds unusual persistence and crisis resilience that turns productive after maturity (ages 28–42).
        </p>
      </section>

      {/* 3. CLASSICAL VEDIC REMEDIES */}
      <section className="space-y-3 pt-2 border-t border-stone-100">
        <h3 className="font-vedic font-bold text-stone-950 text-[15px]">
          3. Classical Pacification Remedies
        </h3>
        <p className="text-[13px] text-stone-700 leading-relaxed">
          <strong className="text-stone-900">Daily Mantra (108x facing East):</strong>{' '}
          ॥ ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात् ॥
        </p>

        <div className="overflow-x-auto border border-stone-200 rounded-lg">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <th className="py-2 px-3 w-52">Remedy Practice</th>
                <th className="py-2 px-3">Method &amp; Recommended Timing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200">
              <tr>
                <td className="py-2 px-3 font-medium text-stone-900">Silver Nag-Nagin Immersion</td>
                <td className="py-2 px-3">
                  Offer a silver pair of Nag-Nagin with chandan and raw milk into flowing river water on Nag Panchami, Amavasya, or an eclipse while chanting Om Namah Shivaya.
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium text-stone-900">Monday Rudrabhisheka</td>
                <td className="py-2 px-3">
                  Offer raw cow milk, honey, sugarcane juice, and 108 bilva leaves to a Shiva Lingam on Mondays or Pradosha Vrat.
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium text-stone-900">Teertha Shanti Puja</td>
                <td className="py-2 px-3">
                  Traditional Kaal Sarp Shanti is performed at Trimbakeshwar (Nashik), Sri Kalahasti (Andhra Pradesh), or Mahakaleshwar (Ujjain).
                </td>
              </tr>
              <tr>
                <td className="py-2 px-3 font-medium text-stone-900">Rudraksha &amp; Daily Seva</td>
                <td className="py-2 px-3">
                  Wear energized 8-Mukhi (Rahu) and 9-Mukhi (Ketu) Rudraksha; feed dogs on Saturdays and keep a peacock feather in the home prayer space.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. 12 KAAL SARP YOGAS REFERENCE */}
      <section className="space-y-3 pt-2 border-t border-stone-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="font-vedic font-bold text-stone-950 text-[15px]">
            4. Reference Guide: 12 Kaal Sarp Yogas
          </h3>
          <span className="text-[12px] text-stone-500">
            Select a configuration to read its axis effects and specific Upay
          </span>
        </div>

        <div className="flex items-end gap-1 border-b border-stone-300 overflow-x-auto pt-1">
          {KAAL_SARP_YOGAS.map((yog) => {
            const isSelected = selectedYogId === yog.id;
            const isNatalActive = diagnosis.activeYog.id === yog.id;
            return (
              <button
                key={yog.id}
                type="button"
                onClick={() => setSelectedYogId(yog.id)}
                className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                    : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                }`}
              >
                {yog.name.replace(' Kaal Sarp Yog', '')} (H{yog.rahuHouse}-H{yog.ketuHouse}){isNatalActive ? ' *' : ''}
              </button>
            );
          })}
        </div>

        <div className="space-y-2 pt-1 text-[13.5px] leading-relaxed text-stone-700">
          <div className="font-vedic font-bold text-stone-950 text-[15px]">
            {activeLibraryYog.id}. {activeLibraryYog.name} ({activeLibraryYog.sanskritName}) — Rahu H{activeLibraryYog.rahuHouse} / Ketu H{activeLibraryYog.ketuHouse}
          </div>
          <p>
            <strong className="text-stone-900">Axis:</strong> {activeLibraryYog.focusBhavas}
          </p>
          <p>
            <strong className="text-stone-900">Core Effects:</strong> {activeLibraryYog.coreEffects}
          </p>
          <p>
            <strong className="text-stone-900">Positive Potential:</strong> {activeLibraryYog.rajaYogaPotential}
          </p>
          <div>
            <strong className="text-stone-900 block mb-1">Targeted Upay:</strong>
            <ul className="list-disc pl-5 space-y-1">
              {activeLibraryYog.specificUpay.map((u, i) => (
                <li key={i}>{u}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

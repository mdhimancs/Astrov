import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Flame,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Info,
  Clock,
  ChevronRight,
  Sun,
  Activity,
  HeartHandshake,
  DollarSign,
  Briefcase,
  HelpCircle,
  Eye,
  Compass,
} from 'lucide-react';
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

  // Set the default selected Yog in library to the user's active yog
  useMemo(() => {
    if (diagnosis.activeYog) {
      setSelectedYogId(diagnosis.activeYog.id);
    }
  }, [diagnosis.activeYog]);

  const activeLibraryYog = KAAL_SARP_YOGAS.find((y) => y.id === selectedYogId) || KAAL_SARP_YOGAS[0];
  const lagnaRasiObj = VEDIC_RASIS[lagnaRasi - 1] || VEDIC_RASIS[0];

  return (
    <div className="space-y-3.5">
      {/* 1. MASTER DIAGNOSTIC STATUS HERO CARD */}
      <div
        className={`rounded-xl border p-3.5 sm:p-4 shadow-2xs transition-all ${
          diagnosis.status === 'applicable'
            ? 'bg-gradient-to-br from-rose-50/90 via-amber-50/40 to-white border-rose-300'
            : diagnosis.status === 'partial'
            ? 'bg-gradient-to-br from-amber-50/90 via-orange-50/40 to-white border-amber-300'
            : 'bg-gradient-to-br from-emerald-50/90 via-teal-50/30 to-white border-emerald-300'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/70 pb-3">
          <div className="flex items-center space-x-2.5">
            <span
              className={`p-2 rounded-lg border shadow-3xs ${
                diagnosis.status === 'applicable'
                  ? 'bg-rose-100 text-rose-900 border-rose-300'
                  : diagnosis.status === 'partial'
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : 'bg-emerald-100 text-emerald-900 border-emerald-300'
              }`}
            >
              {diagnosis.status === 'applicable' ? (
                <ShieldAlert className="w-5 h-5 text-rose-700" />
              ) : diagnosis.status === 'partial' ? (
                <AlertTriangle className="w-5 h-5 text-amber-700" />
              ) : (
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
              )}
            </span>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-vedic font-black text-stone-950 text-[17px] tracking-tight">
                  Kaal Sarp Dosh Diagnostic Analysis (काल सर्प दोष विश्लेषण)
                </h3>
              </div>
              <p className="text-[12px] text-stone-600 font-medium">
                Comprehensive evaluation of Rahu–Ketu nodal axis, planet containment, and classical Parashari remedies.
              </p>
            </div>
          </div>

          {/* Applicability Badge */}
          <div className="flex items-center space-x-2 self-start sm:self-auto">
            <span
              className={`text-[12px] font-black uppercase tracking-wider px-3 py-1 rounded-md border shadow-3xs ${
                diagnosis.status === 'applicable'
                  ? 'bg-rose-600 text-white border-rose-700 ring-2 ring-rose-300'
                  : diagnosis.status === 'partial'
                  ? 'bg-amber-600 text-white border-amber-700 ring-2 ring-amber-300'
                  : 'bg-emerald-600 text-white border-emerald-700 ring-2 ring-emerald-300'
              }`}
            >
              {diagnosis.status === 'applicable'
                ? '🔴 APPLICABLE'
                : diagnosis.status === 'partial'
                ? '🟡 APPLICABLE (PARTIAL)'
                : '🟢 NOT APPLICABLE'}
            </span>
          </div>
        </div>

        {/* Diagnostic Breakdown Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 pt-3">
          {/* Box 1: Seeker Chart Alignment */}
          <div className="bg-white rounded-lg border border-stone-200/90 p-2.5 space-y-1 shadow-3xs text-[12px]">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wide block">
              Natal Chart Coordinates:
            </span>
            <div className="space-y-0.5 text-stone-800">
              <div>
                <strong>Seeker:</strong> <span className="text-amber-950 font-bold">{currentProfile?.name || 'Seeker'}</span>
              </div>
              <div>
                <strong>Lagna (Ascendant):</strong> {lagnaRasiObj.sanskritName} ({lagnaRasiObj.englishName})
              </div>
              <div>
                <strong>Rahu Location:</strong> House {diagnosis.rahuHouse}
              </div>
              <div>
                <strong>Ketu Location:</strong> House {diagnosis.ketuHouse}
              </div>
            </div>
          </div>

          {/* Box 2: Detected Kaal Sarp Type */}
          <div className="bg-white rounded-lg border border-stone-200/90 p-2.5 space-y-1 shadow-3xs text-[12px]">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wide block">
              Identified Kaal Sarp Configuration:
            </span>
            <div className="space-y-0.5 text-stone-800">
              <div className="font-vedic font-black text-amber-950 text-[13.5px]">
                {diagnosis.activeYog.name}
              </div>
              <div className="text-[11px] text-amber-800 font-bold">
                ({diagnosis.activeYog.sanskritName})
              </div>
              <div className="text-stone-600 text-[11px]">
                Axis: {diagnosis.activeYog.focusBhavas}
              </div>
            </div>
          </div>

          {/* Box 3: Planetary Hemming Status */}
          <div className="bg-white rounded-lg border border-stone-200/90 p-2.5 space-y-1 shadow-3xs text-[12px]">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wide block">
              Nodal Axis Planetary Distribution:
            </span>
            <div className="space-y-0.5 text-stone-800 text-[11.5px]">
              <div>
                <strong>Arc 1 (Rahu ➔ Ketu):</strong> {diagnosis.arc1Planets.map((p) => p.name).join(', ') || 'None'}
              </div>
              <div>
                <strong>Arc 2 (Ketu ➔ Rahu):</strong> {diagnosis.arc2Planets.map((p) => p.name).join(', ') || 'None'}
              </div>
              <div>
                <strong>Conjunct Nodes:</strong>{' '}
                {[
                  ...diagnosis.conjunctRahu.map((p) => `${p.name} (w/ Rahu)`),
                  ...diagnosis.conjunctKetu.map((p) => `${p.name} (w/ Ketu)`),
                ].join(', ') || 'None'}
              </div>
            </div>
          </div>
        </div>

        {/* Status Narrative Callout */}
        <div className="mt-3 p-2.5 rounded-lg bg-white/95 border border-stone-200 text-[12.5px] leading-relaxed text-stone-800">
          <div className="flex items-start space-x-2">
            <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong className="text-amber-950 font-bold block">{diagnosis.statusLabel}:</strong>
              <span>{diagnosis.statusDescription}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. CORE EFFECTS & LIFE-PATH PATTERNS */}
      <div className="bg-white rounded-xl border border-stone-200 p-3.5 sm:p-4 shadow-3xs space-y-3">
        <div className="flex items-center justify-between border-b border-stone-100 pb-2">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-amber-700" />
            <h4 className="font-vedic font-black text-stone-950 text-[16px]">
              Life-Path Impact: {diagnosis.activeYog.name} ({diagnosis.activeYog.sanskritName})
            </h4>
          </div>
          <span className="text-[11px] font-bold text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
            Axis: H{diagnosis.rahuHouse} – H{diagnosis.ketuHouse}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 text-[12px]">
          {/* Career & Profession */}
          <div className="bg-[#FAF8F5] rounded-lg border border-amber-200/80 p-2.5 space-y-1">
            <div className="flex items-center space-x-1.5 text-stone-900 font-bold text-[12.5px] border-b border-amber-100 pb-1">
              <Briefcase className="w-3.5 h-3.5 text-amber-800" />
              <span>Career &amp; Professional Trajectory:</span>
            </div>
            <p className="text-stone-700 leading-snug">
              {diagnosis.activeYog.careerImpact}
            </p>
          </div>

          {/* Marital & Domestic Harmony */}
          <div className="bg-[#FAF8F5] rounded-lg border border-rose-200/80 p-2.5 space-y-1">
            <div className="flex items-center space-x-1.5 text-stone-900 font-bold text-[12.5px] border-b border-rose-100 pb-1">
              <HeartHandshake className="w-3.5 h-3.5 text-rose-700" />
              <span>Marriage &amp; Domestic Dynamics:</span>
            </div>
            <p className="text-stone-700 leading-snug">
              {diagnosis.activeYog.maritalImpact}
            </p>
          </div>

          {/* Health & Vitality */}
          <div className="bg-[#FAF8F5] rounded-lg border border-teal-200/80 p-2.5 space-y-1">
            <div className="flex items-center space-x-1.5 text-stone-900 font-bold text-[12.5px] border-b border-teal-100 pb-1">
              <Activity className="w-3.5 h-3.5 text-teal-700" />
              <span>Health &amp; Physiological Strain:</span>
            </div>
            <p className="text-stone-700 leading-snug">
              {diagnosis.activeYog.healthImpact}
            </p>
          </div>

          {/* Raja Yoga Transformation */}
          <div className="bg-[#FAF8F5] rounded-lg border border-indigo-200/80 p-2.5 space-y-1">
            <div className="flex items-center space-x-1.5 text-stone-900 font-bold text-[12.5px] border-b border-indigo-100 pb-1">
              <Sun className="w-3.5 h-3.5 text-indigo-700" />
              <span>Raja Yoga Maturity Potential:</span>
            </div>
            <p className="text-stone-700 leading-snug">
              {diagnosis.activeYog.rajaYogaPotential}
            </p>
          </div>
        </div>

        {/* The Great Alchemical Secret Box */}
        <div className="bg-gradient-to-r from-amber-100/70 via-white to-amber-50 rounded-lg border border-amber-300 p-3 text-[12.5px] leading-relaxed text-amber-950 flex items-start space-x-2.5">
          <Flame className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div>
            <strong className="font-vedic font-black text-[13.5px] block">
              The Great Vedic Secret: Kaal Sarp Yog as a Catalyst for Greatness
            </strong>
            <span>
              While classical texts emphasize initial struggle and delays, historical astrological analysis reveals that many world leaders, visionary scientists, and business magnates possess Kaal Sarp Yog. The nodal tension acts as a celestial furnace, forging extraordinary psychological fortitude, acute crisis instincts, and monumental breakthroughs once adulthood maturity (post age 28 to 42) is attained.
            </span>
          </div>
        </div>
      </div>

      {/* 3. EXHAUSTIVE CLASSICAL VEDIC REMEDIES IN DETAIL */}
      <div className="bg-gradient-to-br from-amber-50/60 via-[#FAF8F5] to-white rounded-xl border border-amber-300 p-3.5 sm:p-4 shadow-3xs space-y-3">
        <div className="flex items-center justify-between border-b border-amber-200 pb-2">
          <div className="flex items-center space-x-2">
            <Flame className="w-4.5 h-4.5 text-amber-700" />
            <h4 className="font-vedic font-black text-stone-950 text-[16px]">
              Prescribed Vedic &amp; Tantric Remedies for Kaal Sarp Dosh Pacification
            </h4>
          </div>
          <span className="text-[11px] font-bold text-amber-950 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded">
            Classical Parashari &amp; Shiva Agama
          </span>
        </div>

        {/* Remedies Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[12px]">
          {/* Remedy 1: Maha Mrityunjaya Japa */}
          <div className="bg-white rounded-lg border border-amber-200 p-3 space-y-1.5 shadow-3xs">
            <div className="flex items-center space-x-1.5 text-amber-950 font-bold text-[13px]">
              <Sparkles className="w-4 h-4 text-amber-700" />
              <span>1. Maha Mrityunjaya Japa Sadhana (महामृत्युंजय जप)</span>
            </div>
            <p className="text-stone-700 text-[12px] leading-snug">
              Chant the sovereign Moksha &amp; protection mantra daily 108 times facing East during Brahma Muhurta using a consecrated Rudraksha mala:
            </p>
            <div className="bg-amber-50/80 p-2 rounded border border-amber-200/90 font-vedic text-[12.5px] text-amber-950 text-center font-bold">
              ॥ ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्। उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय मामृतात् ॥
            </div>
            <span className="text-[11px] text-stone-500 block">
              <strong>Effect:</strong> Neutralizes serpentine fear, dissolves premature health vulnerabilities, and brings mental serenity.
            </span>
          </div>

          {/* Remedy 2: Silver Nag-Nagin Water Immersion */}
          <div className="bg-white rounded-lg border border-amber-200 p-3 space-y-1.5 shadow-3xs">
            <div className="flex items-center space-x-1.5 text-amber-950 font-bold text-[13px]">
              <ShieldCheck className="w-4 h-4 text-amber-700" />
              <span>2. Consecrated Silver Nag-Nagin Water Immersion</span>
            </div>
            <p className="text-stone-700 text-[12px] leading-snug">
              Float a small pair of energized silver serpents (Nag-Nagin Joda in pure silver) into a clean natural flowing river:
            </p>
            <ul className="space-y-1 text-stone-800 text-[11.5px]">
              <li className="flex items-start space-x-1.5">
                <span className="text-amber-700 font-bold">•</span>
                <span><strong>Auspicious Timings:</strong> Nag Panchami, Shukla Paksha Panchami, Amavasya, or during solar eclipse.</span>
              </li>
              <li className="flex items-start space-x-1.5">
                <span className="text-amber-700 font-bold">•</span>
                <span><strong>Ritual:</strong> Face East, apply chandan and raw milk, recite "Om Namah Shivaya" 11 times, and release gently into running water.</span>
              </li>
            </ul>
          </div>

          {/* Remedy 3: Rudrabhisheka */}
          <div className="bg-white rounded-lg border border-amber-200 p-3 space-y-1.5 shadow-3xs">
            <div className="flex items-center space-x-1.5 text-amber-950 font-bold text-[13px]">
              <Activity className="w-4 h-4 text-amber-700" />
              <span>3. Rudrabhisheka with Raw Milk &amp; Bilva Leaves</span>
            </div>
            <p className="text-stone-700 text-[12px] leading-snug">
              Lord Shiva is the supreme master (Pati) of all Nagas. Performing Rudrabhisheka on Mondays or Pradosha Vrat with raw cow milk, honey, sugarcane juice, and 108 unbroken bilva leaves (Belpatra) completely calms agitated Rahu-Ketu currents.
            </p>
            <div className="text-[11px] text-amber-900 bg-amber-50 p-1.5 rounded border border-amber-200">
              <strong>Tip:</strong> Anoint the Shiva Lingam with pure white sandalwood paste and chant "Om Namo Bhagavate Rudraya".
            </div>
          </div>

          {/* Remedy 4: Jyotirlinga Kaal Sarp Shanti */}
          <div className="bg-white rounded-lg border border-amber-200 p-3 space-y-1.5 shadow-3xs">
            <div className="flex items-center space-x-1.5 text-amber-950 font-bold text-[13px]">
              <Compass className="w-4 h-4 text-amber-700" />
              <span>4. Jyotirlinga Sacred Pilgrimage (Kaal Sarp Shanti Puja)</span>
            </div>
            <p className="text-stone-700 text-[12px] leading-snug">
              For deep ancestral resolution and lifelong pacification, perform dedicated Kaal Sarp Shanti at one of the classical consecrated Teerthas:
            </p>
            <ul className="space-y-1 text-stone-800 text-[11.5px]">
              <li className="flex items-start space-x-1.5">
                <span className="text-amber-700 font-bold">•</span>
                <span><strong>Trimbakeshwar (Nashik, Maharashtra):</strong> Most sacred classical center on the banks of Godavari.</span>
              </li>
              <li className="flex items-start space-x-1.5">
                <span className="text-amber-700 font-bold">•</span>
                <span><strong>Sri Kalahasti (Andhra Pradesh):</strong> Supreme Vayu Lingam and Rahu-Ketu Kshetra.</span>
              </li>
              <li className="flex items-start space-x-1.5">
                <span className="text-amber-700 font-bold">•</span>
                <span><strong>Mahakaleshwar (Ujjain, MP):</strong> Lord of Time (Kaal) dissolves all serpentine entrapments.</span>
              </li>
            </ul>
          </div>

          {/* Remedy 5: Rudraksha Therapy */}
          <div className="bg-white rounded-lg border border-amber-200 p-3 space-y-1.5 shadow-3xs">
            <div className="flex items-center space-x-1.5 text-amber-950 font-bold text-[13px]">
              <ShieldCheck className="w-4 h-4 text-amber-700" />
              <span>5. Sacred Rudraksha Shield (8-Mukhi &amp; 9-Mukhi)</span>
            </div>
            <p className="text-stone-700 text-[12px] leading-snug">
              Wear an authentic 8-Mukhi Rudraksha (ruled by Lord Ganesha, which harmonizes Rahu) combined with a 9-Mukhi Rudraksha (ruled by Goddess Durga, which harmonizes Ketu) strung in silver wire or red silk thread on a Monday or Thursday morning.
            </p>
          </div>

          {/* Remedy 6: Satvik Habits & Charitable Seva */}
          <div className="bg-white rounded-lg border border-amber-200 p-3 space-y-1.5 shadow-3xs">
            <div className="flex items-center space-x-1.5 text-amber-950 font-bold text-[13px]">
              <HeartHandshake className="w-4 h-4 text-amber-700" />
              <span>6. Satvik Dinacharya &amp; Charitable Upay</span>
            </div>
            <ul className="space-y-1 text-stone-800 text-[11.5px]">
              <li className="flex items-start space-x-1.5">
                <span className="text-emerald-700 font-bold">✓</span>
                <span>Feed sweet wheat rotis smeared with mustard oil to black stray dogs on Saturdays.</span>
              </li>
              <li className="flex items-start space-x-1.5">
                <span className="text-emerald-700 font-bold">✓</span>
                <span>Place a natural peacock feather (Mayur Pankh) in your home temple or study desk.</span>
              </li>
              <li className="flex items-start space-x-1.5">
                <span className="text-emerald-700 font-bold">✓</span>
                <span>Never harm or kill snakes, serpents, or reptiles; respect nature's guardians.</span>
              </li>
              <li className="flex items-start space-x-1.5">
                <span className="text-rose-700 font-bold">✕</span>
                <span>Avoid wearing dark blue or black clothes on Tuesdays and during prayer rituals.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* 4. INTERACTIVE 12 KAAL SARP YOGAS COMPENDIUM LIBRARY */}
      <div className="bg-white rounded-xl border border-stone-200 p-3.5 sm:p-4 shadow-3xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-stone-100 pb-2">
          <div>
            <h4 className="font-vedic font-black text-stone-950 text-[16px]">
              Classical Compendium: The 12 Kaal Sarp Yogas (द्वादश कालसर्प योग)
            </h4>
            <p className="text-[12px] text-stone-500">
              Select any Kaal Sarp Yog below to review its precise house axes, manifestations, and bespoke remedies:
            </p>
          </div>
          <span className="text-[11px] font-bold text-stone-600 bg-stone-100 px-2 py-0.5 rounded border border-stone-200 self-start sm:self-auto">
            12 Major Variations
          </span>
        </div>

        {/* 12 Pill Buttons Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-1.5">
          {KAAL_SARP_YOGAS.map((yog) => {
            const isSelected = selectedYogId === yog.id;
            const isNatalActive = diagnosis.activeYog.id === yog.id;
            return (
              <button
                key={yog.id}
                type="button"
                onClick={() => setSelectedYogId(yog.id)}
                className={`p-2 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-amber-900 text-white border-amber-950 shadow-xs ring-1 ring-amber-400'
                    : 'bg-[#FAF8F5] text-stone-800 border-stone-200/80 hover:bg-white hover:border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[10px] font-bold opacity-80">
                    H{yog.rahuHouse} – H{yog.ketuHouse}
                  </span>
                  {isNatalActive && (
                    <span className="text-[8.5px] font-black px-1 rounded bg-amber-400 text-amber-950 uppercase">
                      Chart
                    </span>
                  )}
                </div>
                <div className="mt-1">
                  <span className="font-bold text-[12px] block truncate">{yog.name.replace(' Kaal Sarp Yog', '')}</span>
                  <span className={`text-[10px] block truncate ${isSelected ? 'text-amber-200/80' : 'text-stone-500'}`}>
                    {yog.sanskritName.split(' ')[0]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Compendium Dossier */}
        <div className="bg-[#FAF9F6] rounded-lg border border-amber-200 p-3 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-amber-200/80 pb-2">
            <div>
              <h5 className="font-vedic font-black text-amber-950 text-[15px]">
                {activeLibraryYog.id}. {activeLibraryYog.name} ({activeLibraryYog.sanskritName})
              </h5>
              <p className="text-[11.5px] text-stone-600 font-medium">
                Governing Axis: {activeLibraryYog.focusBhavas}
              </p>
            </div>
            <span className="text-[11px] font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded self-start sm:self-auto">
              Rahu in House {activeLibraryYog.rahuHouse} • Ketu in House {activeLibraryYog.ketuHouse}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[12px]">
            <div className="bg-white p-2.5 rounded border border-stone-200 space-y-1">
              <strong className="text-amber-950 block text-[12.5px]">Core Life Effects &amp; Patterns:</strong>
              <p className="text-stone-700 leading-snug">{activeLibraryYog.coreEffects}</p>
            </div>
            <div className="bg-white p-2.5 rounded border border-stone-200 space-y-1">
              <strong className="text-amber-950 block text-[12.5px]">Raja Yoga Maturation:</strong>
              <p className="text-stone-700 leading-snug">{activeLibraryYog.rajaYogaPotential}</p>
            </div>
          </div>

          <div className="bg-white p-2.5 rounded border border-amber-200 space-y-1 text-[12px]">
            <strong className="text-amber-950 block text-[12.5px] flex items-center space-x-1">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Targeted Upay for {activeLibraryYog.name}:</span>
            </strong>
            <ul className="space-y-1 text-stone-800 text-[11.5px]">
              {activeLibraryYog.specificUpay.map((u, i) => (
                <li key={i} className="flex items-start space-x-1.5">
                  <span className="text-amber-700 font-bold">•</span>
                  <span className="leading-tight">{u}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

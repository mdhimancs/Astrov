import { PlanetPosition, HouseInfo, VedicRasiName } from '../types';
import { VEDIC_RASIS } from '../data';

export interface LifeReadingPillar {
  id: string;
  category: string;
  sanskritName: string;
  headline: string;
  keyVerdict: 'Highly Auspicious' | 'Favorable & Growing' | 'Balanced / Steady' | 'Requires Conscious Care';
  badgeColor: string;
  summary: string;
  governingPlanets: string[];
  keyHouse: number;
  strengthRating: number; // 0 - 100
  specificDetails: {
    label: string;
    value: string;
  }[];
  actionableGuidance: string;
}

export interface ConciseLifeReading {
  seekerName: string;
  lagnaSign: string;
  lagnaLord: string;
  lagnaHousePlacement: number;
  moonSign: string;
  moonNakshatra: string;
  moonPada: number;
  sunSign: string;
  executiveSummary: string;
  overallLifeScore: number;
  dominantElement: string;
  atmakaraka: {
    planet: string;
    englishName: string;
    house: number;
    lesson: string;
  };
  pillars: LifeReadingPillar[];
  chiefQuestions: ChiefQuestionGuidance[];
  karmicRemedies: {
    ishtaDevata: string;
    beejMantra: string;
    beneficGemMetal: string;
    luckyColorsAndDays: string;
    vitalKarmaGuidance: string;
  };
}

export interface ChiefQuestionGuidance {
  id: string;
  question: string;
  vedicBasis: string;
  score: number;
  directAnswer: string;
  actionPlan: string[];
  vedicRemedy: string;
}

export function generateConciseLifeReading(
  planets: PlanetPosition[],
  houses: HouseInfo[],
  lagnaRasi: number,
  seekerName: string = 'Seeker',
  currentDashaLord?: string
): ConciseLifeReading {
  const lagnaRasiObj = VEDIC_RASIS[lagnaRasi - 1] || VEDIC_RASIS[0];
  const lagnaLord = lagnaRasiObj.lord;

  const sun = planets.find((p) => p.name === 'Surya') || planets[0];
  const moon = planets.find((p) => p.name === 'Chandra') || planets[1];
  const mars = planets.find((p) => p.name === 'Mangal');
  const mercury = planets.find((p) => p.name === 'Budha');
  const jupiter = planets.find((p) => p.name === 'Guru');
  const venus = planets.find((p) => p.name === 'Shukra');
  const saturn = planets.find((p) => p.name === 'Shani');
  const rahu = planets.find((p) => p.name === 'Rahu');
  const ketu = planets.find((p) => p.name === 'Ketu');

  const lagnaLordGraha = planets.find((p) => p.name === lagnaLord);
  const lagnaLordHouse = lagnaLordGraha?.house || 1;

  // Determine Atmakaraka (highest degree planet among 7 or 8 karakas, excluding Rahu/Ketu)
  const classical7 = planets.filter((p) => !['Rahu', 'Ketu', 'Lagna'].includes(p.name));
  const sortedByDeg = [...classical7].sort((a, b) => (b.degree + (b.minute || 0) / 60) - (a.degree + (a.minute || 0) / 60));
  const akGraha = sortedByDeg[0] || sun;

  const akLessons: Record<string, string> = {
    Surya: 'Mastering selfless leadership, dissolving ego, and honoring ancestral duties and fatherly figures.',
    Chandra: 'Cultivating emotional resilience, unconditional compassion, and maintaining mental equilibrium amidst fluctuating life tides.',
    Mangal: 'Righteous application of strength and passion, practicing non-violence (Ahimsa), and mastering impulse control.',
    Budha: 'Pure and measured communication, intellectual integrity, and using analytical sharpness for righteous problem-solving.',
    Guru: 'Humility in wisdom, respecting all teachers, upholding dharmic truth, and guiding others selflessly.',
    Shukra: 'Refining love and desires, practicing fidelity, elevating sensory beauty into divine spiritual surrender.',
    Shani: 'Patience, serving the underprivileged, embracing duty without entitlement, and enduring karmic austerity with graceful fortitude.',
  };

  // Determine Dominant Element across Lagna, Sun, Moon
  const sunElement = VEDIC_RASIS[(sun.rasiNumber || 1) - 1]?.element || 'Agni (Fire)';
  const moonRasiObj = VEDIC_RASIS[(moon.rasiNumber || 1) - 1];
  const moonElement = moonRasiObj?.element || 'Jala (Water)';
  const moonSignLord = moonRasiObj?.lord || 'Chandra';
  const elements = [lagnaRasiObj.element, sunElement, moonElement];
  const elementCounts: Record<string, number> = {};
  elements.forEach((el) => {
    elementCounts[el] = (elementCounts[el] || 0) + 1;
  });
  let dominantElement = 'Agni (Fire)';
  let maxCount = 0;
  Object.entries(elementCounts).forEach(([el, cnt]) => {
    if (cnt > maxCount) {
      maxCount = cnt;
      dominantElement = el;
    }
  });

  // House Lords & Placements
  const getHouseLord = (hNum: number) => {
    const rasiNumber = ((lagnaRasi - 1 + (hNum - 1)) % 12) + 1;
    return VEDIC_RASIS[rasiNumber - 1]?.lord;
  };

  const lord10 = getHouseLord(10);
  const lord10Graha = planets.find((p) => p.name === lord10);
  const lord2 = getHouseLord(2);
  const lord2Graha = planets.find((p) => p.name === lord2);
  const lord11 = getHouseLord(11);
  const lord11Graha = planets.find((p) => p.name === lord11);
  const lord7 = getHouseLord(7);
  const lord7Graha = planets.find((p) => p.name === lord7);
  const lord9 = getHouseLord(9);
  const lord9Graha = planets.find((p) => p.name === lord9);

  // 1. Pillar: Lagna & Physical Constitution
  const isLagnaLordWellPlaced = [1, 4, 5, 7, 9, 10, 11].includes(lagnaLordHouse);
  const lagnaPillarScore = isLagnaLordWellPlaced ? 88 : 72;
  const lagnaPillar: LifeReadingPillar = {
    id: 'lagna_vitality',
    category: 'Self & Constitution',
    sanskritName: 'तनू भाव (Lagna & Vitality)',
    headline: `${lagnaRasiObj.sanskritName} Lagna governed by ${lagnaLord} in House ${lagnaLordHouse}`,
    keyVerdict: isLagnaLordWellPlaced ? 'Highly Auspicious' : 'Balanced / Steady',
    badgeColor: isLagnaLordWellPlaced ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-amber-50 text-amber-800 border-amber-300',
    summary: `This natal chart rises with ${lagnaRasiObj.sanskritName} (${lagnaRasiObj.westernEquivalent}) Ascendant, imparting an ${lagnaRasiObj.element} temperament. With Lagna lord ${lagnaLord} established in House ${lagnaLordHouse}, vitality and self-will are ${isLagnaLordWellPlaced ? 'robust and commanding' : 'nurtured through conscious discipline'}.`,
    governingPlanets: [lagnaLord, 'Lagna'],
    keyHouse: 1,
    strengthRating: lagnaPillarScore,
    specificDetails: [
      { label: 'Ascendant Sign', value: `${lagnaRasiObj.sanskritName} (${lagnaRasiObj.westernEquivalent})` },
      { label: 'Ascendant Lord', value: `${lagnaLord} (Placed in H${lagnaLordHouse})` },
      { label: 'Elemental Nature', value: lagnaRasiObj.element },
      { label: 'Temperament Style', value: lagnaRasiObj.nature },
    ],
    actionableGuidance: 'Begin mornings with 10 minutes of solar contemplation or prayer toward East, maintaining postural discipline to fortify lagna vitality.',
  };

  // 2. Pillar: Mind & Emotional Nature
  const isMoonStrong = ['Exalted', 'Moolatrikona', 'Own Sign'].includes(moon.dignity || '') || [4, 5, 9, 1].includes(moon.house);
  const moonPillarScore = isMoonStrong ? 86 : 74;
  const moonPillar: LifeReadingPillar = {
    id: 'mind_emotions',
    category: 'Mind & Subconscious',
    sanskritName: 'चंद्र राशि (Mind & Emotion)',
    headline: `${moon.rasiName} Moon in ${moon.nakshatra} Nakshatra (Pada ${moon.pada || 1})`,
    keyVerdict: isMoonStrong ? 'Highly Auspicious' : 'Favorable & Growing',
    badgeColor: isMoonStrong ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-sky-50 text-sky-800 border-sky-300',
    summary: `Your psychological seat is anchored in ${moon.rasiName} ruled by ${moonSignLord}, influenced by the cosmic vibration of ${moon.nakshatra}. You process the world through deep instinct, valuing loyalty, mental clarity, and purposeful emotional attachments.`,
    governingPlanets: ['Chandra', moon.nakshatraLord || 'Chandra'],
    keyHouse: moon.house,
    strengthRating: moonPillarScore,
    specificDetails: [
      { label: 'Moon Sign (Rasi)', value: moon.rasiName },
      { label: 'Birth Nakshatra', value: `${moon.nakshatra} (Pada ${moon.pada || 1})` },
      { label: 'Lunar House', value: `House ${moon.house}` },
      { label: 'Emotional Dignity', value: moon.dignity || 'Cordial / Functional' },
    ],
    actionableGuidance: 'Stay hydrated with water kept in a silver tumbler; avoid taking major emotional or financial decisions late at night during waning moon cycles.',
  };

  // 3. Pillar: Career & Professional Trajectory
  const isCareerLordStrong = [1, 4, 5, 9, 10, 11].includes(lord10Graha?.house || 10);
  const careerScore = isCareerLordStrong ? 90 : 78;
  const careerArchetype = ['Surya', 'Mangal'].includes(lord10)
    ? 'Executive Leadership, Governance & Enterprise'
    : ['Guru', 'Budha'].includes(lord10)
    ? 'Advisory, Strategy, Finance & Intellectual Systems'
    : ['Shukra'].includes(lord10)
    ? 'Creative Innovation, Diplomacy, Luxury & High Trade'
    : 'Systemic Architecture, Technology, Operations & Industry';

  const careerPillar: LifeReadingPillar = {
    id: 'career_vocation',
    category: 'Career & Status',
    sanskritName: 'दशम भाव (Karma & Vocation)',
    headline: `10th Lord ${lord10} placed in House ${lord10Graha?.house || 10} — ${careerArchetype}`,
    keyVerdict: isCareerLordStrong ? 'Highly Auspicious' : 'Favorable & Growing',
    badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    summary: `Professional destiny is directed toward ${careerArchetype}. With 10th lord ${lord10} in House ${lord10Graha?.house || 10}, career progression compounds steadily through methodical excellence, commanding respect from superiors, institutions, and clients.`,
    governingPlanets: [lord10, 'Surya', 'Shani'],
    keyHouse: 10,
    strengthRating: careerScore,
    specificDetails: [
      { label: '10th House Sign', value: VEDIC_RASIS[((lagnaRasi + 8) % 12)].sanskritName },
      { label: '10th Lord (Karmesh)', value: `${lord10} (in H${lord10Graha?.house || 10})` },
      { label: 'Primary Archetype', value: careerArchetype },
      { label: 'Industry Resonance', value: 'Technology, Strategic Leadership, Management, Commercial Enterprise' },
    ],
    actionableGuidance: 'Maintain transparency with leadership and team members; aligning professional commitments with ethical integrity ensures long-lasting promotions and recognition.',
  };

  // 4. Pillar: Wealth & Financial Trajectory
  const isWealthLordStrong = [1, 2, 5, 9, 11].includes(lord2Graha?.house || 2) || [1, 2, 5, 9, 11].includes(lord11Graha?.house || 11);
  const wealthScore = isWealthLordStrong ? 88 : 75;
  const wealthPillar: LifeReadingPillar = {
    id: 'wealth_assets',
    category: 'Wealth & Assets',
    sanskritName: 'धन व लाभ (Wealth & Gains)',
    headline: `2nd Lord ${lord2} (H${lord2Graha?.house || 2}) & 11th Lord ${lord11} (H${lord11Graha?.house || 11})`,
    keyVerdict: isWealthLordStrong ? 'Highly Auspicious' : 'Balanced / Steady',
    badgeColor: isWealthLordStrong ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-amber-50 text-amber-800 border-amber-300',
    summary: `Financial blueprint demonstrates enduring wealth retention. The interplay between savings house (H2) and regular gains (H11) indicates that while initial years require budgeted compounding, mid-life triggers significant asset multiplication through property, strategic investments, and professional equity.`,
    governingPlanets: [lord2, lord11, 'Guru', 'Shukra'],
    keyHouse: 2,
    strengthRating: wealthScore,
    specificDetails: [
      { label: '2nd Lord (Savings)', value: `${lord2} (H${lord2Graha?.house || 2})` },
      { label: '11th Lord (Gains)', value: `${lord11} (H${lord11Graha?.house || 11})` },
      { label: 'Dhana Potential', value: isWealthLordStrong ? 'High Compounding Capacity' : 'Steady Incremental Inflow' },
      { label: 'Core Asset Channels', value: 'Real Estate, Structured Funds, Commercial Ventures' },
    ],
    actionableGuidance: 'Set aside a fixed percentage of income into long-term sovereign or asset-backed instruments before discretionary spending; avoid high-risk speculative day-trading.',
  };

  // 5. Pillar: Relationships & Domestic Peace
  const isPartnerLordStrong = [1, 4, 5, 7, 9, 10, 11].includes(lord7Graha?.house || 7);
  const relationshipScore = isPartnerLordStrong ? 82 : 70;
  const relationshipPillar: LifeReadingPillar = {
    id: 'partnership_marriage',
    category: 'Partnership & Family',
    sanskritName: 'सप्तम भाव (Partnership & Marriage)',
    headline: `7th House of Union governed by ${lord7} (placed in House ${lord7Graha?.house || 7})`,
    keyVerdict: isPartnerLordStrong ? 'Favorable & Growing' : 'Requires Conscious Care',
    badgeColor: isPartnerLordStrong ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-amber-50 text-amber-800 border-amber-300',
    summary: `Marriage and commercial partnerships call for intellectual harmony and clear mutual boundaries. The spouse is likely to be supportive, career-oriented, and dignified. Conscious communication and emotional validation dissolve transient friction.`,
    governingPlanets: [lord7, 'Shukra', 'Guru'],
    keyHouse: 7,
    strengthRating: relationshipScore,
    specificDetails: [
      { label: '7th House Sign', value: VEDIC_RASIS[((lagnaRasi + 5) % 12)].sanskritName },
      { label: '7th Lord (Kalatradesh)', value: `${lord7} (H${lord7Graha?.house || 7})` },
      { label: 'Venus / Jupiter Influence', value: `${venus?.dignity || 'Active'} Venus, ${jupiter?.dignity || 'Benefic'} Jupiter` },
      { label: 'Harmony Catalyst', value: 'Shared spiritual goals & transparent mutual decisions' },
    ],
    actionableGuidance: 'Prioritize active listening and scheduled quality time with your spouse; honoring in-laws and elders directly cleanses 7th and 9th house karmic blockages.',
  };

  // 6. Pillar: Dharma, Destiny & Soul Purpose
  const isBhagyaLordStrong = [1, 4, 5, 9, 10, 11].includes(lord9Graha?.house || 9);
  const dharmaScore = isBhagyaLordStrong ? 92 : 80;
  const dharmaPillar: LifeReadingPillar = {
    id: 'dharma_soul_purpose',
    category: 'Dharma & Higher Fortune',
    sanskritName: 'नवम भाव व आत्मकारक (Soul Purpose)',
    headline: `Atmakaraka is ${akGraha.name} • 9th Lord ${lord9} in House ${lord9Graha?.house || 9}`,
    keyVerdict: 'Highly Auspicious',
    badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    summary: `Your soul’s central lesson (Atmakaraka ${akGraha.name} in H${akGraha.house}) revolves around: "${akLessons[akGraha.name] || 'living in righteous harmony'}". Fortune (Bhagya) blossoms when you mentor others, respect ancestral traditions, and maintain unwavering ethical standards in business and family life.`,
    governingPlanets: [akGraha.name, lord9, 'Guru'],
    keyHouse: 9,
    strengthRating: dharmaScore,
    specificDetails: [
      { label: 'Atmakaraka (King Planet)', value: `${akGraha.name} (${akGraha.englishName}) in House ${akGraha.house}` },
      { label: '9th Lord (Bhagyesh)', value: `${lord9} (H${lord9Graha?.house || 9})` },
      { label: 'Soul Evolution Focus', value: akLessons[akGraha.name] || 'Dharmic Mastery' },
      { label: 'Ancestral Merit (Purva Punya)', value: 'Strong foundational blessing from past benevolent deeds' },
    ],
    actionableGuidance: 'Support education for underprivileged children or donate books and grain on Thursdays or auspicious festive days to awaken Bhagya Sthana.',
  };

  // 7. Pillar: Current Dasha & Strategic Timing Window
  const activeDashaName = currentDashaLord || lagnaLord;
  const timingPillar: LifeReadingPillar = {
    id: 'timing_dasha_phase',
    category: 'Timing & Current Phase',
    sanskritName: 'दशा व कालखंड (Active Dasha Phase)',
    headline: `Active ${activeDashaName} Mahadasha Cycle`,
    keyVerdict: 'Favorable & Growing',
    badgeColor: 'bg-sky-50 text-sky-800 border-sky-300',
    summary: `The current planetary cycle under ${activeDashaName} emphasizes strategic consolidation, skill enhancement, and establishing durable foundations. This period supports disciplined enterprise, relocation or property expansion, and deepening family ties.`,
    governingPlanets: [activeDashaName, 'Guru', 'Shani'],
    keyHouse: lagnaLordHouse,
    strengthRating: 84,
    specificDetails: [
      { label: 'Active Mahadasha', value: `${activeDashaName} Mahadasha` },
      { label: 'Strategic Life Focus', value: 'Consolidation, Career Growth & Asset Stabilization' },
      { label: 'Key Transit Backdrop', value: 'Saturn & Jupiter providing structural realignment' },
      { label: 'Recommended Approach', value: 'Long-term vision over hasty short-term gratification' },
    ],
    actionableGuidance: 'Chant the beej mantra of the active dasha lord weekly and perform charity on the corresponding planetary weekday.',
  };

  const pillars = [lagnaPillar, moonPillar, careerPillar, wealthPillar, relationshipPillar, dharmaPillar, timingPillar];
  const overallLifeScore = Math.round(pillars.reduce((acc, p) => acc + p.strengthRating, 0) / pillars.length);

  // Executive Holistic Summary
  const executiveSummary = `Your Janam Kundali reflects a resilient, high-potential life chart anchored by ${lagnaRasiObj.sanskritName} Lagna and ${moon.rasiName} Chandra. The planetary disposition bridges practical execution with high dharmic intelligence. Professional authority compounds strongly through structured perseverance, supported by an Atmakaraka ${akGraha.name} indicating refined leadership and wisdom. While mid-life brings rapid asset growth, prioritizing emotional balance and proactive health discipline ensures enduring prosperity, domestic harmony, and spiritual peace.`;

  // Tailored Karmic Remedies based on Lagna
  const lagnaRemedies: Record<string, { ishta: string; mantra: string; gem: string; lucky: string; karma: string }> = {
    Mesha: {
      ishta: 'Lord Hanuman & Lord Kartikeya',
      mantra: 'Om Namo Bhagavate Vasudevaya & Hanuman Chalisa daily',
      gem: 'Red Coral (Moonga) or Copper ring on Ring Finger (after trial)',
      lucky: 'Tuesday & Sunday • Saffron, Coral Red & Cream White',
      karma: 'Offer sweet jaggery-rotis or feed red lentils to birds and workers on Tuesdays.',
    },
    Vrishabha: {
      ishta: 'Goddess Mahalakshmi & Sri Lalita Tripurasundari',
      mantra: 'Om Shreem Mahalakshmiyei Namaha & Sri Suktam',
      gem: 'White Zircon, Opal or Silver ring on Middle/Thumb',
      lucky: 'Friday & Wednesday • Opalescent White, Pastel Pink & Cream',
      karma: 'Respect women, maintain neat fragrant attire, and donate cow ghee or rice on Fridays.',
    },
    Mithuna: {
      ishta: 'Lord Maha Vishnu & Lord Ganesha',
      mantra: 'Om Namo Narayanaya & Vishnu Sahasranama Stotram',
      gem: 'Emerald (Panna) or Green Tourmaline in Bronze/Gold',
      lucky: 'Wednesday & Friday • Mint Green, Emerald & Pale Yellow',
      karma: 'Feed soaked green moong dal or fresh grass to cows and support needy students with books.',
    },
    Karka: {
      ishta: 'Lord Shiva & Parvati Mata',
      mantra: 'Om Namah Shivaya & Shiva Panchakshari Stotra',
      gem: 'Natural Pearl (Moti) or Moonstone in Pure Silver',
      lucky: 'Monday & Thursday • Pearl White, Cream & Light Sky Blue',
      karma: 'Seek mother’s blessings daily, drink water from silver tumbler, and offer milk/water to Shiva Lingam.',
    },
    Simha: {
      ishta: 'Lord Surya Narayana & Lord Rama',
      mantra: 'Aditya Hridaya Stotra & Gayatri Mantra at dawn',
      gem: 'Ruby (Manikya) or Red Garnet in Copper or Gold',
      lucky: 'Sunday & Tuesday • Saffron, Crimson Red & Golden Amber',
      karma: 'Wake before sunrise, offer Surya Arghya in a copper vessel, and always maintain your spoken word.',
    },
    Kanya: {
      ishta: 'Lord Ganesha & Sri Krishna',
      mantra: 'Sankat Nashana Ganesha Stotra & Om Budhaya Namaha',
      gem: 'Emerald (Panna) or Peridot in Gold/Bronze on Little Finger',
      lucky: 'Wednesday & Saturday • Olive Green, Mint & Off-White',
      karma: 'Keep financial accounts transparent and feed birds with birdseed or grains on Wednesdays.',
    },
    Tula: {
      ishta: 'Goddess Lakshmi & Maa Durga',
      mantra: 'Sri Suktam & Durga Saptashati Shlokas',
      gem: 'Diamond or White Sapphire / Opal in Silver/Platinum',
      lucky: 'Friday & Saturday • Cream, Rose Pink & White',
      karma: 'Maintain harmony in marriage, donate white flowers or curd to temples, and avoid speculative shortcuts.',
    },
    Vrischika: {
      ishta: 'Lord Hanuman & Lord Shiva',
      mantra: 'Hanuman Vadavanala Stotra & Mahamrityunjaya Mantra',
      gem: 'Red Coral in Copper on Ring Finger (if benefic)',
      lucky: 'Tuesday & Sunday • Deep Rust Red, Maroon & Gold',
      karma: 'Support younger siblings, control impulsive speech, and donate warm meals to hospital patients.',
    },
    Dhanu: {
      ishta: 'Lord Dakshinamurthy & Lord Vishnu',
      mantra: 'Guru Stotram & Om Brim Brihaspataye Namaha',
      gem: 'Yellow Sapphire (Pukhraj) or Citrine in Brass/Gold',
      lucky: 'Thursday & Sunday • Golden Yellow, Turmeric & Saffron',
      karma: 'Respect teachers and spiritual gurus; apply saffron tilak and water a Peepal tree on Thursdays.',
    },
    Makara: {
      ishta: 'Lord Shiva & Lord Shani Dev',
      mantra: 'Dasharatha Shani Stotra & Om Sham Shanaischaraya Namaha',
      gem: 'Blue Sapphire (Neelam - after trial) or Amethyst in Panchdhatu',
      lucky: 'Saturday & Wednesday • Navy Blue, Slate Grey & Charcoal',
      karma: 'Treat subordinates, elderly workers, and domestic help with fairness, generosity, and respect.',
    },
    Kumbha: {
      ishta: 'Lord Shiva & Lord Bhairava',
      mantra: 'Maha Mrityunjaya Mantra & Rudrashtakam',
      gem: 'Amethyst or Blue Topaz in Silver/Iron on Middle Finger',
      lucky: 'Saturday & Friday • Electric Blue, Indigo & Silver Grey',
      karma: 'Feed street dogs, practice humble charitable giving without vanity, and maintain orderly living spaces.',
    },
    Meena: {
      ishta: 'Lord Sri Hari Vishnu & Goddess Saraswati',
      mantra: 'Vishnu Sahasranama & Om Graam Greem Graum Sah Gurave Namaha',
      gem: 'Yellow Topaz or Natural Pukhraj in Gold/Yellow Brass',
      lucky: 'Thursday & Monday • Saffron Yellow, Cream & Pale Gold',
      karma: 'Feed fish or birds, respect elders and preceptors, and meditate in silent contemplation regularly.',
    },
  };

  const selectedRemedy = lagnaRemedies[lagnaRasiObj.sanskritName] || lagnaRemedies.Mesha;

  // ==========================================
  // CHIEF QUESTIONS: CHART-BACKED STRATEGIC ANSWERS
  // ==========================================
  const lord6 = getHouseLord(6);
  const lord6Graha = planets.find((p) => p.name === lord6);
  const lord5 = getHouseLord(5);
  const lord5Graha = planets.find((p) => p.name === lord5);
  const lord8 = getHouseLord(8);
  const lord8Graha = planets.find((p) => p.name === lord8);
  const lord12 = getHouseLord(12);
  const lord12Graha = planets.find((p) => p.name === lord12);

  const isMercuryStrong = ['Exalted', 'Moolatrikona', 'Own Sign'].includes(mercury?.dignity || '') || [1, 4, 5, 9, 10, 11].includes(mercury?.house || 0);
  const isJupiterStrong = ['Exalted', 'Moolatrikona', 'Own Sign'].includes(jupiter?.dignity || '') || [1, 4, 5, 9, 10, 11].includes(jupiter?.house || 0);
  const isSaturnStrong = ['Exalted', 'Moolatrikona', 'Own Sign'].includes(saturn?.dignity || '') || [3, 6, 10, 11].includes(saturn?.house || 0);

  // Q1: High-Paying Job Quickly
  const quickJobScore = Math.min(96, Math.round((careerScore + (isMercuryStrong ? 88 : 74) + (isJupiterStrong ? 88 : 76)) / 3));
  const q1: ChiefQuestionGuidance = {
    id: 'quick_high_paying_job',
    question: 'How to secure a high-paying job quickly?',
    vedicBasis: `6th Lord ${lord6} (H${lord6Graha?.house || 6}) • 10th Lord ${lord10} (H${lord10Graha?.house || 10}) • 11th Lord ${lord11} (H${lord11Graha?.house || 11}) • Active ${activeDashaName} Dasha`,
    score: quickJobScore,
    directAnswer: `Rapid compensation growth activates through the 6th–10th–11th Artha triangle. With 10th lord ${lord10} in House ${lord10Graha?.house || 10} and 11th lord ${lord11} in House ${lord11Graha?.house || 11}, target decision-maker roles (strategy, architecture, revenue-owning P&L, or specialized advisory) rather than generic lateral roles. Mercury (${mercury?.rasiName || ''}, H${mercury?.house || 1}) governs offer negotiation—direct outreach to hiring directors and executive recruiters converts twice as fast as portal applications.`,
    actionPlan: [
      'Target top-decile compensation bands by pitching measurable ROI case studies (cost saved, revenue unlocked, or risk mitigated) in your first outreach.',
      `Leverage ${activeDashaName} Dasha alignment by scheduling final compensation and interview rounds on Thursdays (Guru) or Wednesdays (Budha) between 9:30 AM and 12:00 PM.`,
      'Activate dormant 11th-house (Labha) network channels: re-engage former bosses, senior alumni, and industry mentors directly within 14 days.',
    ],
    vedicRemedy: 'Recite Vishnu Sahasranama or Budha Beej Mantra on Wednesdays; offer green moong / sweet saffron rice and keep a small solid silver piece in your work wallet during interviews.',
  };

  // Q2: Deep Research & Expertise in Job / Education
  const researchPlanets = [ketu, mercury, jupiter].filter(Boolean);
  const has8thResearch = [mercury?.house, ketu?.house, jupiter?.house, sun?.house, lord5Graha?.house, lord9Graha?.house].includes(8);
  const researchScore = has8thResearch || [8, 5, 9, 12].includes(lord8Graha?.house || 0) ? 91 : 83;
  const q2: ChiefQuestionGuidance = {
    id: 'deep_research_expertise',
    question: 'How to build deep research capability & rare domain expertise in job/education?',
    vedicBasis: `5th Lord ${lord5} (H${lord5Graha?.house || 5}) • 8th House (Deep R&D, Lord ${lord8} in H${lord8Graha?.house || 8}) • Ketu (H${ketu?.house || 7}) & Budha (H${mercury?.house || 1})`,
    score: researchScore,
    directAnswer: `True mastery comes from uniting the 5th House (analytical scholarship), 8th House (forensic/deep R&D), and Ketu (hyper-focused micro-precision, currently in H${ketu?.house || 7} ${ketu?.rasiName || ''}). Rather than surface-level generalist skills, your chart rewards going 10x deeper into one defensible specialization—quantitative systems, deep tech/AI, policy/regulatory mastery, or proprietary research methodologies.`,
    actionPlan: [
      'Block 90 uninterrupted minutes every morning (ideally before 8:00 AM, Surya/Brahma Muhurta window) strictly for deep primary research, whitepapers, or technical synthesis with zero notifications.',
      `Channel Ketu (H${ketu?.house || 7}) and 8th Lord ${lord8} (H${lord8Graha?.house || 8}) by maintaining a structured "Second Brain" / research monograph and publishing authoritative technical teardowns or patents.`,
      'Sit facing North or North-East (Ishanya) during study and deep problem-solving to maximize Mercury and Jupiter Digbala.',
    ],
    vedicRemedy: 'Chant Sankat Nashana Ganesha Stotra before starting deep study; apply a light saffron or sandalwood tilak and donate books/stationery to students on Thursdays.',
  };

  // Q3: Steady Financial Growth — 100-200 Crore Portfolio & Healthy Debt-Equity Ratio
  const hasStrongDhana = isWealthLordStrong || isJupiterStrong || isSaturnStrong;
  const debtHouseStress = [6, 8, 12].includes(lord2Graha?.house || 0) || [6, 8].includes(mars?.house || 0) || [6, 8].includes(rahu?.house || 0);
  const wealthScaleScore = hasStrongDhana ? (debtHouseStress ? 82 : 91) : 78;
  const recommendedDebtCap = debtHouseStress ? '≤ 0.25x (Strict Conservative Leverage)' : '≤ 0.35x (Low-Leverage Growth)';
  const q3: ChiefQuestionGuidance = {
    id: 'portfolio_100_200cr_debt_equity',
    question: 'How to achieve steady financial stability & build a ₹100–200 Cr portfolio with a healthy debt-equity ratio?',
    vedicBasis: `2nd Lord ${lord2} (H${lord2Graha?.house || 2}) • 11th Lord ${lord11} (H${lord11Graha?.house || 11}) • 6th Debt Lord ${lord6} (H${lord6Graha?.house || 6}) • Guru (H${jupiter?.house || 1}) & Shani (H${saturn?.house || 1})`,
    score: wealthScaleScore,
    directAnswer: `Scaling to ₹100–200 Crore requires shifting from linear salary savings to Shani-backed (H${saturn?.house || 1}) multi-year equity compounding paired with Guru (H${jupiter?.house || 1}) governance over capital allocation. ${debtHouseStress ? 'Because your 6th/8th debt axis carries active planetary intensity, avoid over-leveraged margin, personal guarantees, or unhedged high-interest debt.' : 'Your 6th/11th structure supports disciplined, productive asset-backed credit while keeping liquid equity dominant.'} Maintain a target Debt-to-Equity ratio of ${recommendedDebtCap}.`,
    actionPlan: [
      `Target Portfolio Architecture (Healthy Debt-Equity ${recommendedDebtCap}): 60–65% high-conviction compounding equity / equity ownership & IP; 20–25% cash-flowing commercial/prime real estate (low LTV ≤ 30%); 15% sovereign/AAA liquid reserves so you are never a forced seller during downturns.`,
      'Treat cash flow from high-paying career/advisory (H10/H6) solely as fuel to acquire non-linear appreciating equity stakes, ESOPs, or scalable business equity.',
      'Rebalance semi-annually and enforce a strict "zero lifestyle debt / zero speculative F&O leverage" rule whenever Rahu or 8th-house transits peak.',
    ],
    vedicRemedy: 'Recite Sri Suktam every Friday morning and light a cow-ghee lamp; donate black sesame/mustard oil on Saturdays to keep Shani compounding steady and protect against 6th/8th debt shocks.',
  };

  // Q4: High-Impact Profession
  const highImpactScore = Math.min(95, Math.round((careerScore + dharmaScore) / 2));
  const q4: ChiefQuestionGuidance = {
    id: 'high_impact_profession',
    question: 'How to establish a high-impact, influential profession?',
    vedicBasis: `Surya (H${sun.house} ${sun.rasiName}) • Atmakaraka ${akGraha.name} (H${akGraha.house}) • 10th Lord ${lord10} (H${lord10Graha?.house || 10})`,
    score: highImpactScore,
    directAnswer: `High-impact authority flows through Surya (H${sun.house} in ${sun.rasiName}) and Atmakaraka ${akGraha.name} (H${akGraha.house}). Your chart does not find fulfillment in invisible routine tasks; true stature rises when you own mission-critical mandates—building scalable systems, leading cross-functional teams, advising executive boards, or shaping institutional strategy.`,
    actionPlan: [
      'Transition from individual contributor tasks to owning system-level outcomes, governance frameworks, or flagship enterprise initiatives.',
      'Cultivate public intellectual authority: speak on panels, mentor junior leaders, and become the go-to escalation solver for high-stakes problems.',
      'Face East while conducting major leadership meetings and uphold zero-compromise integrity to compound Surya and 10th-house reputation.',
    ],
    vedicRemedy: 'Offer Surya Arghya in a copper vessel at sunrise facing East while chanting Aditya Hridaya Stotra on Sundays; honor father figures and senior mentors.',
  };

  // Q5: Healthy, Constructive Married Life
  const is7thAfflicted = [rahu?.house, ketu?.house, saturn?.house, mars?.house].includes(7) || [6, 8, 12].includes(lord7Graha?.house || 0);
  const marriageScore = is7thAfflicted ? 76 : 86;
  const q5: ChiefQuestionGuidance = {
    id: 'healthy_constructive_marriage',
    question: 'How to build a healthy, constructive & emotionally strong married life?',
    vedicBasis: `7th Lord ${lord7} (H${lord7Graha?.house || 7}) • Shukra (H${venus?.house || 1} ${venus?.rasiName || ''}) • Chandra (H${moon.house} ${moon.rasiName})`,
    score: marriageScore,
    directAnswer: `Marital resilience relies on balancing 7th Lord ${lord7} (H${lord7Graha?.house || 7}) with Venus (${venus?.rasiName || ''}) and Moon (${moon.rasiName}). ${is7thAfflicted ? 'Planetary intensity around the 7th/8th axis means small daily stressors or external noise can escalate if left unspoken.' : 'The 7th-house signature strongly supports enduring loyalty and mutual respect.'} A constructive marriage flourishes when both partners operate as a unified private team with shared rituals, appreciation, and clear conflict-resolution rules.`,
    actionPlan: [
      'Institute a weekly 30-minute calm "couple alignment check-in" (handling logistics, finances, and emotional needs without interruption or blame).',
      'Never carry unresolved work stress (H10) or external family debates into evening bedroom hours (H12/Shukra sanctuary).',
      'Invest intentionally in shared experiences, peaceful travel (H9/H12), and joint long-term goals rather than keeping parallel schedules.',
    ],
    vedicRemedy: 'Keep fresh white flowers or mild natural sandalwood/rose fragrance in the bedroom; observe Friday harmony rituals and recite Uma-Maheshwara or Shiva-Parvati prayers together.',
  };

  // Q6: Stopping Interference & Influence from In-Laws
  const has8thStress = [rahu?.house, mars?.house, saturn?.house, sun?.house, ketu?.house].includes(8) || [8, 12].includes(lord7Graha?.house || 0) || [7, 2].includes(lord8Graha?.house || 0);
  const boundaryScore = has8thStress ? 74 : 84;
  const q6: ChiefQuestionGuidance = {
    id: 'stop_inlaw_interference',
    question: 'How to stop interference and external influence from in-laws cleanly?',
    vedicBasis: `8th House (In-Laws / Spouse Kutumba, Lord ${lord8} in H${lord8Graha?.house || 8}) • 7th Lord ${lord7} (H${lord7Graha?.house || 7}) • Rahu (H${rahu?.house || 1}) & Mangal (H${mars?.house || 1})`,
    score: boundaryScore,
    directAnswer: `In Jyotish, the 8th House (2nd from the 7th) governs the spouse’s parental family (in-laws), joint family politics, and hidden emotional undercurrents. ${has8thStress ? `With active planetary tension touching the 8th/7th boundary (Lord ${lord8} in H${lord8Graha?.house || 8}, Rahu in H${rahu?.house || 1}), unguarded openness invites unsolicited advice or micromanagement.` : `While 8th Lord ${lord8} in H${lord8Graha?.house || 8} shows cordial baseline intentions, clear boundaries remain essential so advice never turns into control.`} The antidote is calm, united, private boundaries—never reactive confrontation.`,
    actionPlan: [
      'Maintain strict "Information & Financial Privacy": neither partner shares marital disagreements, career compensation details, or major investment decisions with either set of parents before the couple finalizes them together.',
      'Present a 100% Unified Spousal Front: politely thank elders for their wishes ("We appreciate your concern, we have already handled this together") without justifying or arguing.',
      'Preserve independent residential/decision-making space (4th House Sukha Sthana) and establish warm, time-bounded courtesy visits rather than open-ended household involvement.',
    ],
    vedicRemedy: 'Keep the South-West corner of the home clean, heavy, and clutter-free (stabilizes Rahu); keep a small solid silver square in your bedroom sanctuary and chant Durga Kavach or Hanuman Chalisa on Saturdays/Tuesdays to dissolve outside interference peacefully.',
  };

  // Q7: Negative People, Conspiracies, Interference, Ill Fame & Obstacles in Job, Finances & Normal Growth
  const has6th8th12thMalefics =
    [6, 8, 12].includes(rahu?.house || 0) ||
    [6, 8, 12].includes(saturn?.house || 0) ||
    [6, 8, 12].includes(mars?.house || 0) ||
    [6, 8, 12].includes(ketu?.house || 0);
  const hasApayashaRisk =
    [rahu?.house, saturn?.house, ketu?.house].includes(10) ||
    [rahu?.house, ketu?.house].includes(1) ||
    [6, 8, 12].includes(lord10Graha?.house || 0);
  const protectionScore = has6th8th12thMalefics ? (hasApayashaRisk ? 74 : 82) : 87;

  const q7: ChiefQuestionGuidance = {
    id: 'hidden_enemies_conspiracies_ill_fame',
    question:
      'How to stop people who constantly think negatively, conspire, interfere, spread ill fame & create obstacles in job, finances & normal growth?',
    vedicBasis: `6th Enemy Lord ${lord6} (H${lord6Graha?.house || 6}) • 8th Conspiracy/Obstruction Lord ${lord8} (H${lord8Graha?.house || 8}) • 12th Loss Lord ${lord12} (H${lord12Graha?.house || 12}) • Rahu (H${rahu?.house || 1}) & Shani (H${saturn?.house || 1})`,
    score: protectionScore,
    directAnswer: `In classical Jyotish, hidden enemies, office jealousy, gossip, and deliberate roadblocks stem from the 6th–8th–12th Trik axis combined with Rahu (H${rahu?.house || 1}) and Shani (H${saturn?.house || 1}). ${
      hasApayashaRisk
        ? `Because Rahu/Shani or the 10th lord (${lord10} in H${lord10Graha?.house || 10}) connects with sensitive reputation houses, envious peers or interfering relatives attempt to trigger Apayasha (ill fame) and slow normal career/financial momentum through misinformation.`
        : `Your 6th Lord ${lord6} (H${lord6Graha?.house || 6}) and 10th Lord ${lord10} (H${lord10Graha?.house || 10}) grant strong natural Shatru-Hanta (enemy-defeating) resilience once you starve conspirators of information and emotional reaction.`
    } Conspiracies only thrive on ambiguity and open vulnerability—documenting facts and operating quietly strips negative actors of power.`,
    actionPlan: [
      'Enforce Strict "Silent Execution Protocol" (Gupta Karma): never announce job interviews, salary negotiations, business expansions, investments, or family milestones until they are legally signed and irreversible. Rahu thrives on envy triggered by premature disclosure.',
      'Build an Unassailable Paper Trail at Work: follow up verbal meetings with concise email summaries, copy decision-makers on key deliverables, and keep objective metrics visible so workplace detractors cannot manufacture false blame or ill fame.',
      'Cut Negative Energetic & Social Channels: identify chronic pessimists, gossipers, and meddling outsiders; limit interactions to brief, neutral courtesy without sharing private weaknesses, financial figures, or household matters.',
      'Separate Financial Reserves (H2/H11) & Legal Agreements: maintain written contracts, clean compliance, and independent asset custody so external interference cannot freeze normal cash flow or growth.',
    ],
    vedicRemedy:
      'Recite Narasimha Kavach or Hanuman Bahuk / Bajrang Baan on Tuesdays & Saturdays to shatter hidden conspiracies and negative envy; offer Surya Arghya in copper at sunrise (shields 10th house against ill fame/Apayasha); and feed street dogs sweet rotis or black-sesame treats silently without discussing your remedies with others.',
  };

  const chiefQuestions: ChiefQuestionGuidance[] = [q1, q2, q3, q4, q5, q6, q7];

  return {
    seekerName,
    lagnaSign: lagnaRasiObj.sanskritName,
    lagnaLord,
    lagnaHousePlacement: lagnaLordHouse,
    moonSign: moon.rasiName,
    moonNakshatra: moon.nakshatra,
    moonPada: moon.pada || 1,
    sunSign: sun.rasiName,
    executiveSummary,
    overallLifeScore,
    dominantElement,
    atmakaraka: {
      planet: akGraha.name,
      englishName: akGraha.englishName,
      house: akGraha.house,
      lesson: akLessons[akGraha.name] || 'Spiritual self-mastery and integrity.',
    },
    pillars,
    chiefQuestions,
    karmicRemedies: {
      ishtaDevata: selectedRemedy.ishta,
      beejMantra: selectedRemedy.mantra,
      beneficGemMetal: selectedRemedy.gem,
      luckyColorsAndDays: selectedRemedy.lucky,
      vitalKarmaGuidance: selectedRemedy.karma,
    },
  };
}

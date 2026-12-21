export type VedicRasiName =
  | 'Mesha'
  | 'Vrishabha'
  | 'Mithuna'
  | 'Karka'
  | 'Simha'
  | 'Kanya'
  | 'Tula'
  | 'Vrischika'
  | 'Dhanu'
  | 'Makara'
  | 'Kumbha'
  | 'Meena';

export type WesternZodiacName =
  | 'Aries'
  | 'Taurus'
  | 'Gemini'
  | 'Cancer'
  | 'Leo'
  | 'Virgo'
  | 'Libra'
  | 'Scorpio'
  | 'Sagittarius'
  | 'Capricorn'
  | 'Aquarius'
  | 'Pisces';

export type GrahaName =
  | 'Surya'
  | 'Chandra'
  | 'Mangal'
  | 'Budha'
  | 'Guru'
  | 'Shukra'
  | 'Shani'
  | 'Rahu'
  | 'Ketu'
  | 'Lagna';

export interface PlanetPosition {
  name: GrahaName;
  englishName: string;
  symbol: string;
  rasiNumber: number; // 1 to 12
  rasiName: VedicRasiName;
  degree: number; // 0 to 30
  minute: number;
  totalDeg?: number; // 0 to 360 absolute degree
  isRetrograde: boolean;
  nakshatra: string;
  pada: number;
  nakshatraLord?: string;
  subLord?: string;
  house: number; // 1 to 12
  dignity?: 'Exalted' | 'Moolatrikona' | 'Own' | 'Friendly' | 'Neutral' | 'Enemy' | 'Debilitated';
  d9Position?: { rasiNumber: number; rasiName: VedicRasiName };
}

export interface HouseInfo {
  houseNumber: number;
  rasiNumber: number;
  rasiName: VedicRasiName;
  signLord: string;
  planets: PlanetPosition[];
  transitPlanets?: PlanetPosition[];
  significance: string;
  karaka: string;
  vedicName: string;
}

export interface BirthDetails {
  name: string;
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:MM
  place: string;
  latitude: number;
  longitude: number;
  timezone: number; // e.g., +5.5 for IST
}

export interface DashaPeriod {
  lord: GrahaName;
  antarLord: GrahaName;
  startDate: string;
  endDate: string;
  status: 'Current' | 'Upcoming' | 'Past';
}

export interface TransitPrediction {
  category: 'Career & Wealth' | 'Love & Family' | 'Health & Vitality' | 'Spiritual Growth';
  rating: number; // 1 - 5 stars
  headline: string;
  prediction: string;
  activePlanets: string[];
}

export interface PanchangInfo {
  date: string;
  tithi: string;
  nakshatra: string;
  yoga: string;
  karana: string;
  vara: string;
  rahuKaal: string;
  abhijitMuhurta: string;
  sunrise: string;
  sunset: string;
}

export interface UserProfile {
  id: string; // e.g. 'profile-1', 'profile-2'
  label: string; // e.g. 'Profile 1 (Self)', 'Profile 2 (Spouse)'
  name: string;
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:MM
  place: string;
  latitude: number;
  longitude: number;
  timezone: number;
  gender?: 'Male' | 'Female' | 'Other';
  notes?: string;
  relationship?: string;
  birthPlace?: string;
  updatedAt?: string;
  personalityTraits?: string[];
  wholeLifeReading?: string;
}

export interface PlanetaryMovementDetail {
  planet: GrahaName;
  englishName: string;
  symbol: string;
  currentSign: VedicRasiName;
  signNumber: number;
  degree: number;
  minute: number;
  isRetrograde: boolean;
  nakshatra: string;
  houseFromMoon: number;
  houseFromLagna: number;
  isBeneficTransit: boolean; // Traditional Gochar benefic houses (e.g. Jupiter in 2,5,7,9,11 from Moon; Saturn in 3,6,11; Sun in 3,6,10,11; etc.)
  influenceStrength: 'High' | 'Moderate' | 'Mild';
  vedicEffect: string;
  dos: string[];
  donts: string[];
  keyDatesOrIngress?: string;
}

export interface MonthWiseTransitPrediction {
  monthKey: string; // e.g. '2026-09', '2026-10'
  monthName: string; // e.g. 'September 2026', 'October 2026'
  tagline: string;
  overallRating: number; // 1 to 5
  planetaryMovements: {
    planet: GrahaName;
    event: string; // e.g. 'Surya enters Kanya (Virgo)', 'Guru in Mithuna retrograde'
    date: string;
    impactSummary: string;
  }[];
  careerWealthForecast: string;
  loveFamilyForecast: string;
  healthVitalityForecast: string;
  spiritualForecast: string;
  dos: string[];
  donts: string[];
  favorableDays: string;
  cautionDays: string;
  remedyOfMonth: string;
}

export interface MonthAspectGocharScores {
  health: number;
  job: number;
  wealth: number;
  relations: number;
  education: number;
  mental: number;
  nameFame: number;
  property: number;
  children: number;
  overall: number;
  healthDriver: string;
  jobDriver: string;
  wealthDriver: string;
  relationsDriver: string;
  educationDriver: string;
  mentalDriver: string;
  nameFameDriver: string;
  propertyDriver: string;
  childrenDriver: string;
}

export interface WeeklyPrediction {
  weekKey: string; // e.g. '2026-W43'
  weekTitle: string; // e.g. 'Week 43: Oct 19 - Oct 25, 2026'
  startDate: string;
  endDate: string;
  tagline: string;
  overallRating: number; // 1 to 5
  lunarPhase: string;
  auspiciousDays: string;
  cautionDays: string;
  careerFocus: string;
  wealthFocus: string;
  relationshipsFocus: string;
  healthFocus: string;
  educationFocus: string;
  foreignTravelFocus: string;
  familyFocus: string;
  overallTheme: string;
  weeklyRemedy: string;
}

export interface YearlyPrediction {
  year: number; // e.g. 2025, 2026, 2027, 2028
  themeTitle: string;
  overallRating: number; // 1 to 5
  ageInYear: number;
  munthaRasi: VedicRasiName;
  munthaHouse: number;
  munthaLord: string;
  varsheshwara: string; // Year Lord
  munthaEffect: string;
  majorTransitsSummary: {
    guruTransit: string;
    shaniTransit: string;
    rahuKetuTransit: string;
  };
  pillars: {
    careerAndJob: string;
    wealthAndBusiness: string;
    marriageAndFamily: string;
    healthAndVitality: string;
    educationAndIntellect: string;
    mentalStateAndSpirit: string;
    nameAndFame: string;
    propertyAndAssets: string;
    childrenAndProgeny: string;
  };
  quarterlyBreakdown: {
    quarter: string;
    period: string;
    tone: 'Peak Auspicious' | 'Progressive' | 'Consolidation' | 'Caution & Discipline';
    summary: string;
  }[];
  bestMonths: string;
  cautionMonths: string;
  annualRemedy: string;
  lifePathSynthesis: {
    progressedHouse: number;
    progressedRasi: VedicRasiName;
    progressedLord: string;
    natalPlanetsInProgressedHouse: string[];
    doubleTransitHouses: number[];
    doubleTransitSummary: string;
    lifePathHeadline: string;
    lifePathNarrative: string;
    lifePathScorecard: {
      dharmaAlignment: number;
      arthaMomentum: number;
      kamaHarmony: number;
      mokshaClarity: number;
      nameAndFameScore?: number;
      propertyScore?: number;
      childrenScore?: number;
    };
    domainForecasts?: {
      nameAndFame: {
        title: string;
        score: number;
        status: string;
        analysis: string;
        auspiciousWindows: string;
        remedy: string;
      };
      property: {
        title: string;
        score: number;
        status: string;
        analysis: string;
        auspiciousWindows: string;
        remedy: string;
      };
      children: {
        title: string;
        score: number;
        status: string;
        analysis: string;
        auspiciousWindows: string;
        remedy: string;
      };
    };
    purusharthaMatrix: {
      dharma: string;
      artha: string;
      kama: string;
      moksha: string;
    };
    triggeredNatalPlanets: {
      planet: string;
      natalPlacement: string;
      transitTrigger: string;
      lifePathImpact: string;
    }[];
    karmicTurningPoints: {
      window: string;
      title: string;
      activatedHouse: string;
      guidance: string;
    }[];
  };
}

export interface TransitDosAndDonts {
  category: 'Career & Investments' | 'Relationships & Marriage' | 'Health & Physical Wellbeing' | 'Decisions & Legal / Travel';
  dos: string[];
  donts: string[];
  planetaryReason: string;
}

export interface PlanetaryImpactRecord {
  planet: GrahaName;
  englishName: string;
  symbol: string;
  transitSign: string;
  houseFromLagna: number;
  houseFromMoon: number;
  motionStatus: string;
  specificEffect: string;
  healthEffect: string;
  jobEffect: string;
  businessEffect: string;
  relationEffect: string;
  marriageEffect: string;
  educationEffect: string;
  mentalStateEffect: string;
  tone: 'Auspicious' | 'Caution' | 'Transformative' | 'Neutral';
}

export interface BirthTimeHousePrediction {
  houseNumber: number;
  vedicName: string;
  signName: string;
  signLord: string;
  karaka: string;
  planetsHere: string[];
  headline: string;
  prediction: string;
  bhriguSamhitaReading: string;
  bhriguActivationAge: string;
  lalKitabReading: string;
  lalKitabPakkaGharLord: string;
  lalKitabUpay: string;
  lifeDomain:
    | 'Self & Vitality'
    | 'Wealth & Speech'
    | 'Courage & Skills'
    | 'Home & Emotional Peace'
    | 'Intellect & Children'
    | 'Health & Competition'
    | 'Marriage & Partnership'
    | 'Longevity & Secrets'
    | 'Fortune & Dharma'
    | 'Career & Profession'
    | 'Gains & Aspirations'
    | 'Moksha & Foreign';
  strengthScore: number;
}

export interface BhriguLalKitabSummary {
  bhriguBindu: {
    rasiName: VedicRasiName;
    rasiNumber: number;
    degree: number;
    minute: number;
    houseFromLagna: number;
    houseFromMoon: number;
    interpretation: string;
  };
  karmicBlueprint: string;
  bhagyodayaAges: {
    age: number;
    planet: string;
    house: number;
    milestone: string;
  }[];
  lalKitabRina: {
    name: string;
    status: 'Active Caution' | 'Harmonized';
    reason: string;
    upay: string;
  }[];
  lalKitabPlanetPlacements: {
    planet: string;
    khana: number;
    pakkaGhar: string;
    status: 'Awakened (Shubh)' | 'Mixed (Madhyam)' | 'Caution (Manda)';
    effect: string;
    remedy: string;
  }[];
}

export interface NatalYoga {
  name: string;
  sanskritName: string;
  planetsInvolved: string[];
  auspiciousness: 'High Raja Yoga' | 'Auspicious Dhana Yoga' | 'Spiritual Yoga' | 'Viparita Raja Yoga' | 'Auspicious Yoga' | 'Mahapurusha Yoga' | 'Dhana Yoga';
  category?: 'Raja Yoga' | 'Dhana Yoga' | 'Mahapurusha Yoga' | 'Intellect & Speech' | 'Spiritual & Protection';
  significance?: string;
  effect: string;
  isDashaActive?: boolean;
  activationStatus?: 'Active Now (Mahadasha)' | 'Active Now (Antardasha)' | 'Dormant (Awaiting Dasha)';
  activatingPlanet?: string;
  activationExplanation?: string;
}

export type DashaStrengthRating = 'Strong' | 'Moderate' | 'Weak';

export interface DashaStrengthInfo {
  score: number; // 0.0 to 10.0
  rating: DashaStrengthRating;
  label: string;
  statusBadge: string;
  colorClass: {
    bg: string;
    text: string;
    border: string;
    fineLine: string;
    lineColor: string;
  };
  dignity: string;
  housePlacement: string;
  mutualHouseAngle?: string;
  primaryEffect: string;
  guidanceTip: string;
}

export interface PratyantardashaInfo {
  planet: GrahaName;
  durationDays: number;
  durationStr: string;
  startDate: string; // Compact mm-yy format (e.g. "05-24")
  endDate: string;   // Compact mm-yy format (e.g. "07-24")
  exactStartDate?: string; // Exact day/month-year format (e.g. "15/05-24")
  exactEndDate?: string;   // Exact day/month-year format (e.g. "04/07-24")
  isCurrent: boolean;
  theme: string;
  strengthInfo: DashaStrengthInfo;
}

export interface DashaPartInfo {
  partNumber: 1 | 2 | 3;
  partName: string;
  stage: 'Arambha (Beginning)' | 'Madhya (Peak Fruition)' | 'Antya (Culmination / Chhidra)';
  startDate: string;
  endDate: string;
  durationYearsStr: string;
  isCurrent: boolean;
  strengthInfo: DashaStrengthInfo;
  description: string;
  focusArea: string;
}

export interface VimshottariDashaInfo {
  birthLord: GrahaName;
  birthLordTotalYears: number;
  yearsRemainingAtBirth: number;
  currentLord: GrahaName;
  cycle: {
    planet: GrahaName;
    durationYears: number;
    startAge: number;
    endAge: number;
    startMonthYear: string; // Compact mm-yy format (e.g. "05-90", "05-10")
    endMonthYear: string;   // Compact mm-yy format (e.g. "05-10", "05-24")
    startMonthYearFull?: string; // Full format (e.g. "May 1990")
    endMonthYearFull?: string;   // Full format (e.g. "May 2010")
    startDate?: string;     // dd-mm-yyyy format
    endDate?: string;       // dd-mm-yyyy format
    lifeTheme: string;
    strengthInfo?: DashaStrengthInfo;
    parts?: DashaPartInfo[];
  }[];
}

export interface AntardashaInfo {
  planet: GrahaName;
  durationMonths: number;
  durationYearsStr: string;
  startAge: number;
  endAge: number;
  startMonthYear: string; // Compact mm-yy format (e.g. "05-24")
  endMonthYear: string;   // Compact mm-yy format (e.g. "08-26")
  startMonthYearFull?: string;
  endMonthYearFull?: string;
  startDate?: string;     // dd-mm-yyyy format
  endDate?: string;       // dd-mm-yyyy format
  isCurrent: boolean;
  theme: string;
  strengthInfo?: DashaStrengthInfo;
  pratyantardashas?: PratyantardashaInfo[];
  parts?: DashaPartInfo[];
}

export interface DashaMonthlyPlanetaryGuidance {
  monthKey: string;
  monthName: string;
  mahadashaLord: GrahaName;
  antardashaLord?: GrahaName;
  dashaLordTransitSign: string;
  dashaLordHouseFromMoon: number;
  dashaLordHouseFromLagna: number;
  dashaLordStatus: string;
  synergyTone: 'Highly Auspicious' | 'Auspicious' | 'Transformative & Demanding' | 'Caution Required';
  keyPlanetaryChanges: {
    planet: GrahaName;
    event: string;
    date: string;
    impactSummary: string;
  }[];
  guidance: {
    careerAndFinances: string;
    relationshipsAndFamily: string;
    healthAndVitality: string;
    spiritualAndKarmic: string;
  };
  dos: string[];
  donts: string[];
  favorableDays: string;
  cautionDays: string;
  monthlyRemedy: string;
}

export interface AshtakavargaPoints {
  planet: GrahaName;
  points: number[]; // 12 houses
  total: number;
}

export interface DivisionalChart {
  name: string;
  vargaCode: string; // D1, D9, D10, etc.
  planets: PlanetPosition[];
  houses: HouseInfo[];
}

export interface VedicAstroPredictionResult {
  birthDetails: BirthDetails;
  natalLagna: number;
  natalRasi: number;
  natalNakshatra: string;
  sadeSatiStatus: {
    inSadeSati: boolean;
    phase?: 'Rising (1st Phase)' | 'Peak (2nd Phase)' | 'Setting (3rd Phase)' | 'Dhaiya (Small Panoti)' | 'None';
    description: string;
  };
  currentDasha: {
    mahaDasha: GrahaName;
    antarDasha: GrahaName;
    pratyantarDasha: GrahaName;
  };
  natalHouses: HouseInfo[];
  transitHouses: HouseInfo[];
  predictions: TransitPrediction[];
  aiComprehensiveReading: string;
  remedies: {
    mantra: string;
    gemstone: string;
    charity: string;
    deity: string;
  };
}

export interface TajikaSaham {
  name: string;
  sanskritName: string;
  rasiNumber: number;
  rasiName: VedicRasiName;
  degree: number;
  house: number;
  lord: GrahaName;
  significance: string;
}

export interface TajikaYoga {
  name: string;
  category: 'Ithasala (Fruitful)' | 'Ishrafa (Separation)' | 'Nakta (Transfer of Light)' | 'Yamaya (Obstacle)';
  planetsInvolved: string[];
  verdict: string;
  orb: string;
}

export interface TajikaSuite {
  targetYear: number;
  completedAge: number;
  muntha: {
    rasiNumber: number;
    rasiName: VedicRasiName;
    houseFromLagna: number;
    signLord: GrahaName;
    verdict: string;
    nature: 'Auspicious' | 'Challenging' | 'Moderate';
  };
  varshesha: {
    planet: GrahaName;
    title: string;
    office: string;
    rulingEffect: string;
  };
  sahams: TajikaSaham[];
  tajikYogas: TajikaYoga[];
}

export interface ChandraEmotionalSignificance {
  rasiNumber: number;
  sanskritName: VedicRasiName;
  englishName: string;
  element: 'Fire' | 'Earth' | 'Air' | 'Water';
  rulingPlanet: string;
  dignity: string;
  symbol: string;
  coreEmotionalArchetype: string;
  emotionalMindset: string;
  innerNeeds: string;
  stressTriggers: string[];
  instinctiveReactions: string;
  emotionalStrengths: string[];
  shadowPatterns: string[];
  intimacyAndAttachment: string;
  vedicPsychologicalRemedy: string;
}

export interface NatalCalculationResult {
  planets: PlanetPosition[];
  lagnaRasi: number;
  lagnaDeg: number;
  moonRasi: number;
  moonDeg: number;
  moonSignName: VedicRasiName;
  moonSignEnglish: string;
  moonNakshatra: string;
  moonPada: number;
  moonEmotionalSignificance: ChandraEmotionalSignificance;
}

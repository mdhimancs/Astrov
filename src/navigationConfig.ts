import {
  Compass,
  Calendar,
  Sparkles,
  Orbit,
  Users,
  Calculator,
  Flame,
  Globe,
  Brain,
  Circle,
  Layers,
  Award,
  Shield,
  Clock,
  BookOpen,
  HelpCircle,
  GraduationCap,
  HeartHandshake,
  AlertTriangle,
  Gem,
  Sun,
  Feather,
  LucideIcon,
} from 'lucide-react';

export interface SubMenuTab {
  id: string;
  label: string;
  hindiLabel: string;
  description: string;
  icon: LucideIcon;
}

export interface NavigationCategory {
  id: string;
  label: string;
  hindiLabel: string;
  description: string;
  icon: LucideIcon;
  defaultTab: string;
  tabs: SubMenuTab[];
}

export const NAVIGATION_CATEGORIES: NavigationCategory[] = [
  {
    id: 'charts',
    label: 'Janam Kundali & Charts',
    hindiLabel: 'जन्म कुण्डली एवं चक्र',
    description: 'Natal D1, Divisional Charts & Zodiac Wheels',
    icon: Compass,
    defaultTab: 'birth-predictions',
    tabs: [
      {
        id: 'birth-predictions',
        label: 'Janam Kundali (D1)',
        hindiLabel: 'जन्म पत्रिका',
        description: 'Ascendant, 12 Bhavas & Predictions',
        icon: Compass,
      },
      {
        id: 'planetary-effects',
        label: 'Planetary Effects',
        hindiLabel: 'ग्रह प्रभाव',
        description: 'Effects of 9 Planets on Houses',
        icon: Flame,
      },
      {
        id: 'celestial-wheel',
        label: '360° Sky Wheel',
        hindiLabel: 'खगोलीय चक्र',
        description: 'Real-time Celestial Sky Map',
        icon: Globe,
      },
      {
        id: 'divisional-charts',
        label: 'Divisional Charts',
        hindiLabel: 'वर्ग कुण्डली',
        description: 'Navamsha (D9), Dashamsha (D10)',
        icon: Brain,
      },
      {
        id: 'natal-chart',
        label: 'Natal Zodiac Wheel',
        hindiLabel: 'राशि चक्र',
        description: '360° Ring Zodiac Presentation',
        icon: Circle,
      },
    ],
  },
  {
    id: 'predictive',
    label: 'Predictive & Transits',
    hindiLabel: 'गोचर एवं दशा फल',
    description: 'Dasha, Gochar, Sade Sati & Varshaphala',
    icon: Calendar,
    defaultTab: 'monthly-predictions',
    tabs: [
      {
        id: 'monthly-predictions',
        label: 'Monthly & Yearly',
        hindiLabel: 'मासिक एवं वर्षफल',
        description: '2026 Varshaphala & Muntha Analysis',
        icon: Calendar,
      },
      {
        id: 'vimshottari-dasha',
        label: 'Vimshottari Dasha',
        hindiLabel: 'विंशोत्तरी दशा',
        description: '120-Year Mahadasha Cycles',
        icon: Layers,
      },
      {
        id: 'markesh',
        label: 'Markesh & Maraka',
        hindiLabel: 'मारकेश विश्लेषण',
        description: '2nd & 7th House Death-Inflicting Analysis',
        icon: Shield,
      },
      {
        id: 'critical-transits',
        label: 'Milestones & Transits',
        hindiLabel: 'महत्वपूर्ण गोचर',
        description: 'Karmic Timing & Turning Points',
        icon: Award,
      },
      {
        id: 'sadesati',
        label: 'Shani Sade Sati',
        hindiLabel: 'शनि साढ़े साती',
        description: 'Saturn 7.5 Year Cycle & Dhaiya',
        icon: Shield,
      },
      {
        id: 'transits',
        label: 'Live Gochar Machine',
        hindiLabel: 'लाइव गोचर',
        description: 'Interactive Planetary Clock',
        icon: Orbit,
      },
    ],
  },
  {
    id: 'remedies',
    label: 'Vedic Remedies & Upay',
    hindiLabel: 'वैदिक उपाय एवं शांति',
    description: 'Kundali Remedies & Dasha-Antardasha Upay',
    icon: Sparkles,
    defaultTab: 'kundali-remedies',
    tabs: [
      {
        id: 'kundali-remedies',
        label: '1. Janam Kundali Remedies',
        hindiLabel: 'जन्म कुण्डली उपाय',
        description: 'Dusthana (6/8/12), Weak Grahas & Dosha',
        icon: AlertTriangle,
      },
      {
        id: 'kaalsarp-dosha',
        label: 'Kaal Sarp Dosh Analysis',
        hindiLabel: 'काल सर्प दोष विश्लेषण',
        description: 'Applicability, 12 Types, Effects & Upay',
        icon: AlertTriangle,
      },
      {
        id: 'dasha-remedies',
        label: '2. Dasha & Antardasha',
        hindiLabel: 'दशा-अन्तर्दशा उपाय',
        description: 'Current Ruling Period Pacification',
        icon: Clock,
      },
      {
        id: 'gemstones-rudraksha',
        label: 'Gemstones & Rudraksha',
        hindiLabel: 'रत्न एवं रुद्राक्ष',
        description: 'Trikona Ratna & Mukhi Therapy',
        icon: Gem,
      },
      {
        id: 'lalkitab-lifestyle',
        label: 'Lal Kitab & Dinacharya',
        hindiLabel: 'लाल किताब एवं दिनचर्या',
        description: 'Karma Alignment & Satvik Habits',
        icon: Sun,
      },
      {
        id: 'all-remedies',
        label: 'All Remedies Master',
        hindiLabel: 'सम्पूर्ण उपाय संग्रह',
        description: 'Unified Parashari & Lal Kitab Prescription',
        icon: Feather,
      },
    ],
  },
  {
    id: 'ephemeris',
    label: 'Ephemeris & Panchang',
    hindiLabel: 'पंचांग एवं खगोल',
    description: 'Panchang, Ephemeris & Astronomical Motion',
    icon: Orbit,
    defaultTab: 'panchang',
    tabs: [
      {
        id: 'panchang',
        label: 'Vedic Panchang',
        hindiLabel: 'दैनिक पंचांग',
        description: 'Tithi, Vara, Nakshatra, Yoga, Parva',
        icon: Clock,
      },
      {
        id: 'astronomical-ephemeris',
        label: 'Ephemeris & Nakshatras',
        hindiLabel: 'ग्रह स्पष्ट एवं नक्षत्र',
        description: 'Astronomical Positions & 27 Stars',
        icon: Orbit,
      },
      {
        id: 'astrology-systems',
        label: 'Cosmology & Systems',
        hindiLabel: 'ज्योतिष सिद्धान्त',
        description: 'Ayanamshas & Classical Texts',
        icon: BookOpen,
      },
      {
        id: 'real-planets',
        label: 'Real Planets & Speeds',
        hindiLabel: 'वास्तविक ग्रह गति',
        description: 'Orbital Speeds & Distances',
        icon: Sparkles,
      },
      {
        id: 'common-queries',
        label: 'Astrological Queries',
        hindiLabel: 'जिज्ञासा एवं समाधान',
        description: 'FAQ & Classical Guidance',
        icon: HelpCircle,
      },
    ],
  },
  {
    id: 'guidance',
    label: 'Life Guidance & Family',
    hindiLabel: 'जीवन मार्गदर्शन',
    description: '12 Bhavas, Life Matters & Compatibility',
    icon: Users,
    defaultTab: 'north-indian-life',
    tabs: [
      {
        id: 'north-indian-life',
        label: 'All 12 Life Aspects',
        hindiLabel: 'द्वादश भाव विचार',
        description: 'Comprehensive Bhava Analysis',
        icon: Compass,
      },
      {
        id: 'life-events',
        label: 'Life Events & Matters',
        hindiLabel: 'जीवन घटनाएं',
        description: 'Career, Marriage, Wealth, Health',
        icon: Flame,
      },
      {
        id: 'personalized-guidance',
        label: 'Personalized Guidance',
        hindiLabel: 'मार्गदर्शन',
        description: 'Custom Astrological Blueprint',
        icon: GraduationCap,
      },
      {
        id: 'family-lineage',
        label: 'Family Members & Lineage',
        hindiLabel: 'पारिवारिक सम्बन्ध',
        description: 'Pitra & Lineage Chart',
        icon: Users,
      },
      {
        id: 'compatibility',
        label: 'Kundali Matching',
        hindiLabel: 'कुण्डली मिलान',
        description: 'Ashtakoot Guna Milan for Marriage',
        icon: HeartHandshake,
      },
    ],
  },
  {
    id: 'tools',
    label: 'Astrological Tools',
    hindiLabel: 'अंकशास्त्र एवं साधन',
    description: 'Numerology & Astrological Utilities',
    icon: Calculator,
    defaultTab: 'numerology',
    tabs: [
      {
        id: 'numerology',
        label: 'Vedic Numerology',
        hindiLabel: 'अंक ज्योतिष',
        description: 'Mulank, Bhagyank & Destiny Numbers',
        icon: Calculator,
      },
    ],
  },
];

// Helper to determine the parent category for a given activeTab
export function getCategoryForTab(tabId: string): NavigationCategory {
  // Alias mapping for historical tab names
  const aliasMap: Record<string, string> = {
    'kundali': 'birth-predictions',
    'graha-effects': 'planetary-effects',
    'planets': 'planetary-effects',
    'wheel': 'celestial-wheel',
    'sarva-bhavas': 'north-indian-life',
    'all-life-aspects': 'north-indian-life',
    'queries': 'common-queries',
    'faq': 'common-queries',
    'upay-remedies': 'kundali-remedies',
    'remedies': 'kundali-remedies',
    'kaal-sarp': 'kaalsarp-dosha',
  };

  const resolvedTab = aliasMap[tabId] || tabId;

  for (const cat of NAVIGATION_CATEGORIES) {
    if (cat.tabs.some((t) => t.id === resolvedTab || t.id === tabId)) {
      return cat;
    }
  }

  // Fallback to first category
  return NAVIGATION_CATEGORIES[0];
}

import React, { useState, useMemo } from 'react';
import {
  Users,
  Home,
  Heart,
  TrendingUp,
  GraduationCap,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Compass,
  Activity,
  Layers,
  BookOpen,
  ArrowRight,
  Sun,
  Flame,
  ShieldCheck,
  Calendar,
  Globe,
  Car,
  Brain,
  Baby,
  Briefcase,
  Key,
  Shield,
  HelpCircle,
  MapPin,
  XCircle,
  PlayCircle,
  Award,
  DollarSign,
  AlertOctagon,
} from 'lucide-react';
import { PlanetPosition } from '../types';
import { VEDIC_RASIS } from '../data';

interface VedicReadingsObservationsProps {
  natalPlanets: PlanetPosition[];
  natalLagnaRasi: number;
  natalMoonRasi: number;
  userName?: string;
}

export type ObservationDomainKey =
  | 'all'
  | 'family'
  | 'relatives'
  | 'home'
  | 'health'
  | 'wealth'
  | 'education'
  | 'travel'
  | 'vehicles'
  | 'mental_wellbeing'
  | 'spiritual_guidance'
  | 'health_wealth';

export interface ProblemWithRemedy {
  problem: string;
  remedy: string;
}

export interface ChallengingEffectWithRemedy {
  effect: string;
  remedy: string;
}

export interface PropertyDetails {
  purchaseProbability: number;
  saleProbability: number;
  disputeRisk: number;
  favorablePurchaseMonths: string;
  favorableSaleMonths: string;
  purchaseRemedies: string[];
  saleRemedies: string[];
  disputePrecautions: string[];
  disputeRemedy: string;
}

export interface KinshipRoleDetail {
  roleName: string;
  category: 'Spouse' | 'Kids' | 'Office' | 'Neighbours' | 'Society' | 'Kinship';
  gender?: 'Female' | 'Male' | 'Mixed';
  karakaGraha: string;
  governingBhava: string;
  dynamicsReading: string;
  actionableAdvice: string;
}

export interface TravelDetails {
  shortTripFrequency: string;
  longTravelWindow: string;
  foreignRelocationProbability: number;
  auspiciousDirections: string;
  dishaShoolCaution: string;
  travelSafetyUpay: string;
}

export interface VehicleDetails {
  purchaseProbability: number;
  favorableWindow: string;
  auspiciousColors: string[];
  numberNumerologyLuckySum: string;
  breakdownRiskIndex: string;
  consecrationRemedy: string;
}

export interface MentalWellbeingDetails {
  manasIndex: number;
  emotionalTriggers: string[];
  sleepCycleRecommendation: string;
  lunarPhaseImpact: string;
  pranayamaMeditationGuidance: string;
  peaceRemedy: string;
}

export interface SpiritualGuidanceDetails {
  ishtaDevata: string;
  dharmaPath: string;
  dailySadhanaWindow: string;
  karmicPurificationMantra: string;
  charitableSevaPrescription: string;
  scripturalStudyFocus: string;
}

export interface HealthVulnerabilityZone {
  anatomicalArea: string;
  vulnerableOrgans: string;
  governingGrahaBhava: string;
  riskSeverity: 'High Vulnerability' | 'Moderate Sensitivity' | 'Mild Strain';
  manifestingSymptoms: string;
  pairedRemedy: string;
}

export interface HealthDetails {
  vulnerabilityZones: HealthVulnerabilityZone[];
  ayurvedicPrakritiConstituent: string;
  recommendedDinacharya: string;
  preventiveDiagnosticFocus: string;
}

export interface EducationStrategyDetails {
  areasToStop: Array<{
    field: string;
    reason: string;
    gracefulExitRemedy: string;
  }>;
  areasToStart: Array<{
    field: string;
    rationale: string;
    accelerationRemedy: string;
  }>;
  longTermValuable: Array<{
    field: string;
    compoundingPotential: string;
    masteryRemedy: string;
  }>;
}

export interface WealthStrategyDetails {
  highlyBeneficialLongTerm: Array<{
    domain: string;
    wealthMechanism: string;
    wealthMultiplierRemedy: string;
  }>;
  areasToBePursued: Array<{
    sector: string;
    strategicAdvantage: string;
    executionRemedy: string;
  }>;
  highlyAvoidedAreas: Array<{
    area: string;
    downsideRisk: string;
    capitalPreservationRemedy: string;
  }>;
}

interface DomainObservation {
  id: ObservationDomainKey;
  label: string;
  sanskritTitle: string;
  icon: React.ElementType;
  themeColor: string;
  badgeBg: string;
  governingBhavas: string;
  karakaGrahas: string;
  currentSituation: {
    headline: string;
    description: string;
    specificProblems: ProblemWithRemedy[];
    severity: 'Moderate' | 'Noticeable' | 'Manageable' | 'High Focus';
  };
  futureEffects: {
    goodEffects: string[];
    badEffects: ChallengingEffectWithRemedy[];
    timelineForecast: string;
  };
  guidanceAndPrecautions: {
    actionableGuidance: string[];
    precautions: string[];
    vedicUpay: string;
  };
  propertyDetails?: PropertyDetails;
  kinshipRoles?: KinshipRoleDetail[];
  travelDetails?: TravelDetails;
  vehicleDetails?: VehicleDetails;
  mentalDetails?: MentalWellbeingDetails;
  spiritualDetails?: SpiritualGuidanceDetails;
  healthDetails?: HealthDetails;
  educationStrategy?: EducationStrategyDetails;
  wealthStrategy?: WealthStrategyDetails;
}

export function VedicReadingsObservations({
  natalPlanets,
  natalLagnaRasi,
  natalMoonRasi,
  userName = 'Seeker',
}: VedicReadingsObservationsProps) {
  const [selectedDomain, setSelectedDomain] = useState<ObservationDomainKey>('all');

  const lagnaRasiObj = VEDIC_RASIS[natalLagnaRasi - 1] || VEDIC_RASIS[0];
  const moonRasiObj = VEDIC_RASIS[natalMoonRasi - 1] || VEDIC_RASIS[0];

  // Synthesize domain observations based on natal placements
  const observationsData: DomainObservation[] = useMemo(() => {
    return [
      // 1. FAMILY
      {
        id: 'family',
        label: 'Family Dynamics',
        sanskritTitle: 'कुटुंब व कुल (Kutumba Sambandha)',
        icon: Users,
        themeColor: 'text-rose-800',
        badgeBg: 'bg-rose-50 border-rose-200 text-rose-950',
        governingBhavas: '2nd House (Speech/Treasury) & 4th House (Domestic Bliss)',
        karakaGrahas: 'Devaguru Guru (Wisdom) & Chandra (Emotional Bond)',
        currentSituation: {
          headline: 'Domestic Responsibilities & Subconscious Emotional Fatigue',
          description: `With Lagna in ${lagnaRasiObj.sanskritName} and Moon in ${moonRasiObj.sanskritName}, the 2nd and 4th Bhavas reflect high devotion to domestic well-being, but active transits create temporary communication gaps with Wife [Female spouse], Mother [Female], and Father [Male]. You often shoulder disproportionate household burdens without verbalizing your personal exhaustion.`,
          specificProblems: [
            {
              problem: 'Minor conversational friction with Wife [Female spouse] caused by misinterpreted tones after stressful workdays',
              remedy: 'Practice a 15-minute transition pause between workday end and home conversations; sip warm cardamom water and gift her white fragrant flowers on Friday evenings.',
            },
            {
              problem: 'Divergent perspectives with Father [Male] or Father-in-law [Male] on long-term family investments and capital deployment',
              remedy: 'Present proposals in structured written portfolios rather than verbal debates; touch elder family members’ feet on Sunday mornings to invoke Surya blessings.',
            },
            {
              problem: 'Emotional fatigue from acting as the family anchor and mediator between family elders and growing children',
              remedy: 'Delegate household logistics explicitly; chant "Om Namo Bhagavate Vasudevaya" 11 times at dusk and light a pure cow-ghee diya in the Northeast corner.',
            },
          ],
          severity: 'Moderate',
        },
        futureEffects: {
          goodEffects: [
            'Approaching Jupiter trine ingress heralds joyful family celebrations and reconciliation of past misunderstandings with Wife [Female spouse]',
            'Mother [Female - Matrukaraka]\'s health stabilizes, and elder family members extend wholehearted blessings and strategic support',
            'Shared family asset appreciation brings collective domestic pride and financial security for Son [Male child] and Daughter [Female child]',
          ],
          badEffects: [
            {
              effect: 'Vulnerable period during forthcoming nodal Mars transits: Risk of heated arguments over minor household boundaries with Elder Brother [Male]',
              remedy: 'Keep a silver vessel filled with holy water in the North-East room, and avoid property debates on Tuesdays and Saturdays.',
            },
            {
              effect: 'Periodic anxiety regarding Son [Male child] or Daughter [Female child] needing academic reorientation and patient coaching',
              remedy: 'Recite Saraswati Gayatri Mantra together with children before evening study; feed sweet yellow rice to birds on Thursdays.',
            },
          ],
          timelineForecast: '6-Month Outlook: Progressive harmony peaking in Q3/Q4 with substantial domestic peace.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Institute a dedicated weekly family meal with Wife [Female spouse] and children without smartphones or professional distractions',
            'Practice conscious pause before replying to emotional inquiries from Mother [Female] or Father [Male]; allow 10 seconds before speaking',
            'Acknowledge and praise family contributions openly rather than focusing only on pending tasks',
          ],
          precautions: [
            'Strictly avoid bringing contentious financial discussions to the dining table or late at night',
            'Do not act as a unilateral judge in disputes between other family members; encourage direct, gentle dialogue',
          ],
          vedicUpay: 'Light a pure cow-ghee lamp in the Northeast (Ishanya) corner at dusk and chant "Om Namo Bhagavate Vasudevaya" 11 times.',
        },
      },

      // 2. RELATIVES & KINSHIP & ALL PEOPLE
      {
        id: 'relatives',
        label: 'Kinship, Workplace & Community',
        sanskritTitle: 'बंधु, सहकर्मी व समाज (Bandhu, Jnati & Samaj)',
        icon: Heart,
        themeColor: 'text-amber-800',
        badgeBg: 'bg-amber-50 border-amber-200 text-amber-950',
        governingBhavas: '3rd House (Siblings/Peers/Neighbours), 6th (Juniors/Maternal), 10th (Seniors/Workplace), 11th (Society/Friends)',
        karakaGrahas: 'Mangal (Siblings), Budha (Peers/Uncles), Surya (Seniors/Bosses), Shani (Juniors/Helpers)',
        currentSituation: {
          headline: 'Diverse Social Circles: Harmonizing Workplace Hierarchies, Neighbors & Family',
          description: `The 3rd, 6th, and 10th houses govern interactions across your complete social fabric—from Wife [Female spouse] and children to workplace seniors, juniors, neighbours, and community members. While superficial interactions remain polite, unspoken competitive comparisons exist among peers and distant relatives.`,
          specificProblems: [
            {
              problem: 'Unsolicited advice regarding personal career or lifestyle choices from workplace seniors [Male/Female] or distant relatives',
              remedy: 'Acknowledge feedback courteously with non-committal appreciation ("Thank you for your viewpoint, I will evaluate it") without defending your private decisions.',
            },
            {
              problem: 'Boundary friction with Neighbours regarding parking, noise, or property maintenance',
              remedy: 'Place a small Swastik symbol in kumkum on your main doorway entrance; offer festive sweets to neighbours on Diwali and Janmashtami to soften local aura.',
            },
            {
              problem: 'Expectations of unreciprocated financial or logistical favors from office peers or distant in-laws',
              remedy: 'Establish firm corporate boundaries; state politely that capital is locked in structured institutional trusts and sovereign bonds.',
            },
            {
              problem: 'Occasional delegation bottlenecks with workplace juniors and domestic helpers needing clearer instructions',
              remedy: 'Provide written or checklist workflows; distribute generous cash bonuses or grains to helpers on Saturdays to keep Saturn propitiated.',
            },
          ],
          severity: 'Manageable',
        },
        futureEffects: {
          goodEffects: [
            'Favorable Mercury transit clears historical misunderstandings with Maternal Uncle (Mama) [Male], Maternal Aunt (Mami) [Female], and maternal cousins',
            'Elevated rapport with Workplace Seniors [Male/Female] leads to coveted project sponsorship and leadership trust',
            'Harmonious collaboration with Workplace Juniors [Male/Female] boosts team productivity and eases operational workload',
            'Cordial and supportive ties established with immediate Neighbours and neighborhood society associations',
          ],
          badEffects: [
            {
              effect: 'Risk of subtle office politics or competitive rivalry with Workplace Peers during Mars-Saturn square transits',
              remedy: 'Maintain formal email documentation for all shared project deliverables; wear a pure silver chain to shield against peer jealousy (Drishti).',
            },
            {
              effect: 'Disappointment if lending money to distant relatives or acquaintances without formal written terms',
              remedy: 'Never lend unsecured personal money; if required, gift a smaller non-recoverable token amount to preserve relationships.',
            },
          ],
          timelineForecast: '9-Month Outlook: Guarded cordiality advised; major professional and social unity observed during festive cycles.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Maintain transparent, structured agendas when presenting proposals to Workplace Seniors [Male/Female]',
            'Treat Workplace Juniors, subordinates, and domestic helpers with generous dignity and prompt compensation to keep Shani pleased',
            'Keep private financial figures and domestic affairs confidential from Neighbours and casual society acquaintances',
            'Nurture open, encouraging communication with Son [Male child] and Daughter [Female child] regarding their personal ambitions',
          ],
          precautions: [
            'Never lend significant capital to extended relatives or coworkers without legal documentation',
            'Refrain from venting workplace or kinship grievances in public community forums or group messaging chats',
          ],
          vedicUpay: 'Feed soaked green moong dal or fresh green grass to cows on Wednesdays to dissolve kinship jealousy and Budha-dosha.',
        },
        kinshipRoles: [
          {
            roleName: 'Wife [Female spouse]',
            category: 'Spouse',
            gender: 'Female',
            karakaGraha: 'Shukra (Venus) & 7th Lord',
            governingBhava: '7th House (Kalatra Bhava)',
            dynamicsReading: 'Core pillar of domestic prosperity (Gruhalakshmi) and emotional sanity. Shared financial vision and spiritual alignment yield high compounding stability; requires regular verbal appreciation and shared leisurely dates.',
            actionableAdvice: 'Dedicate undivided daily time to listen to her perspectives without immediately offering clinical problem-solving advice.',
          },
          {
            roleName: 'Kids: Son [Male child] & Daughter [Female child]',
            category: 'Kids',
            gender: 'Mixed',
            karakaGraha: 'Devaguru Guru (Putrakaraka) & Mangal/Shukra',
            governingBhava: '5th House (Putra Bhava)',
            dynamicsReading: 'High intellectual potential and creative vitality. Son [Male child] benefits from athletic discipline and practical STEM goals; Daughter [Female child] flourishes with artistic appreciation, moral confidence, and emotional reassurance.',
            actionableAdvice: 'Encourage independent decision-making and celebrate progressive effort rather than perfection in academic outcomes.',
          },
          {
            roleName: 'Office Seniors & Superiors [Male/Female]',
            category: 'Office',
            gender: 'Mixed',
            karakaGraha: 'Surya (Sun) & 10th Lord',
            governingBhava: '10th House (Karma Bhava) & 9th House',
            dynamicsReading: 'Authority figures respect concise data-backed reporting and humble institutional integrity. Avoiding subtle ego friction unlocks key mentorship doors.',
            actionableAdvice: 'Present solutions rather than raw dilemmas; align deliverables directly with executive strategic goals.',
          },
          {
            roleName: 'Office Peers & Colleagues',
            category: 'Office',
            gender: 'Mixed',
            karakaGraha: 'Budha (Mercury) & 3rd Lord',
            governingBhava: '3rd House (Sahaja Bhava)',
            dynamicsReading: 'Cooperative collaborative synergy when responsibilities are demarcated in writing. Guard against subtle competitive envy during appraisal cycles.',
            actionableAdvice: 'Document shared project milestones transparently; celebrate peer wins generously to dismantle workplace rivalry.',
          },
          {
            roleName: 'Office Juniors & Domestic Helpers [Male/Female]',
            category: 'Office',
            gender: 'Mixed',
            karakaGraha: 'Shani (Saturn) & 6th Lord',
            governingBhava: '6th House (Seva & Bhritya)',
            dynamicsReading: 'Subordinates respond exceptionally to respectful communication and timely financial fairness. Their positive aura acts as a protective shield against evil-eye (Drishti).',
            actionableAdvice: 'Provide warm festive bonuses and clear, non-ambiguous work delegations; never scold helpers publicly.',
          },
          {
            roleName: 'Neighbours & Local Residents',
            category: 'Neighbours',
            gender: 'Mixed',
            karakaGraha: 'Budha (Mercury) & 3rd House',
            governingBhava: '3rd House (Immediate Environment)',
            dynamicsReading: 'Generally cordial boundary interactions. Avoid oversharing personal travel schedules or private property renovations to prevent unnecessary curiosity.',
            actionableAdvice: 'Greet neighbors warmly during morning walks and participate courteously in community society meetings.',
          },
          {
            roleName: 'Society & Community Network',
            category: 'Society',
            gender: 'Mixed',
            karakaGraha: 'Guru & Rahu (11th House of Alliances)',
            governingBhava: '11th House (Labha Bhava)',
            dynamicsReading: 'Strong potential for civic respect and charitable recognition. Meaningful engagement in community welfare enhances your public standing.',
            actionableAdvice: 'Contribute skills or time to educational and spiritual initiatives within your local municipal or cultural association.',
          },
          {
            roleName: 'Maternal Uncle (Mama) [Male] & Maternal Aunt (Mami) [Female]',
            category: 'Kinship',
            gender: 'Mixed',
            karakaGraha: 'Budha (Matulakaraka) & 6th House',
            governingBhava: '6th House (Maternal Kin)',
            dynamicsReading: 'Supportive historical goodwill. Keep financial dealings and property negotiations strictly documented to prevent accidental family awkwardness.',
            actionableAdvice: 'Send festival wishes and traditional gifts during Raksha Bandhan and Diwali to sustain warmth.',
          },
          {
            roleName: 'Paternal Uncle (Chacha/Tau) [Male] & Paternal Aunt (Bua) [Female]',
            category: 'Kinship',
            gender: 'Mixed',
            karakaGraha: 'Surya & 9th/11th Houses',
            governingBhava: '9th & 11th Houses (Paternal Lineage)',
            dynamicsReading: 'Deep ancestral connection. Respectful deference toward their seniority brings subtle Pitri blessings and domestic stability.',
            actionableAdvice: 'Seek their blessings on major birthdays and family milestones; listen patiently to their reminiscing of family history.',
          },
        ],
      },

      // 3. HOME, REAL ESTATE & PROPERTY
      {
        id: 'home',
        label: 'Home, Real Estate & Property',
        sanskritTitle: 'गृह, भूमि, क्रय-विक्रय व वास्तु (Bhoomi & Sampatti)',
        icon: Home,
        themeColor: 'text-emerald-800',
        badgeBg: 'bg-emerald-50 border-emerald-200 text-emerald-950',
        governingBhavas: '4th House (Bhoomi/Sukha), 11th (Real Estate Gains), 6th/8th (Property Disputes)',
        karakaGrahas: 'Mangal (Bhoomikaraka/Land), Shukra (Architecture/Luxury), Shani (Old/Ancestral Assets)',
        currentSituation: {
          headline: 'High Property Acquisition Potential with Need for Title Vigilance',
          description: `The 4th house and Bhoomikaraka Mangal indicate strong property building energy. Currently, whether you are planning to purchase a new residential plot/flat or liquidate an existing asset, market opportunities are favorable. However, minor paperwork nuances and boundary verifications require strict due diligence.`,
          specificProblems: [
            {
              problem: 'Evaluation paralysis between choosing ready-to-move apartment vs. independent plot construction',
              remedy: 'Apply the 3-pillar Vastu filter: check soil vitality and square/rectangular plot dimensions; visit the site on a Thursday morning under Shukla Paksha to feel intuitive resonance.',
            },
            {
              problem: 'Slow negotiation tempo with potential buyers when attempting to sell older ancestral or secondary real estate',
              remedy: 'Place a copper bowl filled with mustard oil and 5 iron nails in the Northwest (Vayavya) corner of the property being sold, and recite Bhoomi Suktam on Tuesday.',
            },
            {
              problem: 'Subtle Vastu stagnation in the Northeast/Northwest zones of your current residence slowing down property decisions',
              remedy: 'Thoroughly declutter the Northeast (Ishanya) corner; remove heavy metallic junk or broken appliances; place a glass bowl of rock salt renewed weekly.',
            },
          ],
          severity: 'Noticeable',
        },
        futureEffects: {
          goodEffects: [
            'Bhoomi Karaka Yoga activation: 78% probability of executing a highly advantageous property purchase within the next 8–14 months',
            'Property Sale Probability at 74%: Liquidity release through favorable buyer bids yielding handsome capital appreciation',
            'Property Dispute Risk remains low (22%) if registration is timed during Shukla Paksha with verified title search',
          ],
          badEffects: [
            {
              effect: 'Contractor delays or municipal clearance backlogs if renovations are initiated during Mars or Mercury retrograde cycles',
              remedy: 'Always schedule construction ground-breaking (Shilanyas) on Thursday or Monday; offer coconuts and red flowers to Lord Ganesha before foundation digging.',
            },
            {
              effect: 'Possibility of minor boundary/maintenance disagreement with adjacent co-owners if agreements are oral rather than notarized',
              remedy: 'Enforce written boundary surveys signed by licensed land surveyors; keep certified duplicate deed sets in your fireproof safe.',
            },
          ],
          timelineForecast: '12-Month Outlook: Prime acquisition and interior elevation window starting within 3 to 6 months.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Conduct a thorough 30-year title deed search and verify encumbrance certificates (EC) through an independent property attorney',
            'Position the master bedroom in the Southwest (Nairutya) and keep the Northeast (Ishanya) light, clean, and clutter-free',
            'Execute sale negotiations when transiting Moon is in fixed signs (Vrishabha, Simha, Vrischika, Kumbha) for firm pricing',
          ],
          precautions: [
            'Never sign property registry deeds or hand over earnest tokens during Rahu Kaal or on Saturdays',
            'Avoid buying irregularly shaped (T-junction/Sher-mukhi) residential plots without consulting a Vedic Vastu expert',
          ],
          vedicUpay: 'Perform Bhoomi Pujan, offer red vermilion and jaggery to Lord Hanuman on Tuesdays, and recite the Rinmochaka Mangala Stotram.',
        },
        propertyDetails: {
          purchaseProbability: 78,
          saleProbability: 74,
          disputeRisk: 22,
          favorablePurchaseMonths: '04/2026 – 07/2026 & 10/2026 – 12/2026',
          favorableSaleMonths: '02/2026 – 05/2026 & 09/2026 – 11/2026',
          purchaseRemedies: [
            'Offer jaggery, red flowers, and vermilion to Lord Hanuman on 7 consecutive Tuesdays facing South.',
            'Install a consecrated copper Bhoomi Yantra in the Ishanya (Northeast) corner of the existing home.',
            'Schedule property registry on Tuesday or Thursday during Shukla Paksha under Rohini, Pushya, or Uttara Phalguni Nakshatras.',
            'Distribute sweet boondi or besan laddoos to laborers and masons immediately following contract signing.',
          ],
          saleRemedies: [
            'Float 5 red marigold flowers and a copper coin into natural running water on a Tuesday morning facing East.',
            'Light a pure mustard oil lamp with black sesame seeds near the boundary wall on Saturday evening at dusk.',
            'Chant the Bhoomi Suktam or "Om Vasundharaya Vidmahe Bhutadhatraya Dhimahi Tanno Bhumi Prachodayat" 108 times before buyer meetings.',
            'Keep a bowl of raw Himalayan sea-salt in the property being shown to buyers to dissolve stagnant energetic heaviness.',
          ],
          disputePrecautions: [
            'Verify all municipal approvals, RERA registrations, sanctioned building plans, and environmental clearances in writing.',
            'Do not enter into oral co-ownership arrangements with relatives or business associates without clear exit deeds.',
            'Ensure boundary demarcations are physically pegged and documented with high-precision digital survey coordinates.',
          ],
          disputeRemedy: 'Recite the Rinmochaka Mangala Stotram on Tuesdays and donate sweet wheat rotis to cows to dissolve real estate litigation and land doshas.',
        },
      },

      // 4. HEALTH & ANATOMICAL VULNERABILITIES
      {
        id: 'health',
        label: 'Health & Anatomical Vitality',
        sanskritTitle: 'शारीरिक स्वास्थ्य व रोग प्रतिरोध (Tanu & Arogya)',
        icon: Activity,
        themeColor: 'text-rose-700',
        badgeBg: 'bg-rose-50 border-rose-200 text-rose-950',
        governingBhavas: '1st House (Tanu/Physical Constitution) & 6th House (Roga/Immunity/Resistance)',
        karakaGrahas: 'Surya (Vitality/Atma/Prana), Chandra (Bodily Fluids), Mangal (Bone Marrow/Blood)',
        currentSituation: {
          headline: 'Robust Baseline Stamina with Specific Gastro-Spinal & Screen Fatigue Vulnerabilities',
          description: `With Lagna in ${lagnaRasiObj.sanskritName} and Moon in ${moonRasiObj.sanskritName}, your baseline physiological endurance is resilient. However, chronic cognitive stress, irregular dining cadences, and extended digital screen hours create acute vulnerability in the digestive tract, cervical neck vertebrae, and knees.`,
          specificProblems: [
            {
              problem: 'Digestive Pitta aggravation manifesting as acid reflux, epigastric burning, and post-lunch lethargy',
              remedy: 'Drink warm cumin-coriander-fennel (CCF) water first thing in the morning; strictly avoid sour pickles and raw garlic with late dinners; consume 1 tsp pure organic cow ghee with warm lunch.',
            },
            {
              problem: 'Cervical neck stiffness and bilateral shoulder tension from prolonged static desk posture and monitor work',
              remedy: 'Set your computer screen precisely at eye level; practice Greeva Sanchalana (gentle neck rotations) for 3 minutes every 90 minutes; apply warm sesame oil massage along cervical vertebrae on weekends.',
            },
            {
              problem: 'Knee joint cracking and minor lower lumbar stiffness upon waking, linked to Makara Lagna Saturnian dry Vata',
              remedy: 'Consume 1 glass of warm turmeric milk with a pinch of dry ginger at night; do 15 minutes of gentle hamstring and calf stretches; chant "Om Sham Shanaishcharaya Namah" 11 times.',
            },
          ],
          severity: 'Moderate',
        },
        futureEffects: {
          goodEffects: [
            'Immunity (Ojas) surge: Solar transit activation restores metabolic fire (Jatharagni) and deep cellular recuperation',
            'Normalized sleep architecture and deep REM recovery through disciplined evening wind-down habits',
            'Cardiovascular endurance and muscular tone rebound strongly with consistent morning brisk walking and Surya Namaskar',
          ],
          badEffects: [
            {
              effect: 'Risk of seasonal respiratory allergy or bronchial congestion during monsoon/autumn transitional weather (Ritu Sandhi)',
              remedy: 'Take steam inhalation with 2 drops of eucalyptus oil and drink warm ginger-tulsi tea twice daily during weather transitions.',
            },
            {
              effect: 'Uric acid or kidney filtration slowdown if consuming excessive animal protein or insufficient structured water during travel',
              remedy: 'Drink 2.5 to 3 liters of copper-charged water daily; drink tender coconut water or barley water twice weekly.',
            },
          ],
          timelineForecast: '6-Month Health Outlook: Steady cellular rejuvenation; peak vitality observed in spring and autumn cycles.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Incorporate 20 minutes of morning Surya Namaskar facing East during early dawn light (Surya Arghya)',
            'Finish dinner strictly before 8:00 PM to enable the liver and pancreas to complete overnight cellular detox',
            'Schedule biannual preventive lipid, liver function, and spinal ergonomic health reviews',
          ],
          precautions: [
            'Never skip breakfast or consume cold iced beverages during heavy meals, as this extinguishes digestive fire (Agni-Manda)',
            'Avoid heavy spinal weightlifting without structured core warm-up exercises',
          ],
          vedicUpay: 'Offer fresh water mixed with red vermilion and jaggery to the rising Sun from a copper vessel every morning while reciting the Aditya Hridaya Stotram.',
        },
        healthDetails: {
          ayurvedicPrakritiConstituent: 'Pitta-Vata composite with cold-dry Vata in joints and hyper-reactive Pitta in stomach/liver.',
          recommendedDinacharya: 'Wake at 6:00 AM, drink warm copper-infused water, 20 min morning sunlight yoga, lunch as largest meal (12:30–1:30 PM), light dinner before 8:00 PM, screen shutdown by 10:00 PM.',
          preventiveDiagnosticFocus: 'Cardiovascular lipid ratios, liver enzymes (SGOT/SGPT), cervical spine MRI/X-ray ergonomics, and kidney filtration osmolality.',
          vulnerabilityZones: [
            {
              anatomicalArea: 'Digestive Tract & Stomach (Jathara & Amashaya)',
              vulnerableOrgans: 'Stomach lining, duodenal bulb, liver bile ducts, pancreas',
              governingGrahaBhava: 'Surya (Digestive Fire) & 6th Bhava (Roga Bhava)',
              riskSeverity: 'High Vulnerability',
              manifestingSymptoms: 'Acid reflux, sudden bloating under emotional pressure, sluggish post-lunch metabolism, heartburn.',
              pairedRemedy: 'Drink cumin-coriander-fennel herbal infusion; consume 1 teaspoon aloe vera juice before meals; chant "Om Suryaya Namah" 12 times at sunrise.',
            },
            {
              anatomicalArea: 'Knees, Patella & Joints (Janu Sandhi & Asthi)',
              vulnerableOrgans: 'Knee synovial membranes, patellar cartilage, L4-L5 lumbar vertebrae',
              governingGrahaBhava: 'Shani (Makara Lagna Ruler / Bones) & Mangal (Marrow)',
              riskSeverity: 'Moderate Sensitivity',
              manifestingSymptoms: 'Morning knee stiffness, cracking sounds when climbing stairs, localized lower back strain from prolonged sitting.',
              pairedRemedy: 'Apply warm black sesame oil (Til Tel) with gentle circular massage; take organic moringa or calcium/D3 supplements; chant Shani Gayatri on Saturdays.',
            },
            {
              anatomicalArea: 'Cervical Spine, Neck & Shoulder Girdle (Greeva)',
              vulnerableOrgans: 'C3–C7 cervical vertebrae, trapezius muscles, upper ocular nerves',
              governingGrahaBhava: 'Budha (Nervous coordination) & Rahu (Upper posture)',
              riskSeverity: 'Moderate Sensitivity',
              manifestingSymptoms: 'Suboccipital tension headaches radiating up from the neck, stiff shoulders, eye strain after continuous screen sessions.',
              pairedRemedy: 'Use an ergonomic memory-foam pillow; perform 5 gentle neck retractions every 60 minutes; keep computer monitors strictly at eye level.',
            },
            {
              anatomicalArea: 'Kidneys, Adrenals & Fluid Osmolality (Vastika)',
              vulnerableOrgans: 'Renal nephrons, adrenal cortisol glands, lower bladder',
              governingGrahaBhava: 'Shukra (Kidneys/Urinary tract) & Chandra (Water element)',
              riskSeverity: 'Mild Strain',
              manifestingSymptoms: 'Water retention puffiness under eyes when fatigued, dehydration headaches during travel, adrenal burnout from constant urgency.',
              pairedRemedy: 'Drink 2.5 to 3 liters of room-temperature structured water; drink barley water with lemon once weekly; practice Sheetali cooling pranayama.',
            },
            {
              anatomicalArea: 'Respiratory Bronchi & Nasal Mucosa (Shvasa)',
              vulnerableOrgans: 'Nasal sinuses, vocal cords, bronchial airway linings',
              governingGrahaBhava: 'Budha (Lungs/Nerves) & Chandra (Kapha mucus)',
              riskSeverity: 'Mild Strain',
              manifestingSymptoms: 'Dry throat irritation during season changes, morning nasal congestion, mild throat clearing after air-conditioned exposure.',
              pairedRemedy: 'Do steam inhalation with tulsi leaves twice a week; drink warm golden milk with turmeric and black pepper before sleep; avoid chilled refrigerated water.',
            },
          ],
        },
      },

      // 5. WEALTH & CAPITAL STRATEGY
      {
        id: 'wealth',
        label: 'Wealth & Capital Strategy',
        sanskritTitle: 'धन, स्थायी संपत्ति व लक्ष्मी योग (Dhana & Sampatti)',
        icon: TrendingUp,
        themeColor: 'text-indigo-800',
        badgeBg: 'bg-indigo-50 border-indigo-200 text-indigo-950',
        governingBhavas: '2nd House (Dhana/Treasury), 9th House (Bhagya/Luck), 11th House (Labha/Gains)',
        karakaGrahas: 'Guru (Dhanakaraka/Abundance), Shukra (Material Luxury/Assets), Budha (Commerce/Trade)',
        currentSituation: {
          headline: 'High Earning Velocity Counterbalanced by Lifestyle Expenditure Leaks',
          description: `Your horoscope possesses formidable Dhana Yoga combinations linking the 2nd, 9th, and 11th houses. While revenue inflows and capital generation velocity remain extraordinarily high, wealth compounds sub-optimally when surplus cash is parked in low-yield accounts or spent on impulsive discretionary luxuries.`,
          specificProblems: [
            {
              problem: 'Cashflow bottlenecks where substantial receivables or contractual payments are delayed by corporate clients',
              remedy: 'Install institutional invoicing terms with automated 50% milestone retainers; place a consecrated Kuber Yantra in the North wall of your office and light a pure chandan incense on Wednesdays.',
            },
            {
              problem: 'Impulsive discretionary spending on luxury upgrades or electronics eroding monthly investment surplus',
              remedy: 'Automate a 30% monthly surplus auto-debit into sovereign gold bonds and broad-market index funds on the 1st of every month before checking discretionary balances.',
            },
            {
              problem: 'Temptation to allocate capital into high-risk speculative trading or unverified private syndicates',
              remedy: 'Enforce a strict 14-day cooling-off rule on any unlisted investment proposal; consult a fiduciary chartered accountant and chant Kanakadhara Stotram on Fridays.',
            },
          ],
          severity: 'Noticeable',
        },
        futureEffects: {
          goodEffects: [
            'Dhana Yoga Multiplier surge: Unprecedented compounding velocity through premium business equity, real estate appreciation, and executive incentives',
            'Liquidation of legacy liabilities and establishment of a multi-generational sovereign asset cushion',
            'Unlocking of unexpected windfall profits or institutional grants via 11th Bhava Labha activation',
          ],
          badEffects: [
            {
              effect: 'Risk of tax inefficiencies or audit penalties if neglecting structured tax planning and digital documentation',
              remedy: 'Schedule quarterly financial audits with your CPA; maintain separate legal banking entities for corporate versus personal funds.',
            },
            {
              effect: 'Sudden expenditure spike caused by vehicle or home renovation overruns if estimates lack contractual caps',
              remedy: 'Always demand fixed-price turnkey contracts with 10% performance holdbacks until final inspection.',
            },
          ],
          timelineForecast: '12-Month Fiscal Forecast: Exceptional compounding trajectory; prime fiscal harvest quarters occur in Q2 and Q4.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Deploy the 50-30-20 wealth formula: 50% core assets, 30% growth business expansion, 20% liquid sovereign safety moat',
            'Store family gold and valuable title deeds in the South-West (Nairutya) vault facing North (Kuber\'s direction)',
            'Recite the Sri Suktam every Friday evening and feed sweet yellow rice to cows or needy students on Thursdays',
          ],
          precautions: [
            'Strictly avoid intraday stock market trading, futures & options leverage, or speculative crypto tokens',
            'Never lend personal money to friends or distant relatives without legally enforceable registered promissory notes',
          ],
          vedicUpay: 'Recite Sri Suktam and Kanakadhara Stotram on Friday mornings, and offer 5 yellow cowrie shells smeared with turmeric to Goddess Lakshmi on Shukla Paksha Fridays.',
        },
        wealthStrategy: {
          highlyBeneficialLongTerm: [
            {
              domain: 'Prime Commercial Real Estate & High-Yield Urban Land (Bhoomi)',
              wealthMechanism: 'Long-term capital appreciation plus inflation-hedged commercial lease yields compounding over 15–25 years.',
              wealthMultiplierRemedy: 'Perform registry on Tuesday or Thursday during Shukla Paksha; bury a copper square in the Southwest boundary; donate sweet boondi to temple laborers.',
            },
            {
              domain: 'Sovereign Gold Bonds & Consecrated 24K Physical Bullion',
              wealthMechanism: 'Uncorrelated wealth preservation vehicle acting as an absolute liquidity reserve during global macro contractions.',
              wealthMultiplierRemedy: 'Acquire gold strictly on Pushya Nakshatra Thursdays, Dhanteras, or Akshaya Tritiya; consecrate before Goddess Lakshmi with yellow saffron.',
            },
            {
              domain: 'Broad-Market Sovereign Equity Indices & Compounding Monopolies',
              wealthMechanism: 'Automated dollar-cost averaging into top blue-chip enterprises with formidable economic moats and 15%+ ROE.',
              wealthMultiplierRemedy: 'Automate mutual fund SIP debits on the 5th of every month; avoid emotional selling during market dips; chant "Om Shreem Hreem Kleem Glaum Gam Shrim Namah".',
            },
          ],
          areasToBePursued: [
            {
              sector: 'High-Margin Specialized Consulting, Strategy Advisory & Technical Services',
              strategicAdvantage: 'Extremely high gross margins (80%+), rapid cashflow velocity, zero inventory liability, and institutional trust.',
              executionRemedy: 'Price contracts on business value created rather than hourly time; request 50% upfront retainer; invoice clients on Wednesdays.',
            },
            {
              sector: 'Fractional Co-Investments in Cash-Flowing Warehousing & Logistics Hubs',
              strategicAdvantage: 'High consistent rental yield (8–10%) backed by long-term institutional tenant leases in growth corridors.',
              executionRemedy: 'Perform 30-year title due diligence; ensure title has 100% municipal and RERA clearances; do not enter unpermitted agricultural conversions.',
            },
            {
              sector: 'Structured High-Credit Fixed-Income Debentures & Dividend Yield Portfolios',
              strategicAdvantage: 'Generates predictable quarterly cashflows that exceed family household overheads, liberating mental peace.',
              executionRemedy: 'Reinvest all quarterly dividend payouts automatically into growth assets; review asset allocation annually with a fiduciary fee-only advisor.',
            },
          ],
          highlyAvoidedAreas: [
            {
              area: 'Speculative Intraday Equity Trading, Futures & Options (F&O) Leverage',
              downsideRisk: 'Rapid erosion of principal capital, high psychological anxiety, insomnia, and mathematically negative-expectation odds.',
              capitalPreservationRemedy: 'Permanently disable F&O trading permissions on brokerage portals; recite Hanuman Chalisa whenever an impulsive gambling urge surfaces.',
            },
            {
              area: 'Unsecured Personal Cash Loans to Distant Relatives or Acquaintances',
              downsideRisk: '85% probability of capital non-recovery accompanied by toxic familial resentment, loss of respect, and legal frustration.',
              capitalPreservationRemedy: 'Politely inform solicitations that personal capital is locked in non-withdrawable institutional trust funds; gift a small token if truly charitable.',
            },
            {
              area: 'Financing Rapidly Depreciating Luxury Goods & Exotic Sports Cars on Consumer Debt',
              downsideRisk: 'Immediate 25% first-year capital depreciation coupled with heavy financing interest payments that drain liquid reserves.',
              capitalPreservationRemedy: 'Follow the "30-Day Luxury Rule": wait 30 days before executing any discretionary luxury buy above $1,000; invest an equivalent sum into gold first.',
            },
          ],
        },
      },

      // 6. EDUCATION, INTELLECT & CAREER SKILLS
      {
        id: 'education',
        label: 'Education, Intellect & Career Skills',
        sanskritTitle: 'विद्या, बुद्धि व शोध (Vidya & Buddhi)',
        icon: GraduationCap,
        themeColor: 'text-blue-800',
        badgeBg: 'bg-blue-50 border-blue-200 text-blue-950',
        governingBhavas: '4th House (Formal Schooling), 5th House (Higher Intellect/Mantra), 9th House (Research/Higher Degrees)',
        karakaGrahas: 'Budha (Analytical Precision/Memory) & Guru (Wisdom/Institutional Accreditations)',
        currentSituation: {
          headline: 'Intellectual Acuity Operating at Peak Capacity with Need for Specialized Mastery',
          description: `Your intellectual houses reflect deep curiosity, exceptional comprehension speed, and strategic acumen. However, an abundance of ideas and multiple simultaneous learning tracks occasionally disperse your cognitive focus across too many diverse disciplines.`,
          specificProblems: [
            {
              problem: 'Cognitive restlessness where multiple parallel reading and study projects remain partially completed',
              remedy: 'Apply the "Single Course Gate" discipline: lock all secondary book purchases until current accredited certification is 100% finished; keep study desk facing East.',
            },
            {
              problem: 'Periodic imposter syndrome or self-critical doubt despite possessing superior domain knowledge',
              remedy: 'Document a portfolio of past solved problems and client testimonials; chant the Saraswati Gayatri Mantra 11 times before executive meetings.',
            },
            {
              problem: 'Tension between pursuing formal academic certifications versus hands-on commercial skill building',
              remedy: 'Focus exclusively on project-backed, industry-recognized credentials that provide direct commercial revenue leverage rather than purely academic prestige.',
            },
          ],
          severity: 'Moderate',
        },
        futureEffects: {
          goodEffects: [
            'Bhadra / Saraswati Yoga activation: Magnificent breakthrough in competitive examinations, executive interviews, or publishing milestones',
            'Commanding retention and articulation skills that position you as a thought leader and subject-matter authority',
            'Lucrative institutional awards, scholarly recognition, and global certification successes',
          ],
          badEffects: [
            {
              effect: 'Risk of mental exhaustion or burnout if studying through late night hours without adequate ocular rest',
              remedy: 'Shift heavy intellectual study to morning hours (5:30 AM – 7:30 AM); rinse eyes with cool rose water before bed.',
            },
            {
              effect: 'Occasional intellectual impatience with colleagues or family members who take longer to grasp abstract concepts',
              remedy: 'Cultivate empathetic pedagogical patience; explain concepts using simple real-world metaphors rather than esoteric terminology.',
            },
          ],
          timelineForecast: '9-Month Outlook: Peak intellectual prowess and academic distinction; optimal study window during morning hours.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Position your study desk strictly facing East or North with clear natural daylight illumination',
            'Employ Pomodoro technique (45 minutes deep study, 10 minutes walk without screens) for memory consolidation',
            'Focus on completing one accredited qualification fully before opening secondary study materials',
          ],
          precautions: [
            'Do not change study strategy, reference books, or core mentors right before test dates',
            'Avoid studying in bed or reclining postures, as this dulls mental alertness and induces tamasic lethargy',
          ],
          vedicUpay: 'Keep a Saraswati Yantra on the study table, and recite the Saraswati Gayatri Mantra 7 times every morning before beginning study.',
        },
        educationStrategy: {
          areasToStop: [
            {
              field: 'Rote-Memorization Theoretical Credentials & Outdated Paperwork Degrees',
              reason: 'Academic certifications requiring brute-force memorization without practical software/business implementation offer zero real-world marketplace ROI and induce severe cognitive fatigue.',
              gracefulExitRemedy: 'Gracefully wind down theoretical exam registrations; transition time into applied hands-on engineering portfolios; gift old textbooks to school libraries.',
            },
            {
              field: 'Repetitive Solitary Data Entry & Low-Agency Administrative Workflows',
              reason: 'Solitary, repetitive back-office audits clash with your Budha-Guru intellect and suppress strategic communicative brilliance.',
              gracefulExitRemedy: 'Delegate tactical data compilation to junior assistants or AI automation scripts; free your calendar for executive strategy sessions.',
            },
            {
              field: 'Fragmented Micro-Course Hopping Across Contradictory Subjects',
              reason: 'Purchasing dozens of disconnected 10-hour introductory video courses produces an illusion of learning while scattering mental focus.',
              gracefulExitRemedy: 'Archive uncompleted video courses; establish a strict rule of 1 major subject mastery per 6-month cycle.',
            },
          ],
          areasToStart: [
            {
              field: 'Applied Systems Architecture, AI Prompt Engineering & Data Modeling',
              rationale: 'Perfect alignment with Budha (Mercury) in intellectual houses—exponential demand for professionals who architect modern data workflows and AI-assisted enterprise systems.',
              accelerationRemedy: 'Enroll in an intensive 12-week applied enterprise architecture program; build and publish a live working demonstration; study between 6:00 AM – 8:00 AM.',
            },
            {
              field: 'Strategic Financial Modeling, Capital Valuation & Corporate Structuring',
              rationale: 'Harmonizes with 2nd and 11th house Dhana yogas—understanding institutional balance sheets, valuation metrics, and strategic corporate financing.',
              accelerationRemedy: 'Read quarterly corporate earnings transcripts and equity research reports weekly; place an emerald or green tourmaline stone on your study table.',
            },
            {
              field: 'High-Impact Verbal Negotiation & Persuasive Executive Articulation',
              rationale: 'Translates analytical depth into commanding boardroom influence, public keynote authority, and high-ticket business closings.',
              accelerationRemedy: 'Engage an executive speech coach; practice vocal breathwork; recite the Guru Stotram before significant presentation meetings.',
            },
          ],
          longTermValuable: [
            {
              field: 'Vedic Philosophy, Behavioral Psychology & Dharmic Decision-Making',
              compoundingPotential: 'Mastery of human motivation, cognitive biases, and Dharmic ethics (Karma Yoga) provides timeless leadership wisdom that outlives fleeting technological fads.',
              masteryRemedy: 'Systematically study Bhagavad Gita Chapters 2, 3, and 15; keep a daily reflective journal; practice silent witness meditation (Sakshi Bhava).',
            },
            {
              field: 'Proprietary Methodologies, Registered Intellectual Property & Book Authorship',
              compoundingPotential: 'Converting your career knowledge into published monographs, copyrighted enterprise frameworks, and patented methodologies builds generational reputational equity.',
              masteryRemedy: 'Write 500 words of core methodology every morning before opening email; register copyright through an IP attorney; donate educational grants to needy students.',
            },
            {
              field: 'Institutional Governance, Fiduciary Jurisprudence & Estate Stewardship',
              compoundingPotential: 'Understanding trust structures, board governance, and cross-border commercial compliance protects multi-generational family wealth for decades.',
              masteryRemedy: 'Seek mentorship from senior institutional trustees and retired jurists; maintain impeccable integrity in all written contracts.',
            },
          ],
        },
      },

      // 7. TRAVEL & JOURNEYS
      {
        id: 'travel',
        label: 'Travel, Journeys & Relocation',
        sanskritTitle: 'यात्रा, देशाटन व विदेश योग (Yatra & Deshatana)',
        icon: Globe,
        themeColor: 'text-sky-800',
        badgeBg: 'bg-sky-50 border-sky-200 text-sky-950',
        governingBhavas: '3rd House (Short/Frequent Journeys), 9th House (Long/Pilgrimage), 12th House (Overseas/Foreign Residence)',
        karakaGrahas: 'Budha (Local Movement), Guru (Dharmic Pilgrimage), Rahu & Chandra (Foreign Lands/Voyages)',
        currentSituation: {
          headline: 'Frequent Business Commutes with Emerging Foreign Travel Opportunities',
          description: `Your 3rd, 9th, and 12th Bhavas reflect an active travel trajectory. While domestic and short-distance client travels remain frequent, planetary transits are steadily aligning favorable conditions for international conferences, spiritual pilgrimages, and overseas leisure trips.`,
          specificProblems: [
            {
              problem: 'Occasional transit fatigue, flight delays, or packing oversights caused by hurried scheduling',
              remedy: 'Prepare a standardized digital packing checklist 48 hours prior to departure; carry dry roasted nuts and cardamom pods to ground nervous energy during transit.',
            },
            {
              problem: 'Paperwork bottlenecks or documentation queries when applying for international visas or residence permits',
              remedy: 'Submit visa dossiers on Wednesday or Thursday mornings during Shukla Paksha; chant "Om Budhaya Namah" 11 times before biometric appointments.',
            },
            {
              problem: 'Dietary disruption and circadian jet-lag during cross-timezone itineraries',
              remedy: 'Fast on light fruit juices during flights; expose eyes to direct morning daylight immediately upon arrival at your destination to reset your pineal gland.',
            },
          ],
          severity: 'Manageable',
        },
        futureEffects: {
          goodEffects: [
            'Foreign Travel & Visa Success Probability at 76%: High auspiciousness for long-distance international travel and overseas business expansion',
            'Sacred Pilgrimage (Teertha Yatra) activation: Uplifting visits to consecrated temples and natural sanctuaries that renew spiritual vitality',
            'Fruitful commercial alliances finalized during overseas and outstation client meetings',
          ],
          badEffects: [
            {
              effect: 'Risk of baggage misplacement or itinerary confusion if travelling during Mercury retrograde periods without checklist confirmation',
              remedy: 'Attach distinct colored tags and GPS trackers to all checked baggage; re-confirm hotel and flight bookings 24 hours in advance.',
            },
            {
              effect: 'Minor gastrointestinal sensitivity when eating unfamiliar street foods during outstation trips',
              remedy: 'Consume exclusively bottled or boiled water; carry digestive triphala and ajwain churn in your travel kit.',
            },
          ],
          timelineForecast: '8-Month Outlook: Prime long-distance travel and international journey windows open in Q2 and Q4.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Carry verified digital and physical copies of all travel passports, insurance cards, and medical prescriptions',
            'Observe traditional Disha Shool guidelines: avoid embarking on major travels in directionally conflicting weekdays without remedial antidotes',
            'Practice 15 minutes of grounding pranayama upon arrival in new hotel or lodging environments',
          ],
          precautions: [
            'Never commence vital long-distance journeys during Rahu Kaal or precisely during lunar eclipse windows',
            'Avoid speculative or unregistered travel agents for international visa filings',
          ],
          vedicUpay: 'Recite Hanuman Chalisa 3 times before stepping out for any journey, and feed stray animals or birds at the city border.',
        },
        travelDetails: {
          shortTripFrequency: 'Frequent monthly regional travels for commercial consultations, family reunions, and technical meetings.',
          longTravelWindow: 'Optimal long-range travels: 05/2026 – 08/2026 & 10/2026 – 12/2026.',
          foreignRelocationProbability: 76,
          auspiciousDirections: 'East, Northeast (Ishanya), and Northwest (Vayavya) yield peak commercial and spiritual fortune.',
          dishaShoolCaution: 'Avoid travelling West on Sunday/Friday without consuming ghee/paan; avoid travelling North on Tuesday/Wednesday without eating coriander seeds.',
          travelSafetyUpay: 'Carry a consecrated silver coin or Hanuman Yantra in your wallet, and chant "Om Hang Hanumate Namah" 11 times before departing.',
        },
      },

      // 8. VEHICLES & CONVEYANCES
      {
        id: 'vehicles',
        label: 'Vehicles & Conveyances',
        sanskritTitle: 'वाहन सुख, क्रय-विक्रय व सुरक्षा (Vahana Sukha)',
        icon: Car,
        themeColor: 'text-teal-800',
        badgeBg: 'bg-teal-50 border-teal-200 text-teal-950',
        governingBhavas: '4th House (Vehicles/Comforts) & 8th House (Mechanical Hazards)',
        karakaGrahas: 'Shukra (Luxury Cars/Comforts) & Mangal (Engine/Machinery/Speed)',
        currentSituation: {
          headline: 'Favorable Vehicle Acquisition Window with Focus on Preventive Maintenance',
          description: `The 4th house and Shukra govern Vahana Sukh (vehicle satisfaction). Whether upgrading to a modern luxury automobile, electric vehicle, or commercial transport, celestial alignments support smooth acquisition. Preventive maintenance checks are advised to keep mechanical components in pristine condition.`,
          specificProblems: [
            {
              problem: 'Recurring minor electrical sensor glitches, battery drainage, or tire wear from uneven road commutes',
              remedy: 'Schedule quarterly computerized electrical diagnostics; maintain tire pressure strictly per factory specifications; keep a small piece of natural camphor in the glove compartment.',
            },
            {
              problem: 'Deliberation over upgrading to an electric vehicle vs. retaining a dependable combustion engine model',
              remedy: 'Opt for reliable hybrid or premium combustion platforms if frequent outstation highway travel exceeds 500 km per trip; test drive on a Friday afternoon.',
            },
            {
              problem: 'Minor parking scratch risks in congested commercial urban zones',
              remedy: 'Park in designated CCTV covered lots; place a protective energized black thread or Maruti Yantra sticker inside the vehicle windshield.',
            },
          ],
          severity: 'Manageable',
        },
        futureEffects: {
          goodEffects: [
            'Vehicle Purchase Probability at 75%: Auspicious alignment to acquire a prestigious, high-safety automobile that elevates social prestige',
            'Smooth and enjoyable family road trips that foster domestic joy and memorable bonding with Wife [Female spouse] and kids',
            'High resale valuation obtained when upgrading or trading in your existing automobile',
          ],
          badEffects: [
            {
              effect: 'Avoid aggressive speeding or hasty overtaking during Mars-Rahu square transits',
              remedy: 'Play sacred instrumental ragas or chants during highway driving; refrain from operating vehicles when fatigued or agitated.',
            },
            {
              effect: 'Documentation delays if purchasing pre-owned vehicles without verifying complete police and service records',
              remedy: 'Demand certified dealer inspection reports and insurance history before transferring advance booking tokens.',
            },
          ],
          timelineForecast: '6-Month Outlook: Prime automobile purchase and delivery windows open during festival seasons.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Select vehicle body colors that harmonize with your natal Lagna and Moon: Metallic Silver, Pearl White, Deep Navy Blue, or Golden Champagne',
            'Choose registration numbers whose single-digit sum totals 1, 5, or 6 (auspicious numerological harmony for wealth and protection)',
            'Conduct seasonal brake, fluid, and tire pressure diagnostics ahead of prolonged highway journeys',
          ],
          precautions: [
            'Never take delivery of a new vehicle on Saturdays or Tuesdays during Rahu Kaal or on Amavasya',
            'Refrain from aggressive driving after dark or during stormy weather',
          ],
          vedicUpay: 'Perform traditional Vahana Puja with swastik mark in vermilion, crush 4 green lemons under all 4 wheels upon delivery, and place a small brass idol of Lord Ganesha on the dashboard.',
        },
        vehicleDetails: {
          purchaseProbability: 75,
          favorableWindow: '09/2026 – 11/2026 (Navratri / Diwali) & 03/2027 – 05/2027.',
          auspiciousColors: ['Metallic Silver', 'Pearl White', 'Royal Navy Blue', 'Charcoal Grey'],
          numberNumerologyLuckySum: 'Numerology Sum 6 (Venus) or Sum 5 (Mercury) or Sum 1 (Sun)',
          breakdownRiskIndex: 'Low (18%) with regular scheduled maintenance',
          consecrationRemedy: 'Hang a protective lemon-and-chilli charm or black thread near the front chassis, and chant the Maruti Stotram during highway drives.',
        },
      },

      // 9. MENTAL WELLBEING & INNER POISE
      {
        id: 'mental_wellbeing',
        label: 'Mental Wellbeing & Inner Poise',
        sanskritTitle: 'मानसिक शांति व संतुलन (Manas Shanti)',
        icon: Brain,
        themeColor: 'text-purple-800',
        badgeBg: 'bg-purple-50 border-purple-200 text-purple-950',
        governingBhavas: 'Moon (Mind/Emotions), Mercury (Nervous System), 4th House (Heart/Tranquility), 5th House (Intellect)',
        karakaGrahas: 'Chandra (Manas/Peace), Budha (Buddhi/Cognition), Guru (Prasannata/Inner Contentment)',
        currentSituation: {
          headline: 'High Cognitive Output Accompanied by Periodic Screen Fatigue & Nighttime Overthinking',
          description: `With Moon in ${moonRasiObj.sanskritName}, your mind operates with acute emotional receptivity and sharp analytical depth. However, managing extensive professional responsibilities and domestic expectations occasionally produces mental restlessness, disrupted sleep cycles, and internal fatigue.`,
          specificProblems: [
            {
              problem: 'Cognitive over-processing before sleep where tomorrow\'s tasks and strategic dilemmas disrupt REM sleep cycles',
              remedy: 'Practice a 5-minute "Brain Dump" on paper 45 minutes before bed to offload pending items; wash feet with cool water and apply 1 drop of pure sandalwood oil on your temples.',
            },
            {
              problem: 'Heightened emotional sensitivity around Purnima (Full Moon) and Amavasya (New Moon) transit cycles',
              remedy: 'Drink water stored in a pure silver tumbler on lunar inflection days; chant "Om Som Somaya Namah" 21 times; avoid contentious debates.',
            },
            {
              problem: 'Digital sensory overload from continuous screen multitasking, messaging apps, and email notifications',
              remedy: 'Institute a mandatory 60-minute digital sundown after 9:30 PM; replace screen scrolling with 15 minutes of silent pranayama or inspirational reading.',
            },
          ],
          severity: 'Moderate',
        },
        futureEffects: {
          goodEffects: [
            'Mental Resilience Index at 82%: Deepening meditative poise, intuitive discernment, and emotional stability under supportive Guru aspects',
            'Restoration of natural circadian rhythm and deep restorative sleep through disciplined evening wind-down habits',
            'Enhanced patience and empathetic equanimity during stressful workplace and domestic situations',
          ],
          badEffects: [
            {
              effect: 'Vulnerability to temporary melancholia or irritability if skipping physical exercise and daylight exposure for multiple consecutive days',
              remedy: 'Step outside for a 20-minute brisk walk in morning daylight; sit quietly under a tree or near natural greenery to absorb grounding prana.',
            },
            {
              effect: 'Risk of decision fatigue if attempting to resolve all household and commercial challenges simultaneously',
              remedy: 'Prioritize only 3 essential tasks per day; delegate secondary tasks; remember that progress is cyclical, not linear.',
            },
          ],
          timelineForecast: 'Continuous 3-Month Trajectory: Progressive restoration of mental serenity through Ayurvedic Dinacharya.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Implement a strict digital curfew: switch off laptops, tablets, and smartphones at least 45 minutes before sleep',
            'Drink water stored in a pure silver tumbler or silver vessel to calm Pitta-heat and nourish lunar Manas energy',
            'Practice 10 minutes of Anulom-Vilom Pranayama and 5 minutes of Bhramari (humming bee breath) every evening',
          ],
          precautions: [
            'Avoid consuming heavy caffeinated drinks or spicy fried snacks after 7 PM',
            'Do not engage in contentious arguments or review financial spreadsheets in the bedroom',
          ],
          vedicUpay: 'Offer pure milk and water to a Shiva Lingam on Monday mornings, wear a natural pearl or Moonstone ring in silver on the little finger, and chant "Om Som Somaya Namah" 108 times.',
        },
        mentalDetails: {
          manasIndex: 82,
          emotionalTriggers: [
            'Sudden cancellation of well-organized schedules',
            'Prolonged exposure to cluttered visual spaces',
            'Unresolved domestic communication gaps',
          ],
          sleepCycleRecommendation: 'Sleep strictly between 10:30 PM and 6:00 AM; sleep with head facing South or East for magnetic cellular alignment.',
          lunarPhaseImpact: 'Waxing Moon (Shukla Paksha) brings creative optimism; Waning Moon (Krishna Paksha) favors quiet auditing, rest, and meditation.',
          pranayamaMeditationGuidance: 'Perform 10 minutes of Nadi Shodhana (Alternate Nostril) followed by silent witness meditation (Sakshi Bhava).',
          peaceRemedy: 'Keep a bowl of water with white flower petals on your study/work desk and practice 5 deep grounding breaths whenever tension arises.',
        },
      },

      // 10. SPIRITUAL GUIDANCE & DHARMA
      {
        id: 'spiritual_guidance',
        label: 'Spiritual Guidance & Sadhana',
        sanskritTitle: 'अध्यात्म, साधना व आत्म-कल्याण (Dharma & Sadhana)',
        icon: Sparkles,
        themeColor: 'text-amber-800',
        badgeBg: 'bg-amber-50 border-amber-200 text-amber-950',
        governingBhavas: '9th House (Dharma/Guru/Higher Truth) & 12th House (Moksha/Selfless Surrender)',
        karakaGrahas: 'Devaguru Guru (Wisdom/Purva Punya), Surya (Atma/Soul Light), Ketu (Mokshakaraka/Liberation)',
        currentSituation: {
          headline: 'Awakening of Higher Purpose: Harmonizing Worldly Duty with Inner Sadhana',
          description: `Your horoscope contains rich spiritual Purva-Punya (accumulated virtuous merit). As career and material commitments consolidate, an innate calling toward philosophical depth, selfless charity, and ancestral karmic purification is awakening within you.`,
          specificProblems: [
            {
              problem: 'Balancing daily mundane schedules with consistent morning/evening meditation and mantra japa',
              remedy: 'Anchor your sadhana to a non-negotiable fixed 15-minute slot immediately after morning shower; keep your prayer mat facing East.',
            },
            {
              problem: 'Occasional existential questioning regarding the deeper purpose behind worldly successes and material acquisitions',
              remedy: 'Read 2 verses from Bhagavad Gita Chapter 3 (Karma Yoga) daily; remember that working with unattached excellence transforms routine labor into divine worship.',
            },
            {
              problem: 'Desire for authentic spiritual mentorship and clear scriptural roadmap without dogmatic superstitions',
              remedy: 'Study authentic classical commentaries by Adi Shankaracharya and Swami Vivekananda; seek Satsang with noble-minded, humble scholars.',
            },
          ],
          severity: 'Moderate',
        },
        futureEffects: {
          goodEffects: [
            'Profound spiritual illumination and intuitive breakthroughs via regular recitation of sacred Vedic hymns',
            'Dissolution of past karmic debts (Rina Vimochana) through consistent charitable feeding (Anna Daan) and Gau Seva',
            'Deepened inner serenity, unconditional compassion, and protection from planetary afflictions through Guru-Kripa',
          ],
          badEffects: [
            {
              effect: 'Risk of spiritual bypassing or neglecting essential professional responsibilities under fleeting moods of ascetic escapism',
              remedy: 'Remember King Janaka\'s ideal: fulfill every worldly duty with total practical competence while remaining internally unattached.',
            },
            {
              effect: 'Susceptibility to commercialized pseudospiritual advice if failing to ground sadhana in classical Vedic texts',
              remedy: 'Anchor your faith in Shruti and Smriti scriptures; avoid commercialized occult or fear-inducing fortune tellers.',
            },
          ],
          timelineForecast: 'Lifelong Progressive Evolution: Major spiritual turning points and pilgrimage grace activated over the next 12 months.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Dedicate 15 to 20 minutes daily during Brahma Muhurta (dawn) or Sandhya Kaal (dusk) to silent meditation and Japa',
            'Read 2 verses from the Bhagavad Gita Chapter 12 (Bhakti Yoga) or Chapter 15 (Purushottama Yoga) every day',
            'Practice anonymous charitable donation (Gupta Daan) of food, books, or warm clothes on your birth Nakshatra day each month',
          ],
          precautions: [
            'Never display spiritual pride or critique the personal faith of family members or friends',
            'Ensure spiritual practices foster warmth and kindness at home rather than emotional isolation',
          ],
          vedicUpay: 'Chant the Gayatri Mantra or Maha Mrityunjaya Mantra 108 times using a sacred Rudraksha mala, and offer fresh water to Surya at sunrise.',
        },
        spiritualDetails: {
          ishtaDevata: 'Lord Vishnu / Sri Krishna & Lord Shiva (Divine Preserver & Supreme Consciousness)',
          dharmaPath: 'Karma Yoga (Righteous Dedicated Action) blended with Jnana Yoga (Discriminating Philosophical Study).',
          dailySadhanaWindow: 'Ideal Sadhana Timing: 5:45 AM – 6:30 AM (Brahma Muhurta sunrise transition).',
          karmicPurificationMantra: 'Om Namo Bhagavate Vasudevaya & Om Tryambakam Yajamahe Sugandhim Pushtivardhanam...',
          charitableSevaPrescription: 'Feed green grass to cows (Gau Seva) on Wednesdays, donate food/groceries to blind/orphan welfare homes on Thursdays.',
          scripturalStudyFocus: 'Study the Bhagavad Gita, Uddhava Gita, and Sri Lalita Sahasranama for mental clarity and soul fulfillment.',
        },
      },
    ];
  }, [lagnaRasiObj, moonRasiObj]);

  const filteredObservations = useMemo(() => {
    if (selectedDomain === 'all') return observationsData;
    if (selectedDomain === 'health_wealth') {
      return observationsData.filter((obs) => obs.id === 'health' || obs.id === 'wealth');
    }
    return observationsData.filter((obs) => obs.id === selectedDomain);
  }, [selectedDomain, observationsData]);

  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-lg border border-amber-200/90 shadow-3xs overflow-hidden space-y-3">
      {/* Header Bar */}
      <div className="px-3.5 py-3 bg-gradient-to-r from-amber-50/90 via-[#FAF8F5] to-white border-b border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex items-center space-x-2">
            <span className="p-1 rounded-md bg-amber-100 text-amber-900 border border-amber-300">
              <BookOpen className="w-4 h-4" />
            </span>
            <h3 className="font-vedic font-black text-stone-950 text-[17px] tracking-tight">
              Comprehensive Vedic Readings, Kinship, Property &amp; Life Guidance Dossier
            </h3>
          </div>
          <p className="text-[13px] text-stone-600 leading-snug">
            In-depth diagnostic readings covering <strong className="text-stone-800">Family Dynamics, Kinship Roles (Wife, Kids, Workplace Seniors/Juniors, Neighbours, Society), Real Estate &amp; Property, Health Vulnerabilities, Wealth Strategy, Education, Travel, Vehicles, Mental Wellbeing &amp; Spiritual Guidance</strong>.
          </p>
        </div>

        {/* Natal Lagna & Moon Badge */}
        <div className="flex items-center space-x-2 text-[12px] font-bold text-amber-950 bg-amber-100/80 border border-amber-300 px-3 py-1 rounded shrink-0">
          <span>Lagna: {lagnaRasiObj.sanskritName}</span>
          <span>•</span>
          <span>Moon: {moonRasiObj.sanskritName}</span>
        </div>
      </div>

      {/* Domain Selector Deck */}
      <div className="px-3.5 pt-1">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-11 gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedDomain('all')}
            className={`p-2 rounded-lg border text-left transition-all duration-150 cursor-pointer flex flex-col justify-between ${
              selectedDomain === 'all'
                ? 'bg-stone-900 text-white border-stone-950 shadow-xs ring-1 ring-amber-400'
                : 'bg-white text-stone-700 border-stone-200/80 hover:bg-[#FAF8F5] hover:border-amber-300'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <Layers className={`w-3.5 h-3.5 ${selectedDomain === 'all' ? 'text-amber-200' : 'text-stone-500'}`} />
              <span className="text-[10px] uppercase font-bold tracking-wider opacity-80">All</span>
            </div>
            <div className="mt-1">
              <span className="font-bold text-[12px] block truncate">Complete Dossier</span>
              <span className={`text-[10.5px] block ${selectedDomain === 'all' ? 'text-amber-200/80' : 'text-stone-500'}`}>
                All 10 Domains
              </span>
            </div>
          </button>

          {observationsData.map((obs) => {
            const Icon = obs.icon;
            const isSelected = selectedDomain === obs.id;
            return (
              <button
                key={obs.id}
                type="button"
                onClick={() => setSelectedDomain(obs.id)}
                className={`p-2 rounded-lg border text-left transition-all duration-150 cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-amber-900 text-white border-amber-950 shadow-xs ring-1 ring-amber-400'
                    : 'bg-white text-stone-700 border-stone-200/80 hover:bg-[#FAF8F5] hover:border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-200' : obs.themeColor}`} />
                  <span className="text-[10px] uppercase font-bold tracking-wider opacity-80 truncate">
                    {obs.currentSituation.severity}
                  </span>
                </div>
                <div className="mt-1">
                  <span className="font-bold text-[12px] block truncate">
                    {obs.label.split(',')[0].split('&')[0].trim()}
                  </span>
                  <span className={`text-[10.5px] block truncate ${isSelected ? 'text-amber-200/80' : 'text-stone-500'}`}>
                    {obs.sanskritTitle.split('(')[0].trim()}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area: Smooth Scrollable Container */}
      <div className="px-3.5 pb-3.5">
        <div className="max-h-[660px] overflow-y-auto pr-2 space-y-4 rounded-lg border border-stone-200/70 p-3 bg-[#FCFAF7] scrollbar-thin scrollbar-thumb-amber-300 hover:scrollbar-thumb-amber-400 scrollbar-track-stone-100 shadow-inner">
          {filteredObservations.map((obs) => {
            const Icon = obs.icon;
            return (
              <div
                key={obs.id}
                className="bg-white rounded-lg border border-stone-200 shadow-3xs overflow-hidden space-y-3 p-3.5 sm:p-4 transition-all"
              >
                {/* Domain Card Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-stone-100 pb-2.5">
                  <div className="flex items-center space-x-2.5">
                    <span className="p-1.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                      <Icon className="w-4.5 h-4.5" />
                    </span>
                    <div>
                      <h4 className="font-vedic font-black text-stone-950 text-[16px] leading-tight">
                        {obs.label} • {obs.sanskritTitle}
                      </h4>
                      <p className="text-[12px] text-stone-500 font-medium">
                        Bhavas: {obs.governingBhavas} | Karakas: {obs.karakaGrahas}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[11.5px] font-bold px-2.5 py-0.5 rounded border self-start sm:self-auto ${obs.badgeBg}`}>
                    Severity Index: {obs.currentSituation.severity}
                  </span>
                </div>

                {/* =====================================================================
                    SPECIALIZED EXTENSION: PROPERTY PURCHASE, SALE & DISPUTE INTELLIGENCE
                    ===================================================================== */}
                {obs.propertyDetails && (
                  <div className="bg-gradient-to-br from-emerald-50/70 via-amber-50/40 to-white rounded-lg border border-emerald-300 p-3 space-y-2.5 shadow-2xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-emerald-200/80 pb-1.5">
                      <div className="flex items-center space-x-1.5 text-emerald-950 font-bold">
                        <Key className="w-4 h-4 text-emerald-700" />
                        <span className="font-vedic text-[14px] uppercase tracking-wide">
                          Property Market Intelligence &amp; Transaction Analysis
                        </span>
                      </div>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-950 border border-emerald-300">
                        Bhoomikaraka Mangal &amp; 4th Bhava Resonance
                      </span>
                    </div>

                    {/* Probability Metrics */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {/* Purchase Probability */}
                      <div className="bg-white rounded p-2.5 border border-emerald-200 shadow-3xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-bold text-emerald-950">Property Purchase Probability</span>
                          <span className="text-[13px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            {obs.propertyDetails.purchaseProbability}%
                          </span>
                        </div>
                        <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-emerald-600 h-1.5 rounded-full"
                            style={{ width: `${obs.propertyDetails.purchaseProbability}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-stone-600 block">
                          <strong>Auspicious Buying Window:</strong> {obs.propertyDetails.favorablePurchaseMonths}
                        </span>
                      </div>

                      {/* Sale Probability */}
                      <div className="bg-white rounded p-2.5 border border-amber-200 shadow-3xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-bold text-amber-950">Property Sale Probability</span>
                          <span className="text-[13px] font-black text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                            {obs.propertyDetails.saleProbability}%
                          </span>
                        </div>
                        <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-amber-600 h-1.5 rounded-full"
                            style={{ width: `${obs.propertyDetails.saleProbability}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-stone-600 block">
                          <strong>Optimal Liquidity Window:</strong> {obs.propertyDetails.favorableSaleMonths}
                        </span>
                      </div>

                      {/* Dispute Risk */}
                      <div className="bg-white rounded p-2.5 border border-stone-200 shadow-3xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-bold text-stone-900">Property Dispute Risk Index</span>
                          <span className="text-[13px] font-black text-stone-800 bg-stone-100 px-2 py-0.5 rounded border border-stone-300">
                            {obs.propertyDetails.disputeRisk}% (Low Risk)
                          </span>
                        </div>
                        <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="bg-emerald-500 h-1.5 rounded-full"
                            style={{ width: `${obs.propertyDetails.disputeRisk}%` }}
                          />
                        </div>
                        <span className="text-[11px] text-stone-600 block">
                          Risk stays minimal when independent legal title search is completed.
                        </span>
                      </div>
                    </div>

                    {/* Actionable Remedies Grid for Both Purchase & Sale */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[12.5px] pt-1">
                      {/* Purchase Ease Remedies */}
                      <div className="bg-white rounded p-2.5 border border-emerald-200 space-y-1.5">
                        <span className="text-[12px] font-bold text-emerald-950 flex items-center space-x-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                          <span>Remedies to Ease Out Property Purchase:</span>
                        </span>
                        <ul className="space-y-1 text-stone-800">
                          {obs.propertyDetails.purchaseRemedies.map((rem, i) => (
                            <li key={i} className="flex items-start space-x-1.5">
                              <span className="text-emerald-700 font-bold">•</span>
                              <span className="leading-tight">{rem}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Sale Ease Remedies */}
                      <div className="bg-white rounded p-2.5 border border-amber-200 space-y-1.5">
                        <span className="text-[12px] font-bold text-amber-950 flex items-center space-x-1.5">
                          <TrendingUp className="w-4 h-4 text-amber-700" />
                          <span>Remedies to Ease Out Property Sale &amp; Liquidity:</span>
                        </span>
                        <ul className="space-y-1 text-stone-800">
                          {obs.propertyDetails.saleRemedies.map((rem, i) => (
                            <li key={i} className="flex items-start space-x-1.5">
                              <span className="text-amber-700 font-bold">•</span>
                              <span className="leading-tight">{rem}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Dispute Mitigation & Upay */}
                    <div className="bg-rose-50/60 rounded p-2.5 border border-rose-200 text-[12.5px] space-y-1.5">
                      <div className="flex items-center space-x-1.5 text-rose-950 font-bold text-[12px]">
                        <ShieldAlert className="w-4 h-4 text-rose-700" />
                        <span>Property Dispute Prevention &amp; Legal Safeguards:</span>
                      </div>
                      <ul className="space-y-1 text-stone-800">
                        {obs.propertyDetails.disputePrecautions.map((dp, i) => (
                          <li key={i} className="flex items-start space-x-1.5">
                            <span className="text-rose-700 font-bold">✕</span>
                            <span className="leading-tight">{dp}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="pt-1.5 mt-1 border-t border-rose-200/80 flex items-start space-x-2">
                        <Flame className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-rose-950">Dispute Shielding Upay:</strong> {obs.propertyDetails.disputeRemedy}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* =====================================================================
                    SPECIALIZED EXTENSION: DETAILED KINSHIP ROLES (WIFE, KIDS, WORKPLACE, ETC.)
                    ===================================================================== */}
                {obs.kinshipRoles && (
                  <div className="bg-[#FAF9F6] rounded-lg border border-amber-200 p-3 space-y-2.5">
                    <div className="flex items-center justify-between border-b border-amber-200 pb-1.5">
                      <div className="flex items-center space-x-1.5 text-amber-950 font-bold text-[13.5px]">
                        <Users className="w-4 h-4 text-amber-800" />
                        <span className="font-vedic uppercase tracking-wide">
                          Comprehensive Relational Dynamics: Wife, Kids, Workplace (Seniors/Juniors), Neighbours &amp; Society
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-amber-900 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                        {obs.kinshipRoles.length} Relational Spheres
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {obs.kinshipRoles.map((role, idx) => (
                        <div
                          key={idx}
                          className="bg-white rounded p-2.5 border border-stone-200/90 shadow-3xs space-y-1.5 flex flex-col justify-between"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1 border-b border-stone-100 pb-1">
                              <span className="font-bold text-[13px] text-stone-950 truncate">
                                {role.roleName}
                              </span>
                              <span
                                className={`text-[10.5px] px-1.5 py-0.5 rounded font-bold ${
                                  role.gender === 'Female'
                                    ? 'bg-rose-50 text-rose-900 border border-rose-200'
                                    : role.gender === 'Male'
                                    ? 'bg-sky-50 text-sky-900 border border-sky-200'
                                    : 'bg-amber-50 text-amber-900 border border-amber-200'
                                }`}
                              >
                                {role.category} {role.gender ? `• ${role.gender}` : ''}
                              </span>
                            </div>
                            <p className="text-[10.5px] text-stone-500 font-medium mt-0.5">
                              {role.governingBhava} | Karaka: {role.karakaGraha}
                            </p>
                            <p className="text-[12px] text-stone-700 leading-snug mt-1.5">
                              {role.dynamicsReading}
                            </p>
                          </div>
                          <div className="bg-[#FAF8F5] p-2 rounded border border-stone-100 text-[11.5px] text-amber-950 mt-1.5">
                            <strong>Actionable Advice:</strong> {role.actionableAdvice}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* =====================================================================
                    SPECIALIZED EXTENSION: HEALTH VULNERABILITIES & ANATOMICAL ZONES
                    ===================================================================== */}
                {obs.healthDetails && (
                  <div className="bg-gradient-to-br from-rose-50/70 via-amber-50/30 to-white rounded-lg border border-rose-300 p-3 space-y-2.5 shadow-2xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-rose-200 pb-1.5">
                      <div className="flex items-center space-x-1.5 text-rose-950 font-bold">
                        <Activity className="w-4 h-4 text-rose-700" />
                        <span className="font-vedic text-[14px] uppercase tracking-wide">
                          Anatomical Vulnerability Zones &amp; Physiological Shield
                        </span>
                      </div>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-950 border border-rose-300">
                        {obs.healthDetails.ayurvedicPrakritiConstituent}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px]">
                      <div className="bg-white p-2 rounded border border-rose-200 space-y-0.5">
                        <strong className="text-rose-950 block">Ayurvedic Dinacharya Protocol:</strong>
                        <span className="text-stone-700 leading-snug">{obs.healthDetails.recommendedDinacharya}</span>
                      </div>
                      <div className="bg-white p-2 rounded border border-rose-200 space-y-0.5">
                        <strong className="text-rose-950 block">Diagnostic Medical Focus:</strong>
                        <span className="text-stone-700 leading-snug">{obs.healthDetails.preventiveDiagnosticFocus}</span>
                      </div>
                    </div>

                    {/* Vulnerable Areas Cards Grid */}
                    <div className="space-y-2 pt-1">
                      <span className="text-[12px] font-bold text-rose-950 block uppercase tracking-wide">
                        Detailed Anatomical Areas Vulnerable to Affliction &amp; Paired Direct Remedies:
                      </span>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {obs.healthDetails.vulnerabilityZones.map((zone, zIdx) => (
                          <div
                            key={zIdx}
                            className="bg-white rounded-lg border border-rose-200/90 p-2.5 space-y-1.5 shadow-3xs"
                          >
                            <div className="flex items-center justify-between gap-1 border-b border-rose-100 pb-1">
                              <span className="font-bold text-[13px] text-stone-950">
                                {zone.anatomicalArea}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                  zone.riskSeverity === 'High Vulnerability'
                                    ? 'bg-rose-100 text-rose-900 border border-rose-300'
                                    : zone.riskSeverity === 'Moderate Sensitivity'
                                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                    : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                                }`}
                              >
                                {zone.riskSeverity}
                              </span>
                            </div>
                            <div className="text-[11.5px] text-stone-600 space-y-0.5">
                              <div><strong>Vulnerable Organs:</strong> {zone.vulnerableOrgans}</div>
                              <div><strong>Governing Graha &amp; Bhava:</strong> {zone.governingGrahaBhava}</div>
                              <div><strong>Manifesting Symptoms:</strong> {zone.manifestingSymptoms}</div>
                            </div>
                            <div className="bg-emerald-50/80 border border-emerald-200 rounded p-1.5 text-[11.5px] text-emerald-950">
                              <strong className="text-emerald-900">🛡️ Direct Remedial Action:</strong> {zone.pairedRemedy}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* =====================================================================
                    SPECIALIZED EXTENSION: WEALTH STRATEGY (BENEFICIAL / PURSUE / AVOID)
                    ===================================================================== */}
                {obs.wealthStrategy && (
                  <div className="bg-gradient-to-br from-indigo-50/70 via-amber-50/30 to-white rounded-lg border border-indigo-300 p-3 space-y-2.5 shadow-2xs">
                    <div className="flex items-center justify-between border-b border-indigo-200 pb-1.5">
                      <div className="flex items-center space-x-1.5 text-indigo-950 font-bold text-[14px]">
                        <DollarSign className="w-4 h-4 text-indigo-700" />
                        <span className="font-vedic uppercase tracking-wide">
                          Wealth Architecture: Long-Term Generation, Pursuits &amp; Areas to Avoid
                        </span>
                      </div>
                      <span className="text-[11px] font-bold bg-indigo-100 text-indigo-950 px-2 py-0.5 rounded border border-indigo-300">
                        Dhana &amp; Labha Yoga Strategic Allocation
                      </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5 text-[12px]">
                      {/* Column 1: Highly Beneficial for Long-Term Wealth */}
                      <div className="bg-emerald-50/60 rounded-lg border border-emerald-300 p-2.5 space-y-2">
                        <div className="flex items-center space-x-1.5 text-emerald-950 font-bold text-[12.5px] border-b border-emerald-200 pb-1">
                          <Award className="w-4 h-4 text-emerald-700" />
                          <span>Highly Beneficial for Long-Term Wealth:</span>
                        </div>
                        <div className="space-y-2">
                          {obs.wealthStrategy.highlyBeneficialLongTerm.map((item, idx) => (
                            <div key={idx} className="bg-white rounded p-2 border border-emerald-200 space-y-1">
                              <span className="font-bold text-stone-950 block text-[12.5px]">{item.domain}</span>
                              <p className="text-stone-700 text-[11.5px] leading-snug">{item.wealthMechanism}</p>
                              <div className="text-[11px] text-emerald-900 bg-emerald-50 rounded p-1 border border-emerald-200">
                                <strong>Multiplier Upay:</strong> {item.wealthMultiplierRemedy}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Column 2: Areas To Be Pursued */}
                      <div className="bg-blue-50/60 rounded-lg border border-blue-300 p-2.5 space-y-2">
                        <div className="flex items-center space-x-1.5 text-blue-950 font-bold text-[12.5px] border-b border-blue-200 pb-1">
                          <PlayCircle className="w-4 h-4 text-blue-700" />
                          <span>Areas To Be Actively Pursued:</span>
                        </div>
                        <div className="space-y-2">
                          {obs.wealthStrategy.areasToBePursued.map((item, idx) => (
                            <div key={idx} className="bg-white rounded p-2 border border-blue-200 space-y-1">
                              <span className="font-bold text-stone-950 block text-[12.5px]">{item.sector}</span>
                              <p className="text-stone-700 text-[11.5px] leading-snug">{item.strategicAdvantage}</p>
                              <div className="text-[11px] text-blue-900 bg-blue-50 rounded p-1 border border-blue-200">
                                <strong>Execution Remedy:</strong> {item.executionRemedy}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Column 3: Areas To Be Highly Avoided */}
                      <div className="bg-rose-50/60 rounded-lg border border-rose-300 p-2.5 space-y-2">
                        <div className="flex items-center space-x-1.5 text-rose-950 font-bold text-[12.5px] border-b border-rose-200 pb-1">
                          <AlertOctagon className="w-4 h-4 text-rose-700" />
                          <span>Areas To Be Highly Avoided (High-Risk):</span>
                        </div>
                        <div className="space-y-2">
                          {obs.wealthStrategy.highlyAvoidedAreas.map((item, idx) => (
                            <div key={idx} className="bg-white rounded p-2 border border-rose-200 space-y-1">
                              <span className="font-bold text-rose-950 block text-[12.5px]">{item.area}</span>
                              <p className="text-stone-700 text-[11.5px] leading-snug">{item.downsideRisk}</p>
                              <div className="text-[11px] text-rose-950 bg-rose-50 rounded p-1 border border-rose-200">
                                <strong>Preservation Shield:</strong> {item.capitalPreservationRemedy}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* =====================================================================
                    SPECIALIZED EXTENSION: EDUCATION STRATEGY (STOP / START / LONG-TERM)
                    ===================================================================== */}
                {obs.educationStrategy && (
                  <div className="bg-gradient-to-br from-blue-50/70 via-amber-50/30 to-white rounded-lg border border-blue-300 p-3 space-y-2.5 shadow-2xs">
                    <div className="flex items-center justify-between border-b border-blue-200 pb-1.5">
                      <div className="flex items-center space-x-1.5 text-blue-950 font-bold text-[14px]">
                        <GraduationCap className="w-4 h-4 text-blue-700" />
                        <span className="font-vedic uppercase tracking-wide">
                          Education &amp; Career Trajectory: What to Stop, Start &amp; Compounding Value
                        </span>
                      </div>
                      <span className="text-[11px] font-bold bg-blue-100 text-blue-950 px-2 py-0.5 rounded border border-blue-300">
                        Vidya &amp; Buddhi Optimization
                      </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5 text-[12px]">
                      {/* Areas to Stop */}
                      <div className="bg-rose-50/60 rounded-lg border border-rose-300 p-2.5 space-y-2">
                        <div className="flex items-center space-x-1.5 text-rose-950 font-bold text-[12.5px] border-b border-rose-200 pb-1">
                          <XCircle className="w-4 h-4 text-rose-700" />
                          <span>Areas to STOP for Studies / Work:</span>
                        </div>
                        <div className="space-y-2">
                          {obs.educationStrategy.areasToStop.map((item, idx) => (
                            <div key={idx} className="bg-white rounded p-2 border border-rose-200 space-y-1">
                              <span className="font-bold text-rose-950 block text-[12.5px]">{item.field}</span>
                              <p className="text-stone-700 text-[11.5px] leading-snug">{item.reason}</p>
                              <div className="text-[11px] text-rose-900 bg-rose-50 rounded p-1 border border-rose-200">
                                <strong>Graceful Exit Remedy:</strong> {item.gracefulExitRemedy}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Areas to Start */}
                      <div className="bg-emerald-50/60 rounded-lg border border-emerald-300 p-2.5 space-y-2">
                        <div className="flex items-center space-x-1.5 text-emerald-950 font-bold text-[12.5px] border-b border-emerald-200 pb-1">
                          <PlayCircle className="w-4 h-4 text-emerald-700" />
                          <span>Areas to START for Studies / Work:</span>
                        </div>
                        <div className="space-y-2">
                          {obs.educationStrategy.areasToStart.map((item, idx) => (
                            <div key={idx} className="bg-white rounded p-2 border border-emerald-200 space-y-1">
                              <span className="font-bold text-emerald-950 block text-[12.5px]">{item.field}</span>
                              <p className="text-stone-700 text-[11.5px] leading-snug">{item.rationale}</p>
                              <div className="text-[11px] text-emerald-900 bg-emerald-50 rounded p-1 border border-emerald-200">
                                <strong>Acceleration Remedy:</strong> {item.accelerationRemedy}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Long-Term Valuable */}
                      <div className="bg-indigo-50/60 rounded-lg border border-indigo-300 p-2.5 space-y-2">
                        <div className="flex items-center space-x-1.5 text-indigo-950 font-bold text-[12.5px] border-b border-indigo-200 pb-1">
                          <Award className="w-4 h-4 text-indigo-700" />
                          <span>Long-Term Compounding Value:</span>
                        </div>
                        <div className="space-y-2">
                          {obs.educationStrategy.longTermValuable.map((item, idx) => (
                            <div key={idx} className="bg-white rounded p-2 border border-indigo-200 space-y-1">
                              <span className="font-bold text-indigo-950 block text-[12.5px]">{item.field}</span>
                              <p className="text-stone-700 text-[11.5px] leading-snug">{item.compoundingPotential}</p>
                              <div className="text-[11px] text-indigo-900 bg-indigo-50 rounded p-1 border border-indigo-200">
                                <strong>Mastery Remedy:</strong> {item.masteryRemedy}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* =====================================================================
                    SPECIALIZED EXTENSION: TRAVEL & OVERSEAS RELOCATION
                    ===================================================================== */}
                {obs.travelDetails && (
                  <div className="bg-sky-50/60 rounded-lg border border-sky-200 p-3 space-y-2.5 text-[12.5px]">
                    <div className="flex items-center justify-between border-b border-sky-200 pb-1">
                      <span className="font-bold text-sky-950 flex items-center space-x-1.5 font-vedic text-[13.5px] uppercase">
                        <Globe className="w-4 h-4 text-sky-700" />
                        <span>Travel &amp; Overseas Relocation Trajectory</span>
                      </span>
                      <span className="text-[11px] font-bold bg-sky-100 text-sky-900 px-2 py-0.5 rounded border border-sky-300">
                        Foreign Success Index: {obs.travelDetails.foreignRelocationProbability}%
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="bg-white p-2.5 rounded border border-sky-200 space-y-0.5">
                        <strong className="text-sky-950 block">Short Commutes &amp; Trips:</strong>
                        <span className="text-stone-700">{obs.travelDetails.shortTripFrequency}</span>
                      </div>
                      <div className="bg-white p-2.5 rounded border border-sky-200 space-y-0.5">
                        <strong className="text-sky-950 block">Long Distance &amp; Pilgrimage:</strong>
                        <span className="text-stone-700">{obs.travelDetails.longTravelWindow}</span>
                      </div>
                      <div className="bg-white p-2.5 rounded border border-sky-200 space-y-0.5">
                        <strong className="text-sky-950 block">Auspicious Travel Directions:</strong>
                        <span className="text-stone-700">{obs.travelDetails.auspiciousDirections}</span>
                      </div>
                    </div>

                    <div className="bg-white p-2.5 rounded border border-sky-200 space-y-1">
                      <div>
                        <strong className="text-rose-900 font-bold">⚠️ Disha Shool Caution:</strong>{' '}
                        <span className="text-stone-700">{obs.travelDetails.dishaShoolCaution}</span>
                      </div>
                      <div>
                        <strong className="text-emerald-900 font-bold">🛡️ Travel Safety Vedic Upay:</strong>{' '}
                        <span className="text-stone-700">{obs.travelDetails.travelSafetyUpay}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* =====================================================================
                    SPECIALIZED EXTENSION: VEHICLES & CONVEYANCES (VAHANA SUKH)
                    ===================================================================== */}
                {obs.vehicleDetails && (
                  <div className="bg-teal-50/60 rounded-lg border border-teal-200 p-3 space-y-2.5 text-[12.5px]">
                    <div className="flex items-center justify-between border-b border-teal-200 pb-1">
                      <span className="font-bold text-teal-950 flex items-center space-x-1.5 font-vedic text-[13.5px] uppercase">
                        <Car className="w-4 h-4 text-teal-700" />
                        <span>Vehicles &amp; Conveyances (Vahana Sukh) Analysis</span>
                      </span>
                      <span className="text-[11px] font-bold bg-teal-100 text-teal-900 px-2 py-0.5 rounded border border-teal-300">
                        Purchase Probability: {obs.vehicleDetails.purchaseProbability}%
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="bg-white p-2.5 rounded border border-teal-200 space-y-0.5">
                        <strong className="text-teal-950 block">Auspicious Purchase Window:</strong>
                        <span className="text-stone-700">{obs.vehicleDetails.favorableWindow}</span>
                      </div>
                      <div className="bg-white p-2.5 rounded border border-teal-200 space-y-0.5">
                        <strong className="text-teal-950 block">Lucky Vehicle Colors:</strong>
                        <span className="text-stone-700">{obs.vehicleDetails.auspiciousColors.join(', ')}</span>
                      </div>
                      <div className="bg-white p-2.5 rounded border border-teal-200 space-y-0.5">
                        <strong className="text-teal-950 block">Registration Numerology:</strong>
                        <span className="text-stone-700">{obs.vehicleDetails.numberNumerologyLuckySum}</span>
                      </div>
                    </div>

                    <div className="bg-white p-2.5 rounded border border-teal-200 space-y-0.5">
                      <strong className="text-teal-950 block">Vehicle Consecration Upay &amp; Safety:</strong>
                      <span className="text-stone-700">{obs.vehicleDetails.consecrationRemedy}</span>
                    </div>
                  </div>
                )}

                {/* =====================================================================
                    SPECIALIZED EXTENSION: MENTAL WELLBEING & EMOTIONAL POISE
                    ===================================================================== */}
                {obs.mentalDetails && (
                  <div className="bg-purple-50/60 rounded-lg border border-purple-200 p-3 space-y-2.5 text-[12.5px]">
                    <div className="flex items-center justify-between border-b border-purple-200 pb-1">
                      <span className="font-bold text-purple-950 flex items-center space-x-1.5 font-vedic text-[13.5px] uppercase">
                        <Brain className="w-4 h-4 text-purple-700" />
                        <span>Mental Wellbeing, Emotional Poise &amp; Lunar Cycles</span>
                      </span>
                      <span className="text-[11px] font-bold bg-purple-100 text-purple-900 px-2 py-0.5 rounded border border-purple-300">
                        Manas Resilience Index: {obs.mentalDetails.manasIndex}%
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="bg-white p-2.5 rounded border border-purple-200 space-y-0.5">
                        <strong className="text-purple-950 block">Sleep Cycle &amp; Circadian Protocol:</strong>
                        <span className="text-stone-700">{obs.mentalDetails.sleepCycleRecommendation}</span>
                      </div>
                      <div className="bg-white p-2.5 rounded border border-purple-200 space-y-0.5">
                        <strong className="text-purple-950 block">Lunar Phase Modulation:</strong>
                        <span className="text-stone-700">{obs.mentalDetails.lunarPhaseImpact}</span>
                      </div>
                    </div>

                    <div className="bg-white p-2.5 rounded border border-purple-200 space-y-1">
                      <div>
                        <strong className="text-purple-950 font-bold">🧘 Pranayama &amp; Meditation Sadhana:</strong>{' '}
                        <span className="text-stone-700">{obs.mentalDetails.pranayamaMeditationGuidance}</span>
                      </div>
                      <div>
                        <strong className="text-purple-950 font-bold">🕊️ Vedic Mental Peace Upay:</strong>{' '}
                        <span className="text-stone-700">{obs.mentalDetails.peaceRemedy}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* =====================================================================
                    SPECIALIZED EXTENSION: SPIRITUAL GUIDANCE & SADHANA
                    ===================================================================== */}
                {obs.spiritualDetails && (
                  <div className="bg-amber-50/70 rounded-lg border border-amber-300 p-3 space-y-2.5 text-[12.5px]">
                    <div className="flex items-center justify-between border-b border-amber-200 pb-1">
                      <span className="font-bold text-amber-950 flex items-center space-x-1.5 font-vedic text-[13.5px] uppercase">
                        <Sparkles className="w-4 h-4 text-amber-800" />
                        <span>Spiritual Guidance, Ishta Devata &amp; Karmic Sadhana</span>
                      </span>
                      <span className="text-[11px] font-bold bg-amber-100 text-amber-950 px-2 py-0.5 rounded border border-amber-300">
                        9th &amp; 12th Bhava Atma Sadhana
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="bg-white p-2.5 rounded border border-amber-200 space-y-0.5">
                        <strong className="text-amber-950 block">Ishta Devata Alignment:</strong>
                        <span className="text-stone-700">{obs.spiritualDetails.ishtaDevata}</span>
                      </div>
                      <div className="bg-white p-2.5 rounded border border-amber-200 space-y-0.5">
                        <strong className="text-amber-950 block">Primary Dharma Path:</strong>
                        <span className="text-stone-700">{obs.spiritualDetails.dharmaPath}</span>
                      </div>
                      <div className="bg-white p-2.5 rounded border border-amber-200 space-y-0.5">
                        <strong className="text-amber-950 block">Optimal Sadhana Window:</strong>
                        <span className="text-stone-700">{obs.spiritualDetails.dailySadhanaWindow}</span>
                      </div>
                    </div>

                    <div className="bg-white p-2.5 rounded border border-amber-200 space-y-1">
                      <div>
                        <strong className="text-amber-950 font-bold">🕉️ Karmic Purification Mantra:</strong>{' '}
                        <span className="text-stone-700">{obs.spiritualDetails.karmicPurificationMantra}</span>
                      </div>
                      <div>
                        <strong className="text-amber-950 font-bold">🌾 Charitable Seva Protocol:</strong>{' '}
                        <span className="text-stone-700">{obs.spiritualDetails.charitableSevaPrescription}</span>
                      </div>
                      <div>
                        <strong className="text-amber-950 font-bold">📜 Svadhyaya (Scriptural Study):</strong>{' '}
                        <span className="text-stone-700">{obs.spiritualDetails.scripturalStudyFocus}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* =====================================================================
                    ALL 3 PILLARS DISPLAYED SEQUENTIALLY & COMPREHENSIVELY (NO FILTER BAR)
                    ===================================================================== */}
                <div className="space-y-3.5 pt-1">
                  {/* PILLAR 1: CURRENT SITUATION, ACTIVE CHALLENGES & PAIRED DIRECT REMEDIES */}
                  <div className="bg-rose-50/50 rounded-lg border border-rose-200/80 p-3 space-y-2">
                    <div className="flex items-center space-x-1.5 text-rose-950 font-bold text-[13px]">
                      <ShieldAlert className="w-4 h-4 text-rose-700 shrink-0" />
                      <span className="uppercase tracking-wider font-vedic text-[12px]">
                        1. Current Situation &amp; Active Challenges:
                      </span>
                      <span className="font-semibold text-rose-900 text-[12px] truncate">
                        ({obs.currentSituation.headline})
                      </span>
                    </div>
                    <p className="text-[13px] text-stone-700 leading-snug">
                      {obs.currentSituation.description}
                    </p>

                    {/* Specific Problems Paired with Direct Remedies */}
                    <div className="space-y-2 pt-1">
                      <span className="text-[11.5px] font-bold text-rose-900 block uppercase tracking-wide">
                        Active Challenges &amp; Paired Direct Remedies:
                      </span>
                      <div className="space-y-2">
                        {obs.currentSituation.specificProblems.map((probItem, idx) => (
                          <div
                            key={idx}
                            className="bg-white/90 rounded border border-rose-200/90 p-2.5 space-y-1.5 text-[12.5px] shadow-3xs"
                          >
                            <div className="flex items-start space-x-2 text-stone-900">
                              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                              <span className="font-semibold leading-tight">{probItem.problem}</span>
                            </div>
                            <div className="flex items-start space-x-2 bg-emerald-50/80 border border-emerald-200/80 rounded px-2.5 py-1 text-emerald-950 text-[12px] ml-5">
                              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                              <span className="leading-tight">
                                <strong>Direct Remedy:</strong> {probItem.remedy}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* PILLAR 2: FUTURE GOOD & BAD EFFECTS (WITH PAIRED MITIGATION REMEDIES) */}
                  <div className="bg-amber-50/50 rounded-lg border border-amber-200/80 p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-1 text-amber-950 font-bold text-[13px]">
                      <div className="flex items-center space-x-1.5">
                        <Compass className="w-4 h-4 text-amber-800 shrink-0" />
                        <span className="uppercase tracking-wider font-vedic text-[12px]">
                          2. Future Good &amp; Bad Effects:
                        </span>
                      </div>
                      <span className="text-[11px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded border border-amber-300">
                        {obs.futureEffects.timelineForecast}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[12.5px]">
                      {/* Good Effects */}
                      <div className="bg-white rounded p-2.5 border border-emerald-200/90 space-y-1.5">
                        <span className="text-[11.5px] font-bold text-emerald-950 flex items-center space-x-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Auspicious Future Effects (Good):</span>
                        </span>
                        <ul className="space-y-1.5 text-stone-800">
                          {obs.futureEffects.goodEffects.map((good, idx) => (
                            <li key={idx} className="flex items-start space-x-1.5">
                              <span className="text-emerald-700 font-bold">•</span>
                              <span className="leading-tight">{good}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Bad / Challenging Effects with Paired Mitigation */}
                      <div className="bg-white rounded p-2.5 border border-rose-200/90 space-y-1.5">
                        <span className="text-[11.5px] font-bold text-rose-950 flex items-center space-x-1.5">
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                          <span>Vulnerabilities &amp; Challenges (With Remedial Shield):</span>
                        </span>
                        <div className="space-y-2 text-stone-800">
                          {obs.futureEffects.badEffects.map((badItem, idx) => (
                            <div key={idx} className="space-y-1 border-b border-rose-100 last:border-b-0 pb-1.5 last:pb-0">
                              <div className="flex items-start space-x-1.5">
                                <span className="text-rose-700 font-bold">•</span>
                                <span className="leading-tight font-medium">{badItem.effect}</span>
                              </div>
                              <div className="text-[11.5px] text-emerald-950 bg-emerald-50/80 rounded px-2 py-0.5 border border-emerald-200 ml-3">
                                <strong>Mitigation Upay:</strong> {badItem.remedy}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* PILLAR 3: SUGGESTIONS, GUIDANCE & PRECAUTIONS (WITH CLASSICAL VEDIC UPAY) */}
                  <div className="bg-emerald-50/50 rounded-lg border border-emerald-200/80 p-3 space-y-2.5">
                    <div className="flex items-center space-x-1.5 text-emerald-950 font-bold text-[13px]">
                      <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span className="uppercase tracking-wider font-vedic text-[12px]">
                        3. Actionable Suggestions, Guidance &amp; Precautions:
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[12.5px]">
                      {/* Actionable Guidance */}
                      <div className="bg-white rounded p-2.5 border border-emerald-200/90 space-y-1.5">
                        <span className="text-[11.5px] font-bold text-emerald-950 block">
                          💡 Strategic Actionable Counsel:
                        </span>
                        <ul className="space-y-1.5 text-stone-800">
                          {obs.guidanceAndPrecautions.actionableGuidance.map((g, idx) => (
                            <li key={idx} className="flex items-start space-x-1.5">
                              <span className="text-emerald-700 font-bold">✓</span>
                              <span className="leading-tight">{g}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Critical Precautions */}
                      <div className="bg-white rounded p-2.5 border border-amber-200/90 space-y-1.5">
                        <span className="text-[11.5px] font-bold text-amber-950 block">
                          ⚠️ Critical Precautions &amp; Red Lines:
                        </span>
                        <ul className="space-y-1.5 text-stone-800">
                          {obs.guidanceAndPrecautions.precautions.map((p, idx) => (
                            <li key={idx} className="flex items-start space-x-1.5">
                              <span className="text-amber-700 font-bold">✕</span>
                              <span className="leading-tight">{p}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Classical Vedic Upay Remedy Box */}
                    <div className="bg-white p-2.5 rounded border border-amber-300 text-[12.5px] flex items-start space-x-2">
                      <Flame className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-amber-950 font-vedic">Classical Vedic Upay:</strong>{' '}
                        <span className="text-stone-800">{obs.guidanceAndPrecautions.vedicUpay}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

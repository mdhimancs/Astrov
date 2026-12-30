import React, { useState, useMemo } from 'react';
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
  shortLabel: string;
  sanskritTitle: string;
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
  natalLagnaRasi,
  natalMoonRasi,
}: VedicReadingsObservationsProps) {
  const [selectedDomain, setSelectedDomain] = useState<ObservationDomainKey>('family');

  const lagnaRasiObj = VEDIC_RASIS[natalLagnaRasi - 1] || VEDIC_RASIS[0];
  const moonRasiObj = VEDIC_RASIS[natalMoonRasi - 1] || VEDIC_RASIS[0];

  const observationsData: DomainObservation[] = useMemo(() => {
    return [
      {
        id: 'family',
        label: 'Family Dynamics',
        shortLabel: 'Family',
        sanskritTitle: 'Kutumba Sambandha',
        governingBhavas: '2nd House (Speech/Treasury) & 4th House (Domestic Bliss)',
        karakaGrahas: 'Guru (Wisdom) & Chandra (Emotional Bond)',
        currentSituation: {
          headline: 'Domestic Responsibilities & Emotional Balance',
          description: `With Lagna in ${lagnaRasiObj.sanskritName} and Moon in ${moonRasiObj.sanskritName}, the 2nd and 4th Bhavas show strong commitment to family well-being, with occasional communication gaps with close relatives when work stress runs high.`,
          specificProblems: [
            {
              problem: 'Minor conversational friction with spouse caused by misinterpreted tones after stressful workdays',
              remedy: 'Take a 15-minute transition pause after work; sip warm cardamom water and gift white fragrant flowers on Fridays.',
            },
            {
              problem: 'Divergent perspectives with elders on long-term family investments',
              remedy: 'Present proposals in structured written form rather than verbal debates; offer respect on Sunday mornings.',
            },
            {
              problem: 'Emotional fatigue from acting as mediator between elders and children',
              remedy: 'Delegate household logistics clearly; chant "Om Namo Bhagavate Vasudevaya" 11 times at dusk.',
            },
          ],
          severity: 'Moderate',
        },
        futureEffects: {
          goodEffects: [
            'Approaching Jupiter trine brings joyful family celebrations and warmer mutual understanding',
            'Health of elder family members stabilizes with steady domestic support',
            'Shared family asset growth improves long-term security for children',
          ],
          badEffects: [
            {
              effect: 'Temporary arguments over household boundaries during Mars transit periods',
              remedy: 'Keep a silver vessel with water in the Northeast room and avoid property debates on Tuesdays and Saturdays.',
            },
            {
              effect: 'Periodic concern over children needing clearer study routines',
              remedy: 'Encourage calm evening study structure and offer yellow sweets or fruits on Thursdays.',
            },
          ],
          timelineForecast: '6-Month Outlook: Progressive domestic harmony peaking in Q3/Q4.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Institute a weekly family meal free from phones or work talk',
            'Pause for 10 seconds before responding to tense questions from elders',
            'Acknowledge family contributions openly rather than focusing only on pending chores',
          ],
          precautions: [
            'Avoid contentious money discussions at dinner or late at night',
            'Do not take unilateral sides in disputes between family members',
          ],
          vedicUpay: 'Light a cow-ghee lamp in the Northeast corner at dusk and chant "Om Namo Bhagavate Vasudevaya" 11 times.',
        },
      },
      {
        id: 'relatives',
        label: 'Kinship, Workplace & Community',
        shortLabel: 'Kinship & Work',
        sanskritTitle: 'Bandhu, Jnati & Samaj',
        governingBhavas: '3rd (Peers/Neighbours), 6th (Juniors), 10th (Seniors), 11th (Society)',
        karakaGrahas: 'Mangal, Budha, Surya & Shani',
        currentSituation: {
          headline: 'Harmonizing Workplace Hierarchies, Neighbours & Relatives',
          description: `The 3rd, 6th, and 10th houses govern workplace seniors, juniors, neighbours, and extended kinship. Polite diplomacy works best while unspoken comparisons surface among distant peers.`,
          specificProblems: [
            {
              problem: 'Unsolicited advice regarding career or lifestyle choices from seniors or distant relatives',
              remedy: 'Acknowledge feedback politely without feeling compelled to debate private decisions.',
            },
            {
              problem: 'Minor boundary friction with neighbours over parking, noise, or shared upkeep',
              remedy: 'Maintain cordial greetings and share festive sweets on major holidays to keep relations warm.',
            },
            {
              problem: 'Expectations of unreciprocated financial favors from peers or distant acquaintances',
              remedy: 'Keep firm boundaries and explain clearly that capital is committed to long-term trusts.',
            },
            {
              problem: 'Delegation bottlenecks with juniors and helpers needing clearer instructions',
              remedy: 'Provide written checklist workflows and ensure prompt appreciation or bonuses on Saturdays.',
            },
          ],
          severity: 'Manageable',
        },
        futureEffects: {
          goodEffects: [
            'Favorable Mercury transit clears past misunderstandings with maternal relatives',
            'Better rapport with workplace seniors brings trust and project sponsorship',
            'Clearer collaboration with juniors eases daily operational workload',
          ],
          badEffects: [
            {
              effect: 'Subtle workplace politics during Mars-Saturn square transits',
              remedy: 'Keep formal email records for shared deliverables.',
            },
            {
              effect: 'Risk of disappointment from unsecured personal loans to acquaintances',
              remedy: 'Never lend large unsecured sums; offer only a modest gift if inclined to help.',
            },
          ],
          timelineForecast: '9-Month Outlook: Guarded cordiality advised; stronger unity around festive cycles.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Share structured agendas when presenting proposals to seniors',
            'Treat juniors and domestic helpers with consistent dignity and fair pay',
            'Keep private financial numbers confidential from neighbours and casual acquaintances',
          ],
          precautions: [
            'Never lend capital to acquaintances without formal written terms',
            'Avoid venting work or kinship grievances in group chats',
          ],
          vedicUpay: 'Feed soaked green moong or fresh grass to cows on Wednesdays to ease Budha-related kinship friction.',
        },
        kinshipRoles: [
          {
            roleName: 'Spouse',
            category: 'Spouse',
            gender: 'Female',
            karakaGraha: 'Shukra & 7th Lord',
            governingBhava: '7th House',
            dynamicsReading: 'Core pillar of domestic stability; shared planning thrives on unhurried conversation and mutual appreciation.',
            actionableAdvice: 'Listen thoughtfully without jumping immediately to problem-solving.',
          },
          {
            roleName: 'Children',
            category: 'Kids',
            gender: 'Mixed',
            karakaGraha: 'Guru & 5th Lord',
            governingBhava: '5th House',
            dynamicsReading: 'Strong intellectual and creative drive; balanced encouragement builds confidence.',
            actionableAdvice: 'Celebrate consistent effort over perfection.',
          },
          {
            roleName: 'Workplace Seniors',
            category: 'Office',
            gender: 'Mixed',
            karakaGraha: 'Surya & 10th Lord',
            governingBhava: '10th & 9th Houses',
            dynamicsReading: 'Authority figures value concise, data-backed updates and calm integrity.',
            actionableAdvice: 'Bring solutions alongside risks when updating leadership.',
          },
          {
            roleName: 'Workplace Peers',
            category: 'Office',
            gender: 'Mixed',
            karakaGraha: 'Budha & 3rd Lord',
            governingBhava: '3rd House',
            dynamicsReading: 'Collaborative when roles are clearly documented; avoid unnecessary comparison during appraisals.',
            actionableAdvice: 'Document shared milestones transparently.',
          },
          {
            roleName: 'Juniors & Helpers',
            category: 'Office',
            gender: 'Mixed',
            karakaGraha: 'Shani & 6th Lord',
            governingBhava: '6th House',
            dynamicsReading: 'Respond strongly to respectful leadership and fair, timely recognition.',
            actionableAdvice: 'Give clear written instructions and avoid public criticism.',
          },
          {
            roleName: 'Neighbours',
            category: 'Neighbours',
            gender: 'Mixed',
            karakaGraha: 'Budha & 3rd House',
            governingBhava: '3rd House',
            dynamicsReading: 'Cordial day-to-day relations; keep private travel or renovation plans understated.',
            actionableAdvice: 'Maintain friendly greetings and participate politely in society meetings.',
          },
          {
            roleName: 'Community Network',
            category: 'Society',
            gender: 'Mixed',
            karakaGraha: 'Guru & Rahu',
            governingBhava: '11th House',
            dynamicsReading: 'Steady respect through educational or charitable participation.',
            actionableAdvice: 'Share practical skills in local cultural or civic initiatives.',
          },
          {
            roleName: 'Maternal Kin',
            category: 'Kinship',
            gender: 'Mixed',
            karakaGraha: 'Budha & 6th House',
            governingBhava: '6th House',
            dynamicsReading: 'Historical goodwill stays intact when financial boundaries remain clean.',
            actionableAdvice: 'Keep festival connections warm.',
          },
          {
            roleName: 'Paternal Kin',
            category: 'Kinship',
            gender: 'Mixed',
            karakaGraha: 'Surya & 9th/11th Houses',
            governingBhava: '9th & 11th Houses',
            dynamicsReading: 'Respectful deference to elders strengthens ancestral grounding.',
            actionableAdvice: 'Stay attentive to shared family milestones.',
          },
        ],
      },
      {
        id: 'home',
        label: 'Home, Real Estate & Property',
        shortLabel: 'Property',
        sanskritTitle: 'Bhoomi & Sampatti',
        governingBhavas: '4th House (Bhoomi/Sukha), 11th (Gains), 6th/8th (Disputes)',
        karakaGrahas: 'Mangal (Land), Shukra (Home Comforts), Shani (Old Assets)',
        currentSituation: {
          headline: 'Favorable Acquisition Potential with Title Due Diligence',
          description: `The 4th house and Mangal indicate solid property building energy. Opportunities to buy a residence or sell an older holding are active, provided paperwork and boundary checks are thoroughly completed.`,
          specificProblems: [
            {
              problem: 'Indecision between ready-to-move apartment and independent construction',
              remedy: 'Check square/rectangular layout proportions, natural light, and site feel during morning visits.',
            },
            {
              problem: 'Slow negotiation tempo when liquidating older property holdings',
              remedy: 'Keep the property clean, bright, and decluttered in the Northeast zone before buyer visits.',
            },
            {
              problem: 'Accumulated clutter slowing household harmony',
              remedy: 'Clear unused items from the Northeast corner and refresh with rock salt weekly.',
            },
          ],
          severity: 'Noticeable',
        },
        futureEffects: {
          goodEffects: [
            'Strong window for property purchase (78% probability) over the next 8–14 months',
            'Favorable buyer liquidity (74% probability) for clean-title assets',
            'Low dispute risk (22%) when titles are verified and deeds signed in Shukla Paksha',
          ],
          badEffects: [
            {
              effect: 'Permit or contractor delays if renovations start during Mars or Mercury retrograde',
              remedy: 'Schedule construction milestones on Thursdays or Mondays with clear written timelines.',
            },
            {
              effect: 'Boundary friction with co-owners if agreements remain informal',
              remedy: 'Record notarized boundary surveys and store certified duplicate deeds.',
            },
          ],
          timelineForecast: '12-Month Outlook: Prime acquisition and home upgrade window in 3–6 months.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Run a full 30-year title search and verify encumbrance records through an independent attorney',
            'Keep the Northeast zone clean and bright and the master bedroom in the Southwest',
            'Negotiate sale pricing during stable Moon phases',
          ],
          precautions: [
            'Never sign registry deeds during Rahu Kaal or rushed timelines',
            'Avoid irregularly shaped plots without proper assessment',
          ],
          vedicUpay: 'Perform Bhoomi Pujan, offer red flowers and jaggery on Tuesdays, and recite Rinmochaka Mangala Stotram.',
        },
        propertyDetails: {
          purchaseProbability: 78,
          saleProbability: 74,
          disputeRisk: 22,
          favorablePurchaseMonths: '04/2026 – 07/2026 & 10/2026 – 12/2026',
          favorableSaleMonths: '02/2026 – 05/2026 & 09/2026 – 11/2026',
          purchaseRemedies: [
            'Offer jaggery and red flowers to Lord Hanuman on 7 consecutive Tuesdays.',
            'Schedule registry on Tuesday or Thursday during Shukla Paksha under auspicious Nakshatras.',
            'Share sweets with workers and masons upon completion.',
          ],
          saleRemedies: [
            'Keep the property air-circulated, well-lit, and spotless before showings.',
            'Chant Bhoomi Suktam calmly prior to buyer negotiations.',
          ],
          disputePrecautions: [
            'Verify all municipal approvals, sanctioned plans, and clearances in writing.',
            'Avoid informal co-ownership agreements without clear exit clauses.',
            'Ensure physical boundary markers match digital survey records.',
          ],
          disputeRemedy: 'Recite Rinmochaka Mangala Stotram on Tuesdays and feed wheat rotis to cows.',
        },
      },
      {
        id: 'health',
        label: 'Health & Anatomical Vitality',
        shortLabel: 'Health',
        sanskritTitle: 'Tanu & Arogya',
        governingBhavas: '1st House (Constitution) & 6th House (Immunity)',
        karakaGrahas: 'Surya (Vitality), Chandra (Fluids), Mangal (Blood/Marrow)',
        currentSituation: {
          headline: 'Good Baseline Stamina with Gastro-Spinal & Screen Fatigue Sensitivity',
          description: `Baseline endurance is resilient, though prolonged screen hours and irregular meal timings stress digestion, neck posture, and joints.`,
          specificProblems: [
            {
              problem: 'Digestive acidity, reflux, and post-lunch sluggishness',
              remedy: 'Drink warm cumin-coriander-fennel water in the morning and avoid heavy late dinners.',
            },
            {
              problem: 'Neck and shoulder stiffness from extended monitor work',
              remedy: 'Keep screens at eye level and do 3 minutes of gentle neck stretches every 90 minutes.',
            },
            {
              problem: 'Morning knee and lower-back stiffness',
              remedy: 'Drink warm turmeric milk occasionally, massage joints with warm sesame oil, and stretch calves.',
            },
          ],
          severity: 'Moderate',
        },
        futureEffects: {
          goodEffects: [
            'Strong immunity rebound with regular morning sunlight and walking',
            'Improved sleep quality through fixed evening wind-down hours',
            'Steady muscular and cardiovascular tone',
          ],
          badEffects: [
            {
              effect: 'Mild seasonal allergy or sinus sensitivity during weather shifts',
              remedy: 'Use warm steam inhalation and ginger-tulsi tea during seasonal transitions.',
            },
            {
              effect: 'Mild dehydration or uric-acid buildup during busy travel weeks',
              remedy: 'Drink 2.5–3 liters of plain water daily.',
            },
          ],
          timelineForecast: '6-Month Outlook: Steady recuperation, peaking in spring and autumn.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Do 20 minutes of morning Surya Namaskar or brisk walking outdoors',
            'Finish dinner before 8:00 PM',
            'Maintain biannual preventive lipid and liver checkups',
          ],
          precautions: [
            'Avoid ice-cold drinks alongside heavy meals',
            'Warm up joints thoroughly before heavy lifting',
          ],
          vedicUpay: 'Offer morning water from a copper vessel to the rising Sun while reciting Aditya Hridaya Stotram.',
        },
        healthDetails: {
          ayurvedicPrakritiConstituent: 'Pitta-Vata composite: warm digestive Pitta and dry Vata in joints.',
          recommendedDinacharya: 'Wake 6:00 AM, warm water, 20 min movement, main meal midday, light dinner before 8:00 PM, screens off by 10:00 PM.',
          preventiveDiagnosticFocus: 'Lipid profile, liver function, spinal ergonomics, and hydration balance.',
          vulnerabilityZones: [
            {
              anatomicalArea: 'Digestive Tract & Stomach',
              vulnerableOrgans: 'Stomach, liver bile ducts, pancreas',
              governingGrahaBhava: 'Surya & 6th Bhava',
              riskSeverity: 'High Vulnerability',
              manifestingSymptoms: 'Acid reflux, stress bloating, post-lunch heaviness.',
              pairedRemedy: 'Warm herbal cumin tea and early light dinners.',
            },
            {
              anatomicalArea: 'Knees & Lumbar Spine',
              vulnerableOrgans: 'Knee cartilage, L4–L5 spine',
              governingGrahaBhava: 'Shani & Mangal',
              riskSeverity: 'Moderate Sensitivity',
              manifestingSymptoms: 'Morning joint stiffness from long sitting.',
              pairedRemedy: 'Warm sesame oil massage and regular hamstring stretches.',
            },
            {
              anatomicalArea: 'Cervical Neck & Eyes',
              vulnerableOrgans: 'C3–C7 vertebrae, trapezius, eye strain',
              governingGrahaBhava: 'Budha & Rahu',
              riskSeverity: 'Moderate Sensitivity',
              manifestingSymptoms: 'Tension headaches, tight shoulders, screen fatigue.',
              pairedRemedy: 'Ergonomic monitor height and hourly micro-breaks.',
            },
            {
              anatomicalArea: 'Kidneys & Fluids',
              vulnerableOrgans: 'Renal balance, adrenals',
              governingGrahaBhava: 'Shukra & Chandra',
              riskSeverity: 'Mild Strain',
              manifestingSymptoms: 'Travel dehydration and eye puffiness when overtired.',
              pairedRemedy: 'Steady daily water intake and cooling pranayama.',
            },
            {
              anatomicalArea: 'Respiratory & Sinuses',
              vulnerableOrgans: 'Sinuses, throat, bronchi',
              governingGrahaBhava: 'Budha & Chandra',
              riskSeverity: 'Mild Strain',
              manifestingSymptoms: 'Seasonal congestion and throat dryness.',
              pairedRemedy: 'Herbal steam and warm liquids instead of iced drinks.',
            },
          ],
        },
      },
      {
        id: 'wealth',
        label: 'Wealth & Capital Strategy',
        shortLabel: 'Wealth',
        sanskritTitle: 'Dhana & Sampatti',
        governingBhavas: '2nd (Treasury), 9th (Fortune), 11th (Gains)',
        karakaGrahas: 'Guru, Shukra & Budha',
        currentSituation: {
          headline: 'Strong Earning Capacity Requiring Structured Retention',
          description: `Links across the 2nd, 9th, and 11th houses give healthy income velocity, though lifestyle creep and idle cash can slow compounding.`,
          specificProblems: [
            {
              problem: 'Delayed corporate receivables causing short-term cash timing gaps',
              remedy: 'Use milestone invoicing with upfront retainers and clear payment dates.',
            },
            {
              problem: 'Discretionary upgrades reducing monthly savings rate',
              remedy: 'Automate monthly transfers to core long-term funds on the 1st of each month.',
            },
            {
              problem: 'Temptation toward short-term speculative trading or unverified deals',
              remedy: 'Apply a mandatory 14-day cooling-off rule before committing capital to unlisted ideas.',
            },
          ],
          severity: 'Noticeable',
        },
        futureEffects: {
          goodEffects: [
            'Strong compounding via primary career equity, real estate, and bonuses',
            'Paydown of older liabilities and stronger emergency liquidity reserves',
            'Peak income realization windows in Q2 and Q4',
          ],
          badEffects: [
            {
              effect: 'Tax inefficiencies if personal and business bookkeeping mix',
              remedy: 'Schedule quarterly CPA reviews and keep clean separation of accounts.',
            },
            {
              effect: 'Budget overruns on property or vehicle maintenance without fixed quotes',
              remedy: 'Require written fixed-price estimates with milestone sign-offs.',
            },
          ],
          timelineForecast: '12-Month Outlook: Strong fiscal compounding in Q2 and Q4.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Allocate 50% to core long-term assets, 30% to skill/business growth, and 20% liquid reserve',
            'Store important deeds and family valuables securely facing North',
            'Recite Sri Suktam on Friday mornings',
          ],
          precautions: [
            'Avoid intraday leverage, options speculation, or unvetted tokens',
            'Never lend significant cash informally without registered terms',
          ],
          vedicUpay: 'Recite Sri Suktam or Kanakadhara Stotram on Fridays.',
        },
        wealthStrategy: {
          highlyBeneficialLongTerm: [
            {
              domain: 'Prime Real Estate & Commercial Land',
              wealthMechanism: 'Long-term inflation-hedged appreciation and steady lease cash flow.',
              wealthMultiplierRemedy: 'Verify 30-year title and execute deeds during Shukla Paksha Thursdays.',
            },
            {
              domain: 'Sovereign Gold & Physical Reserves',
              wealthMechanism: 'Uncorrelated store of value during macro downturns.',
              wealthMultiplierRemedy: 'Accumulate gradually on auspicious Thursdays or festive cycles.',
            },
            {
              domain: 'Broad-Market Quality Equities',
              wealthMechanism: 'Automated systematic investing in profitable, durable businesses.',
              wealthMultiplierRemedy: 'Automate monthly SIPs and ignore short-term market noise.',
            },
          ],
          areasToBePursued: [
            {
              sector: 'Specialized Consulting & Strategy Advisory',
              strategicAdvantage: 'High gross margins, strong cash velocity, zero inventory risk.',
              executionRemedy: 'Price on business value delivered and invoice systematically.',
            },
            {
              sector: 'Cash-Flowing Logistics / Warehouse Hubs',
              strategicAdvantage: 'Steady rental yields with long-term institutional tenants.',
              executionRemedy: 'Verify 100% municipal clearances prior to capital deployment.',
            },
            {
              sector: 'High-Credit Fixed Income & Dividend Portfolios',
              strategicAdvantage: 'Predictable quarterly cash flow covering household baseline needs.',
              executionRemedy: 'Review allocation annually with a fiduciary advisor.',
            },
          ],
          highlyAvoidedAreas: [
            {
              area: 'Speculative Intraday & F&O Leverage Trading',
              downsideRisk: 'Fast capital erosion and unnecessary mental stress.',
              capitalPreservationRemedy: 'Disable speculative derivatives permissions permanently.',
            },
            {
              area: 'Unsecured Personal Loans to Acquaintances',
              downsideRisk: 'High default risk paired with awkward relationship strain.',
              capitalPreservationRemedy: 'Keep investments strictly inside formal institutions.',
            },
            {
              area: 'Debt-Financed Depreciating Luxury Purchases',
              downsideRisk: 'Immediate depreciation paired with interest drag.',
              capitalPreservationRemedy: 'Wait 30 days on major luxury purchases.',
            },
          ],
        },
      },
      {
        id: 'education',
        label: 'Education, Intellect & Career Skills',
        shortLabel: 'Education',
        sanskritTitle: 'Vidya & Buddhi',
        governingBhavas: '4th (Schooling), 5th (Intellect), 9th (Higher Studies)',
        karakaGrahas: 'Budha (Analysis) & Guru (Wisdom)',
        currentSituation: {
          headline: 'Sharp Analytical Speed Benefiting from Single-Track Focus',
          description: `Intellectual capacity is high, though chasing too many parallel topics can split depth and completion.`,
          specificProblems: [
            {
              problem: 'Unfinished courses or books piling up from scattered curiosity',
              remedy: 'Finish one accredited qualification completely before starting the next.',
            },
            {
              problem: 'Periodic self-doubt despite deep practical competence',
              remedy: 'Maintain a concise log of solved problems and outcomes.',
            },
            {
              problem: 'Choosing between theoretical prestige vs. practical skills',
              remedy: 'Prioritize applied credentials with direct real-world leverage.',
            },
          ],
          severity: 'Moderate',
        },
        futureEffects: {
          goodEffects: [
            'Strong examination, interview, and publishing breakthroughs',
            'Sharp retention and clear executive articulation',
            'Recognition as a trusted domain authority',
          ],
          badEffects: [
            {
              effect: 'Mental fatigue from late-night studying',
              remedy: 'Shift deep learning to calm morning hours (5:30–7:30 AM).',
            },
            {
              effect: 'Impatience when peers take longer to grasp complex points',
              remedy: 'Explain ideas using clear everyday examples.',
            },
          ],
          timelineForecast: '9-Month Outlook: Peak study and credential velocity during morning focus blocks.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Keep study workspace clean and well-lit facing East or North',
            'Use focused 45-minute study blocks with short screen-free breaks',
            'Complete one core skill track end-to-end before pivoting',
          ],
          precautions: [
            'Avoid switching study plans right before exams or interviews',
            'Avoid studying while reclining in bed',
          ],
          vedicUpay: 'Recite Saraswati Gayatri Mantra 7 times before morning study.',
        },
        educationStrategy: {
          areasToStop: [
            {
              field: 'Rote Theoretical Certifications Without Application',
              reason: 'High effort with minimal practical career return.',
              gracefulExitRemedy: 'Pivot toward portfolio-backed applied credentials.',
            },
            {
              field: 'Manual Repetitive Back-Office Tasks',
              reason: 'Consumes deep focus better used for architecture and strategy.',
              gracefulExitRemedy: 'Delegate or automate routine data compilation.',
            },
            {
              field: 'Fragmented Micro-Course Hopping',
              reason: 'Scatters attention without yielding deep mastery.',
              gracefulExitRemedy: 'Commit to one major subject per 6-month cycle.',
            },
          ],
          areasToStart: [
            {
              field: 'Applied Systems Architecture & Data Modeling',
              rationale: 'Strong match for analytical Budha-Guru strengths and market demand.',
              accelerationRemedy: 'Build and ship a working project in focused morning blocks.',
            },
            {
              field: 'Financial Valuation & Corporate Structuring',
              rationale: 'Aligns intellect directly with 2nd/11th wealth houses.',
              accelerationRemedy: 'Review quarterly balance sheets and valuation case studies weekly.',
            },
            {
              field: 'Executive Negotiation & Communication',
              rationale: 'Turns deep analysis into leadership influence.',
              accelerationRemedy: 'Practice clear, concise spoken summaries before meetings.',
            },
          ],
          longTermValuable: [
            {
              field: 'Behavioral Psychology & Dharmic Ethics',
              compoundingPotential: 'Timeless decision-making judgment across market cycles.',
              masteryRemedy: 'Reflective daily reading and journaling.',
            },
            {
              field: 'Published Frameworks & Registered IP',
              compoundingPotential: 'Turns hard-earned expertise into durable reputation.',
              masteryRemedy: 'Write 500 structured words daily on your craft.',
            },
            {
              field: 'Governance & Estate Stewardship',
              compoundingPotential: 'Protects family assets across decades.',
              masteryRemedy: 'Learn fiduciary basics from senior legal mentors.',
            },
          ],
        },
      },
      {
        id: 'travel',
        label: 'Travel, Journeys & Relocation',
        shortLabel: 'Travel',
        sanskritTitle: 'Yatra & Deshatana',
        governingBhavas: '3rd (Short Trips), 9th (Pilgrimage), 12th (Overseas)',
        karakaGrahas: 'Budha, Guru, Rahu & Chandra',
        currentSituation: {
          headline: 'Frequent Short Travel with Emerging Long-Distance Opportunities',
          description: `The 3rd, 9th, and 12th Bhavas indicate frequent work commutes alongside strong windows for overseas conferences, pilgrimages, and international trips.`,
          specificProblems: [
            {
              problem: 'Schedule delays or packing oversights from rushed departures',
              remedy: 'Complete travel checklists 48 hours in advance.',
            },
            {
              problem: 'Documentation queries during international visa filings',
              remedy: 'Double-check paperwork and submit applications on Wednesday or Thursday mornings.',
            },
            {
              problem: 'Jet-lag and digestive adjustment across time zones',
              remedy: 'Eat lightly in flight and get morning daylight upon arrival.',
            },
          ],
          severity: 'Manageable',
        },
        futureEffects: {
          goodEffects: [
            'Strong foreign travel and visa clearance support (76% probability)',
            'Restorative temple or nature trips that refresh clarity',
            'Productive outstation client agreements',
          ],
          badEffects: [
            {
              effect: 'Minor baggage or booking mix-ups during Mercury retrograde',
              remedy: 'Tag bags clearly and re-confirm itineraries 24 hours ahead.',
            },
            {
              effect: 'Stomach sensitivity from unfamiliar street food on trips',
              remedy: 'Stick to sealed water and light, freshly cooked meals.',
            },
          ],
          timelineForecast: '8-Month Outlook: Best long-distance windows open in Q2 and Q4.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Carry digital backups of passports, tickets, and prescriptions',
            'Follow traditional directional mindfulness for major departures',
            'Rest briefly with calm breathing after arrival',
          ],
          precautions: [
            'Avoid starting vital long journeys during Rahu Kaal',
            'Verify credentials of visa or travel agents carefully',
          ],
          vedicUpay: 'Recite Hanuman Chalisa before major departures.',
        },
        travelDetails: {
          shortTripFrequency: 'Frequent monthly regional commutes for work and family.',
          longTravelWindow: '05/2026 – 08/2026 & 10/2026 – 12/2026',
          foreignRelocationProbability: 76,
          auspiciousDirections: 'East, Northeast, and Northwest.',
          dishaShoolCaution: 'Avoid rushing West on Sun/Fri or North on Tue/Wed without proper timing.',
          travelSafetyUpay: 'Carry a silver token and chant "Om Hang Hanumate Namah" 11 times before departing.',
        },
      },
      {
        id: 'vehicles',
        label: 'Vehicles & Conveyances',
        shortLabel: 'Vehicles',
        sanskritTitle: 'Vahana Sukha',
        governingBhavas: '4th House (Comforts) & 8th House (Hazards)',
        karakaGrahas: 'Shukra & Mangal',
        currentSituation: {
          headline: 'Supportive Upgrade Window with Routine Preventive Upkeep',
          description: `Vahana Sukha supports upgrading or acquiring reliable family transport while keeping electrical and tire checks current.`,
          specificProblems: [
            {
              problem: 'Minor sensor alerts or battery wear from heavy commutes',
              remedy: 'Keep quarterly diagnostic checks and tire pressure current.',
            },
            {
              problem: 'Choosing between EV and hybrid/combustion platforms',
              remedy: 'Match drivetrain choice to realistic highway range above 500 km.',
            },
            {
              problem: 'Urban parking scrape risks',
              remedy: 'Use covered or monitored parking lots whenever available.',
            },
          ],
          severity: 'Manageable',
        },
        futureEffects: {
          goodEffects: [
            'Strong window for reliable vehicle acquisition (75% probability)',
            'Pleasant family road trips during festive seasons',
            'Good resale value when trading existing vehicles',
          ],
          badEffects: [
            {
              effect: 'Impatience in traffic during Mars transits',
              remedy: 'Drive calmly with light music and avoid driving overtired.',
            },
            {
              effect: 'Title delays on pre-owned purchases without full history checks',
              remedy: 'Verify full service and insurance records prior to booking payments.',
            },
          ],
          timelineForecast: '6-Month Outlook: Favorable delivery windows around festive autumn and spring months.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Prefer Metallic Silver, Pearl White, Navy Blue, or Champagne tones',
            'Favorable plate sums total 1, 5, or 6',
            'Inspect brakes, fluids, and tires ahead of highway trips',
          ],
          precautions: [
            'Avoid taking vehicle delivery on Amavasya or during Rahu Kaal',
            'Avoid night speeding during bad weather',
          ],
          vedicUpay: 'Perform traditional Vahana Puja upon taking delivery.',
        },
        vehicleDetails: {
          purchaseProbability: 75,
          favorableWindow: '09/2026 – 11/2026 & 03/2027 – 05/2027',
          auspiciousColors: ['Metallic Silver', 'Pearl White', 'Royal Navy Blue', 'Charcoal Grey'],
          numberNumerologyLuckySum: 'Sum 6 (Venus), Sum 5 (Mercury), or Sum 1 (Sun)',
          breakdownRiskIndex: 'Low (18%) with regular maintenance',
          consecrationRemedy: 'Perform Vahana Puja and keep a calm mantra playing on long drives.',
        },
      },
      {
        id: 'mental_wellbeing',
        label: 'Mental Wellbeing & Inner Poise',
        shortLabel: 'Mental Poise',
        sanskritTitle: 'Manas Shanti',
        governingBhavas: 'Moon, Mercury, 4th & 5th Houses',
        karakaGrahas: 'Chandra, Budha & Guru',
        currentSituation: {
          headline: 'High Cognitive Output Needing Evening Unplugging',
          description: `With Moon in ${moonRasiObj.sanskritName}, mental intuition is strong, though late-night task planning and continuous screen alerts can tire the nervous system.`,
          specificProblems: [
            {
              problem: 'Mental over-processing before sleep affecting rest quality',
              remedy: 'Write down next-day priorities 45 minutes before bed so the mind can release them.',
            },
            {
              problem: 'Heightened emotional sensitivity near Full and New Moon days',
              remedy: 'Sip water from a silver vessel and avoid heated debates on lunar transition days.',
            },
            {
              problem: 'Screen multitasking fatigue late in the evening',
              remedy: 'Keep a 60-minute screen curfew before sleep.',
            },
          ],
          severity: 'Moderate',
        },
        futureEffects: {
          goodEffects: [
            'High Manas resilience index (82%) under supportive Jupiter aspects',
            'Restored deep sleep once evening screen habits are steady',
            'Greater calm and patience under pressure',
          ],
          badEffects: [
            {
              effect: 'Low mood if skipping outdoor movement for several days',
              remedy: 'Take a 20-minute outdoor walk in morning daylight.',
            },
            {
              effect: 'Decision fatigue from juggling too many open priorities',
              remedy: 'Limit each day to 3 non-negotiable tasks.',
            },
          ],
          timelineForecast: '3-Month Outlook: Steady nervous-system recovery with consistent bedtime habits.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Turn off screens 45 minutes before sleep',
            'Drink water stored in a clean silver tumbler',
            'Practice 10 minutes of Anulom-Vilom and 5 minutes of Bhramari each evening',
          ],
          precautions: [
            'Avoid heavy caffeine or spicy snacks after 7:00 PM',
            'Do not review work spreadsheets in bed',
          ],
          vedicUpay: 'Offer water on Mondays and chant "Om Som Somaya Namah" calmly.',
        },
        mentalDetails: {
          manasIndex: 82,
          emotionalTriggers: ['Last-minute schedule disruption', 'Visual clutter', 'Unspoken household tension'],
          sleepCycleRecommendation: '10:30 PM to 6:00 AM with head facing South or East.',
          lunarPhaseImpact: 'Shukla Paksha boosts initiative; Krishna Paksha supports rest and review.',
          pranayamaMeditationGuidance: '10 min Nadi Shodhana plus silent breath awareness.',
          peaceRemedy: 'Step away for 5 slow breaths whenever urgency spikes.',
        },
      },
      {
        id: 'spiritual_guidance',
        label: 'Spiritual Guidance & Sadhana',
        shortLabel: 'Spiritual',
        sanskritTitle: 'Dharma & Sadhana',
        governingBhavas: '9th House (Dharma) & 12th House (Moksha)',
        karakaGrahas: 'Guru, Surya & Ketu',
        currentSituation: {
          headline: 'Balancing Practical Duty with Quiet Inner Practice',
          description: `Strong 9th and 12th house indicators show a natural pull toward purpose, quiet study, and selfless service alongside worldly duties.`,
          specificProblems: [
            {
              problem: 'Maintaining daily consistency between busy mornings and meditation',
              remedy: 'Anchor a fixed 15-minute slot immediately after morning shower.',
            },
            {
              problem: 'Questioning the deeper purpose behind routine obligations',
              remedy: 'Read 2 verses of Bhagavad Gita Chapter 3 daily to align daily work with Karma Yoga.',
            },
            {
              problem: 'Finding grounded guidance free of superstition',
              remedy: 'Stick to classical primary texts and calm, ethical study.',
            },
          ],
          severity: 'Moderate',
        },
        futureEffects: {
          goodEffects: [
            'Steadier inner clarity through consistent morning Japa',
            'Dissolution of past heaviness via quiet charitable giving',
            'Deepening composure and gratitude',
          ],
          badEffects: [
            {
              effect: 'Neglecting practical duties when feeling detached',
              remedy: 'Follow King Janaka’s example: do practical work well while staying inwardly calm.',
            },
            {
              effect: 'Distraction by fear-driven predictions',
              remedy: 'Stay rooted in practical ethics and classical scripture.',
            },
          ],
          timelineForecast: 'Continuous Growth: Steady spiritual deepening over the next 12 months.',
        },
        guidanceAndPrecautions: {
          actionableGuidance: [
            'Spend 15–20 minutes daily at dawn or dusk in quiet contemplation',
            'Read 2 verses from the Bhagavad Gita daily',
            'Practice quiet charitable giving on your birth Nakshatra day monthly',
          ],
          precautions: [
            'Keep spiritual practice humble without judging family routines',
            'Let sadhana make you warmer and more patient at home',
          ],
          vedicUpay: 'Chant Gayatri Mantra calmly and offer morning water to Surya.',
        },
        spiritualDetails: {
          ishtaDevata: 'Lord Vishnu / Sri Krishna & Lord Shiva',
          dharmaPath: 'Karma Yoga paired with calm philosophical study.',
          dailySadhanaWindow: '5:45 AM – 6:30 AM (dawn transition).',
          karmicPurificationMantra: 'Om Namo Bhagavate Vasudevaya / Maha Mrityunjaya Mantra',
          charitableSevaPrescription: 'Feed cows on Wednesdays or donate food/groceries on Thursdays.',
          scripturalStudyFocus: 'Bhagavad Gita and classical Vedanta.',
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
    <div className="space-y-5 text-stone-800">
      <div>
        <h3 className="font-vedic font-bold text-stone-900 text-[15px]">
          Comprehensive Vedic Observations &amp; Life Guidance
        </h3>
        <p className="text-[12.5px] text-stone-600">
          Lagna: <strong>{lagnaRasiObj.sanskritName}</strong> · Moon: <strong>{moonRasiObj.sanskritName}</strong>
        </p>
      </div>

      {/* Folder Tabs for Domain Selection */}
      <div className="flex items-end gap-1 border-b border-stone-300 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setSelectedDomain('all')}
          className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            selectedDomain === 'all'
              ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
              : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
          }`}
        >
          All Domains
        </button>
        {observationsData.map((obs) => {
          const isSelected = selectedDomain === obs.id;
          return (
            <button
              key={obs.id}
              type="button"
              onClick={() => setSelectedDomain(obs.id)}
              className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              {obs.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Clean Main Domain Sections */}
      <div className="space-y-8">
        {filteredObservations.map((obs, obsIndex) => (
          <section
            key={obs.id}
            className={`space-y-4 ${obsIndex > 0 ? 'border-t border-stone-200 pt-6' : ''}`}
          >
            {/* Domain Heading */}
            <div>
              <h4 className="font-vedic font-bold text-stone-900 text-[16px]">
                {obs.label} ({obs.sanskritTitle})
              </h4>
              <p className="text-[12.5px] text-stone-600">
                Bhavas: {obs.governingBhavas} · Karakas: {obs.karakaGrahas} · Focus Level: <strong>{obs.currentSituation.severity}</strong>
              </p>
            </div>

            {/* Situation Prose */}
            <div className="space-y-1.5 text-[13.5px] text-stone-700 leading-relaxed">
              <p className="font-semibold text-stone-900">{obs.currentSituation.headline}</p>
              <p>{obs.currentSituation.description}</p>
            </div>

            {/* Specialized Extensions (Flat Tables & Plain Prose Only) */}
            {obs.propertyDetails && (
              <div className="space-y-3 text-[13.5px] text-stone-700 leading-relaxed">
                <p>
                  <strong>Property Index:</strong> Purchase Probability <strong>{obs.propertyDetails.purchaseProbability}%</strong> ({obs.propertyDetails.favorablePurchaseMonths}) ·{' '}
                  Sale Liquidity <strong>{obs.propertyDetails.saleProbability}%</strong> ({obs.propertyDetails.favorableSaleMonths}) ·{' '}
                  Dispute Risk <strong>{obs.propertyDetails.disputeRisk}%</strong>
                </p>
                <div>
                  <strong className="text-stone-900 block mb-1">Property Remedies &amp; Precautions:</strong>
                  <ul className="list-disc pl-5 space-y-1">
                    {obs.propertyDetails.purchaseRemedies.map((r, i) => <li key={`p-${i}`}>{r}</li>)}
                    {obs.propertyDetails.saleRemedies.map((r, i) => <li key={`s-${i}`}>{r}</li>)}
                    {obs.propertyDetails.disputePrecautions.map((r, i) => <li key={`d-${i}`}>{r}</li>)}
                  </ul>
                </div>
                <p><strong>Dispute Upay:</strong> {obs.propertyDetails.disputeRemedy}</p>
              </div>
            )}

            {obs.kinshipRoles && (
              <div className="overflow-x-auto border border-stone-200 rounded-lg">
                <table className="w-full text-left text-[12.5px] border-collapse">
                  <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                    <tr>
                      <th className="py-2 px-3 w-40">Relationship</th>
                      <th className="py-2 px-3 w-36">Bhava &amp; Karaka</th>
                      <th className="py-2 px-3">Dynamics &amp; Advice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {obs.kinshipRoles.map((role, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-3 font-semibold text-stone-900 align-top">{role.roleName}</td>
                        <td className="py-2 px-3 text-stone-600 align-top">
                          {role.governingBhava} · {role.karakaGraha}
                        </td>
                        <td className="py-2 px-3 text-stone-700 leading-relaxed">
                          {role.dynamicsReading} <strong>Advice:</strong> {role.actionableAdvice}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {obs.healthDetails && (
              <div className="space-y-3">
                <div className="text-[13.5px] text-stone-700 space-y-1 leading-relaxed">
                  <p><strong>Prakriti:</strong> {obs.healthDetails.ayurvedicPrakritiConstituent}</p>
                  <p><strong>Daily Routine:</strong> {obs.healthDetails.recommendedDinacharya}</p>
                  <p><strong>Diagnostic Focus:</strong> {obs.healthDetails.preventiveDiagnosticFocus}</p>
                </div>
                <div className="overflow-x-auto border border-stone-200 rounded-lg">
                  <table className="w-full text-left text-[12.5px] border-collapse">
                    <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                      <tr>
                        <th className="py-2 px-3">Area</th>
                        <th className="py-2 px-3">Sensitivity</th>
                        <th className="py-2 px-3">Symptoms</th>
                        <th className="py-2 px-3">Remedy</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {obs.healthDetails.vulnerabilityZones.map((zone, zIdx) => (
                        <tr key={zIdx}>
                          <td className="py-2 px-3 font-semibold text-stone-900 align-top">
                            {zone.anatomicalArea}
                            <div className="text-[11px] font-normal text-stone-500">{zone.vulnerableOrgans}</div>
                          </td>
                          <td className="py-2 px-3 text-stone-800 whitespace-nowrap align-top">{zone.riskSeverity}</td>
                          <td className="py-2 px-3 text-stone-700 align-top">{zone.manifestingSymptoms}</td>
                          <td className="py-2 px-3 text-stone-700 align-top">{zone.pairedRemedy}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {obs.wealthStrategy && (
              <div className="overflow-x-auto border border-stone-200 rounded-lg">
                <table className="w-full text-left text-[12.5px] border-collapse">
                  <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                    <tr>
                      <th className="py-2 px-3 w-36">Category</th>
                      <th className="py-2 px-3 w-52">Area</th>
                      <th className="py-2 px-3">Mechanism &amp; Remedy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {obs.wealthStrategy.highlyBeneficialLongTerm.map((item, idx) => (
                      <tr key={`wl-${idx}`}>
                        <td className="py-2 px-3 font-semibold text-emerald-800 align-top">Long-Term Core</td>
                        <td className="py-2 px-3 font-semibold text-stone-900 align-top">{item.domain}</td>
                        <td className="py-2 px-3 text-stone-700">{item.wealthMechanism} <em>Upay: {item.wealthMultiplierRemedy}</em></td>
                      </tr>
                    ))}
                    {obs.wealthStrategy.areasToBePursued.map((item, idx) => (
                      <tr key={`wp-${idx}`}>
                        <td className="py-2 px-3 font-semibold text-stone-800 align-top">Active Pursuit</td>
                        <td className="py-2 px-3 font-semibold text-stone-900 align-top">{item.sector}</td>
                        <td className="py-2 px-3 text-stone-700">{item.strategicAdvantage} <em>Remedy: {item.executionRemedy}</em></td>
                      </tr>
                    ))}
                    {obs.wealthStrategy.highlyAvoidedAreas.map((item, idx) => (
                      <tr key={`wa-${idx}`}>
                        <td className="py-2 px-3 font-semibold text-rose-800 align-top">Avoid</td>
                        <td className="py-2 px-3 font-semibold text-stone-900 align-top">{item.area}</td>
                        <td className="py-2 px-3 text-stone-700">{item.downsideRisk} <em>Shield: {item.capitalPreservationRemedy}</em></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {obs.educationStrategy && (
              <div className="overflow-x-auto border border-stone-200 rounded-lg">
                <table className="w-full text-left text-[12.5px] border-collapse">
                  <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                    <tr>
                      <th className="py-2 px-3 w-32">Action</th>
                      <th className="py-2 px-3 w-56">Field</th>
                      <th className="py-2 px-3">Rationale &amp; Remedy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {obs.educationStrategy.areasToStart.map((item, idx) => (
                      <tr key={`es-${idx}`}>
                        <td className="py-2 px-3 font-semibold text-emerald-800 align-top">Start</td>
                        <td className="py-2 px-3 font-semibold text-stone-900 align-top">{item.field}</td>
                        <td className="py-2 px-3 text-stone-700">{item.rationale} <em>Remedy: {item.accelerationRemedy}</em></td>
                      </tr>
                    ))}
                    {obs.educationStrategy.longTermValuable.map((item, idx) => (
                      <tr key={`el-${idx}`}>
                        <td className="py-2 px-3 font-semibold text-stone-800 align-top">Long-Term</td>
                        <td className="py-2 px-3 font-semibold text-stone-900 align-top">{item.field}</td>
                        <td className="py-2 px-3 text-stone-700">{item.compoundingPotential} <em>Remedy: {item.masteryRemedy}</em></td>
                      </tr>
                    ))}
                    {obs.educationStrategy.areasToStop.map((item, idx) => (
                      <tr key={`ex-${idx}`}>
                        <td className="py-2 px-3 font-semibold text-rose-800 align-top">Stop</td>
                        <td className="py-2 px-3 font-semibold text-stone-900 align-top">{item.field}</td>
                        <td className="py-2 px-3 text-stone-700">{item.reason} <em>Exit: {item.gracefulExitRemedy}</em></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {obs.travelDetails && (
              <div className="space-y-1 text-[13.5px] text-stone-700 leading-relaxed">
                <p>
                  <strong>Foreign Success Index:</strong> {obs.travelDetails.foreignRelocationProbability}% ·{' '}
                  <strong>Long Travel Window:</strong> {obs.travelDetails.longTravelWindow}
                </p>
                <p><strong>Short Commutes:</strong> {obs.travelDetails.shortTripFrequency}</p>
                <p><strong>Auspicious Directions:</strong> {obs.travelDetails.auspiciousDirections}</p>
                <p><strong>Disha Shool Caution:</strong> {obs.travelDetails.dishaShoolCaution}</p>
                <p><strong>Travel Upay:</strong> {obs.travelDetails.travelSafetyUpay}</p>
              </div>
            )}

            {obs.vehicleDetails && (
              <div className="space-y-1 text-[13.5px] text-stone-700 leading-relaxed">
                <p>
                  <strong>Purchase Probability:</strong> {obs.vehicleDetails.purchaseProbability}% ·{' '}
                  <strong>Window:</strong> {obs.vehicleDetails.favorableWindow}
                </p>
                <p><strong>Favorable Colors:</strong> {obs.vehicleDetails.auspiciousColors.join(', ')}</p>
                <p><strong>Registration Numerology:</strong> {obs.vehicleDetails.numberNumerologyLuckySum}</p>
                <p><strong>Consecration Upay:</strong> {obs.vehicleDetails.consecrationRemedy}</p>
              </div>
            )}

            {obs.mentalDetails && (
              <div className="space-y-1 text-[13.5px] text-stone-700 leading-relaxed">
                <p><strong>Manas Resilience Index:</strong> {obs.mentalDetails.manasIndex}%</p>
                <p><strong>Sleep Cycle:</strong> {obs.mentalDetails.sleepCycleRecommendation}</p>
                <p><strong>Lunar Impact:</strong> {obs.mentalDetails.lunarPhaseImpact}</p>
                <p><strong>Pranayama:</strong> {obs.mentalDetails.pranayamaMeditationGuidance}</p>
                <p><strong>Peace Upay:</strong> {obs.mentalDetails.peaceRemedy}</p>
              </div>
            )}

            {obs.spiritualDetails && (
              <div className="space-y-1 text-[13.5px] text-stone-700 leading-relaxed">
                <p><strong>Ishta Devata:</strong> {obs.spiritualDetails.ishtaDevata} · <strong>Path:</strong> {obs.spiritualDetails.dharmaPath}</p>
                <p><strong>Daily Window:</strong> {obs.spiritualDetails.dailySadhanaWindow}</p>
                <p><strong>Mantra:</strong> {obs.spiritualDetails.karmicPurificationMantra}</p>
                <p><strong>Seva:</strong> {obs.spiritualDetails.charitableSevaPrescription}</p>
                <p><strong>Study:</strong> {obs.spiritualDetails.scripturalStudyFocus}</p>
              </div>
            )}

            {/* Specific Challenges & Remedies Table */}
            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[12.5px] border-collapse">
                <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <tr>
                    <th className="py-2 px-3 w-1/2">Active Challenge</th>
                    <th className="py-2 px-3 w-1/2">Direct Remedy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {obs.currentSituation.specificProblems.map((probItem, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-3 text-stone-800 align-top">{probItem.problem}</td>
                      <td className="py-2 px-3 text-stone-700 align-top">{probItem.remedy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Future Effects + Guidance Lists */}
            <div className="space-y-2 text-[13.5px] text-stone-700 leading-relaxed">
              <p className="font-semibold text-stone-900">{obs.futureEffects.timelineForecast}</p>

              <div>
                <strong className="text-stone-900 block mb-1">Supportive Outcomes:</strong>
                <ul className="list-disc pl-5 space-y-1">
                  {obs.futureEffects.goodEffects.map((good, idx) => (
                    <li key={idx}>{good}</li>
                  ))}
                </ul>
              </div>

              <div>
                <strong className="text-stone-900 block mb-1">Cautions &amp; Mitigation:</strong>
                <ul className="list-disc pl-5 space-y-1">
                  {obs.futureEffects.badEffects.map((badItem, idx) => (
                    <li key={idx}>
                      {badItem.effect} <strong>Remedy:</strong> {badItem.remedy}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <strong className="text-stone-900 block mb-1">Guidance &amp; Precautions:</strong>
                <ul className="list-disc pl-5 space-y-1">
                  {obs.guidanceAndPrecautions.actionableGuidance.map((g, idx) => (
                    <li key={`ag-${idx}`}>{g}</li>
                  ))}
                  {obs.guidanceAndPrecautions.precautions.map((p, idx) => (
                    <li key={`pr-${idx}`}>Avoid: {p}</li>
                  ))}
                </ul>
              </div>

              <p>
                <strong>Classical Vedic Upay:</strong> {obs.guidanceAndPrecautions.vedicUpay}
              </p>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

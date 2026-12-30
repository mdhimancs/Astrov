import React, { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  Sparkles,
  AlertTriangle,
  CheckCircle,
  Flame,
  Calendar,
  Clock,
  BookOpen,
  Activity,
  Briefcase,
  Heart,
  Compass,
} from 'lucide-react';
import { VEDIC_RASIS } from '../data';
import { UserProfile, VedicRasiName } from '../types';
import { calculatePlanetaryPositions } from '../vedicMath';

interface SadeSatiTabProps {
  activeProfileId: string;
  profiles: UserProfile[];
}

interface DhaiyaPhaseDetail {
  phaseTitle: string;
  houseFromMoon: string;
  transitRasi: string;
  period: string;
  payaMetal: 'Silver (Rajata Paya)' | 'Copper (Tamra Paya)' | 'Gold (Swarna Paya)' | 'Iron (Loha Paya)';
  payaEffect: string;
  effects: string;
  remediation: string;
  isCurrentPhase: boolean;
}

interface OverallSadeSatiCycle {
  overallPeriod: string;
  cycleStatusLabel: string;
  phases: DhaiyaPhaseDetail[];
  overallEffects: {
    career: string;
    finance: string;
    health: string;
    relationships: string;
    spiritual: string;
  };
  overallRemedies: {
    mantra: string;
    charity: string;
    karma: string;
    lalKitab: string;
  };
}

interface MonthlySadeSatiRecord {
  monthIndex: number;
  monthName: string;
  periodRange: string;
  shaniNakshatra: string;
  shaniMotion: 'Direct (Margi)' | 'Combust (Asta)' | 'Retrograde (Vakri)' | 'Stationary Direct';
  intensity: 'High Vigilance' | 'Moderate Discipline' | 'Constructive Growth' | 'Favorable Relief';
  activePhaseLabel: string;
  monthlyEffects: string;
  careerAndFinanceEffect: string;
  healthAndMindEffect: string;
  monthlyRemediation: string;
}

// Saturn's 30-year sidereal transit window per Rashi (1-12) for calculating exact 7.5-year Sade Sati & 3 Dhaiya periods
const SHANI_RASI_TRANSIT_WINDOWS: Record<number, { start: string; end: string; rasiLabel: string }> = {
  9: { start: 'Jan 2017', end: 'Jan 2020', rasiLabel: 'Dhanu (Sagittarius)' },
  10: { start: 'Jan 2020', end: 'Jan 2023', rasiLabel: 'Makara (Capricorn)' },
  11: { start: 'Jan 2023', end: 'Mar 2025', rasiLabel: 'Kumbha (Aquarius)' },
  12: { start: 'Mar 2025', end: 'Jun 2027', rasiLabel: 'Meena (Pisces)' },
  1: { start: 'Jun 2027', end: 'Aug 2029', rasiLabel: 'Mesha (Aries)' },
  2: { start: 'Aug 2029', end: 'May 2032', rasiLabel: 'Vrishabha (Taurus)' },
  3: { start: 'May 2032', end: 'Jul 2034', rasiLabel: 'Mithuna (Gemini)' },
  4: { start: 'Jul 2034', end: 'Aug 2036', rasiLabel: 'Karka (Cancer)' },
  5: { start: 'Aug 2036', end: 'Sep 2038', rasiLabel: 'Simha (Leo)' },
  6: { start: 'Sep 2038', end: 'Oct 2040', rasiLabel: 'Kanya (Virgo)' },
  7: { start: 'Oct 2040', end: 'Nov 2042', rasiLabel: 'Tula (Libra)' },
  8: { start: 'Nov 2042', end: 'Dec 2044', rasiLabel: 'Vrishchika (Scorpio)' },
};

const MONTHLY_SHANI_EPHEMERIS_BASE = [
  {
    monthIndex: 0,
    monthName: 'January',
    days: 31,
    nakshatra: 'Purva Bhadrapada (Pada 4) / Uttara Bhadrapada',
    motion: 'Direct (Margi)' as const,
    focusTheme: 'Annual karmic audit, structural planning, and disciplined routines',
    remedyFocus: 'Recite Dasharatha Shani Stotra on Saturdays and donate black sesame (Kala Til) with jaggery.',
  },
  {
    monthIndex: 1,
    monthName: 'February',
    days: 28,
    nakshatra: 'Uttara Bhadrapada (Pada 1)',
    motion: 'Direct (Margi)' as const,
    focusTheme: 'Financial prudence, debt consolidation, and steady professional execution',
    remedyFocus: 'Offer mustard oil Abhishekam to Lord Shani and perform Maha Shivaratri Rudrabhishekam.',
  },
  {
    monthIndex: 2,
    monthName: 'March',
    days: 31,
    nakshatra: 'Uttara Bhadrapada (Pada 2)',
    motion: 'Combust (Asta)' as const,
    focusTheme: 'Solar combustion of Saturn tests ego vs. authority; avoid workplace friction',
    remedyFocus: 'Offer water mixed with black sesame to Surya at sunrise and recite Aditya Hridaya Stotra + Shani Chalisa.',
  },
  {
    monthIndex: 3,
    monthName: 'April',
    days: 30,
    nakshatra: 'Uttara Bhadrapada (Pada 2–3)',
    motion: 'Direct (Margi)' as const,
    focusTheme: 'Shani Udaya (re-emergence) restores career clarity, institutional backing, and endurance',
    remedyFocus: 'Recite Sunderkand on Hanuman Jayanti / Saturdays and donate footwear or umbrellas to laborers.',
  },
  {
    monthIndex: 4,
    monthName: 'May',
    days: 31,
    nakshatra: 'Uttara Bhadrapada (Pada 3–4)',
    motion: 'Direct (Margi)' as const,
    focusTheme: 'Long-term asset building, skill mastery, and resolving ancestral obligations (Shani Jayanti)',
    remedyFocus: 'Observe Shani Jayanti puja; light a mustard oil lamp under a Peepal tree on Saturday evening.',
  },
  {
    monthIndex: 5,
    monthName: 'June',
    days: 30,
    nakshatra: 'Uttara Bhadrapada (Pada 4)',
    motion: 'Direct (Margi)' as const,
    focusTheme: 'Pre-retrograde slowing of Saturn; double-check legal contracts and domestic responsibilities',
    remedyFocus: 'Feed soaked black gram (Kala Chana) to birds/crows and chant "Om Sham Shanaischaraya Namah" (108x).',
  },
  {
    monthIndex: 6,
    monthName: 'July',
    days: 31,
    nakshatra: 'Uttara Bhadrapada (Pada 4 - Vakri)',
    motion: 'Retrograde (Vakri)' as const,
    focusTheme: 'Shani Vakri begins: deep internal introspection, revisiting unfinished duties, and joint/nerve care',
    remedyFocus: 'Perform Guru Purnima seva, practice daily Pranayama, and avoid speculative investments.',
  },
  {
    monthIndex: 7,
    monthName: 'August',
    days: 31,
    nakshatra: 'Uttara Bhadrapada (Pada 3 - Vakri)',
    motion: 'Retrograde (Vakri)' as const,
    focusTheme: 'Peak retrograde testing of patience in partnerships, family elders, and work deadlines',
    remedyFocus: 'Offer Bilva leaves & water on Shiva Lingam during Shravana Mondays and Saturdays.',
  },
  {
    monthIndex: 8,
    monthName: 'September',
    days: 30,
    nakshatra: 'Uttara Bhadrapada (Pada 2 - Vakri)',
    motion: 'Retrograde (Vakri)' as const,
    focusTheme: 'Ancestral karma cleansing (Pitru Paksha) and releasing outdated career attachments',
    remedyFocus: 'Perform Pitri Tarpan and donate food/grains to the elderly and underprivileged on Saturdays.',
  },
  {
    monthIndex: 9,
    monthName: 'October',
    days: 31,
    nakshatra: 'Uttara Bhadrapada (Pada 1–2 - Vakri)',
    motion: 'Retrograde (Vakri)' as const,
    focusTheme: 'Final stretch of Shani Vakri; emotional resilience yields sudden breakthroughs after delays',
    remedyFocus: 'Worship Maa Kalaratri / Goddess Durga during Navratri and light a sesame oil lamp in the West.',
  },
  {
    monthIndex: 10,
    monthName: 'November',
    days: 30,
    nakshatra: 'Uttara Bhadrapada (Pada 1 - Margi)',
    motion: 'Stationary Direct' as const,
    focusTheme: 'Shani turns Direct (Margi): stagnant projects unlock, financial flow improves, and mental fog lifts',
    remedyFocus: 'Perform Deepdaan on Kartik Saturdays and recite Maha Mrityunjaya Mantra for vitality.',
  },
  {
    monthIndex: 11,
    monthName: 'December',
    days: 31,
    nakshatra: 'Uttara Bhadrapada (Pada 2–3)',
    motion: 'Direct (Margi)' as const,
    focusTheme: 'Year-end consolidation of hard-earned rewards, karmic maturity, and stable domestic peace',
    remedyFocus: 'Donate warm blankets or woolens to the needy on Saturdays and read Bhagavad Gita Chapter 12.',
  },
];

export function SadeSatiTab({ activeProfileId, profiles }: SadeSatiTabProps) {
  const currentProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];
  const [selectedRasi, setSelectedRasi] = useState<VedicRasiName>('Meena');
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [monthFilter, setMonthFilter] = useState<'all' | 'vakri' | 'high'>('all');

  // Sync with current profile's Moon Rasi
  useEffect(() => {
    if (currentProfile) {
      const [year, month, day] = currentProfile.birthDate.split('-').map(Number);
      const [hour, minute] = currentProfile.birthTime.split(':').map(Number);
      const birthDateTime = new Date(year, month - 1, day, hour, minute);

      const natalCalc = calculatePlanetaryPositions(
        birthDateTime,
        currentProfile.latitude ?? 28.6139,
        currentProfile.longitude ?? 77.2090
      );

      const natalMoon = natalCalc.planets.find((p) => p.name === 'Chandra') || natalCalc.planets[1];
      const rasiName = natalMoon.rasiName as VedicRasiName;
      if (rasiName) {
        setSelectedRasi(rasiName);
      }
    }
  }, [currentProfile]);

  // Currently Saturn is in Meena (Pisces, Rasi 12)
  const saturnRasiNum = 12; // Pisces

  // 2-Card Deck of Cards selector in Sade Sati
  const [activeSadeSatiDeck, setActiveSadeSatiDeck] = useState<'overall' | 'monthly'>('overall');

  const selectedRasiObj = VEDIC_RASIS.find((r) => r.sanskritName === selectedRasi) || VEDIC_RASIS[0];

  const getSadeSatiDetails = (rasiName: VedicRasiName) => {
    const rasiObj = VEDIC_RASIS.find((r) => r.sanskritName === rasiName) || VEDIC_RASIS[0];
    const diff = (saturnRasiNum - rasiObj.number + 12) % 12;

    if (diff === 11) {
      return {
        status: 'Rising Phase (1st Dhaiya of Sade Sati — Udaya Charan)',
        shortPhase: '1st Dhaiya (Rising)',
        severity: 'Moderate Vigilance',
        isSadeSati: true,
        diff,
        bg: 'bg-[#FFF1EE] border-[#EAB1A8] text-[#7A1C24]',
        description:
          'Saturn is transiting the 12th house from your natal Moon sign (Vyaya Shani). This initial 2.5-year phase prompts restructuring of expenses, foreign connections, sleep patterns, and spiritual detachment.',
        advice: 'Prudent budgeting, charitable acts, evening meditation, and reciting the Dasharatha Shani Stotram.',
      };
    } else if (diff === 0) {
      return {
        status: 'Peak Phase (2nd Dhaiya — Janma Shani / Shikhar Charan)',
        shortPhase: '2nd Dhaiya (Peak)',
        severity: 'High Focus Required',
        isSadeSati: true,
        diff,
        bg: 'bg-red-50 border-red-300 text-red-900',
        description:
          'Saturn is transiting directly over your natal Moon sign (Janma Shani). This core 2.5-year crucible directly casts its 7th aspect onto the 7th house, testing conjugal harmony and mutual loyalty with Wife [Female spouse] or life partner. Its 3rd aspect touches Younger Brother [Male] and Younger Sister [Female], while its 10th aspect challenges career patience and relations with Father [Male]. Uncompromising integrity, emotional fortitude, and steady perseverance turn this period into an unshakeable foundation.',
        advice: 'Remain humble, respect Wife [Female spouse], honor domestic elders (Mother [Female] & Father [Male]), avoid hasty career gambles, and worship Lord Hanuman & Shani on Saturdays.',
      };
    } else if (diff === 1) {
      return {
        status: 'Setting Phase (3rd Dhaiya of Sade Sati — Asta Charan)',
        shortPhase: '3rd Dhaiya (Setting)',
        severity: 'Relieving & Consolidating',
        isSadeSati: true,
        diff,
        bg: 'bg-orange-50 border-orange-300 text-orange-900',
        description:
          'Saturn is transiting the 2nd house from your natal Moon (Dhana & Kutumba Bhava). The hardest physical trials have concluded; focus now centers on family clan welfare, speech restraint, and long-term financial security for Son [Male child], Daughter [Female child], and household elders. Reconciliations with extended relatives and in-laws bring deep peace.',
        advice: 'Maintain gentle, sweet speech (Madhur Vani) with Wife [Female spouse], Mother [Female], and children; consolidate career gains and feed birds or stray cows.',
      };
    } else if (diff === 3) {
      return {
        status: 'Kantaka Shani (4th House Small Panoti / Dhaiya)',
        shortPhase: '4th House Dhaiya',
        severity: 'Medium Discipline',
        isSadeSati: false,
        diff,
        bg: 'bg-purple-50 border-purple-300 text-purple-900',
        description:
          'Saturn transits the 4th house from Moon (Ardhashtama / Sukha Dhaiya). Urges conscious care of domestic tranquility, real estate transactions, Mother [Female - Matrukaraka]\'s physical health, cordial dialogue with Maternal Uncle (Mama) [Male] & Maternal Aunt (Mami) [Female], and internal emotional balance.',
        advice: 'Keep a peaceful living space, honor Mother [Female] and maternal elders, ensure clear property title deeds, and recite Hanuman Chalisa daily.',
      };
    } else if (diff === 7) {
      return {
        status: 'Ashtama Shani (8th House Dhaiya)',
        shortPhase: '8th House Dhaiya',
        severity: 'Transformational',
        isSadeSati: false,
        diff,
        bg: 'bg-rose-50 border-rose-300 text-rose-900',
        description:
          'Saturn transits the 8th house from Moon (Ashtama Dhaiya). Calls for profound spiritual maturity, preventative wellness care, financial conservatism, patient understanding with in-laws (Father-in-law [Male] & Mother-in-law [Female]), and steady endurance.',
        advice: 'Avoid speculation, engage in Pranayama and spiritual charity, support Father-in-law [Male] and family elders with empathy, and revere Saturn as the divine teacher of karma.',
      };
    }

    return {
      status: 'Free from Sade Sati & Dhaiya (Shubh Shani Gochar)',
      shortPhase: `Shani in ${diff + 1}th from Moon`,
      severity: 'Favorable Period',
      isSadeSati: false,
      diff,
      bg: 'bg-emerald-50 border-emerald-300 text-emerald-900',
      description:
        'Your Janma Rashi currently enjoys auspicious freedom from Sade Sati and Dhaiya. Lord Shani acts as a benevolent karmic stabilizer rewarding your disciplined efforts.',
      advice: 'Channel this productive period to initiate ambitious projects and expand your dharmic foundations.',
    };
  };

  // Compute Overall 7.5-Year Sade Sati Period, 3-Phase Breakdown, Multi-Domain Effects & Remedies for selected Rashi
  const overallCycle = useMemo<OverallSadeSatiCycle>(() => {
    const rasiNum = selectedRasiObj.number; // 1 to 12
    const rasi12th = ((rasiNum + 10) % 12) + 1;
    const rasi1st = rasiNum;
    const rasi2nd = (rasiNum % 12) + 1;

    const w1 = SHANI_RASI_TRANSIT_WINDOWS[rasi12th];
    const w2 = SHANI_RASI_TRANSIT_WINDOWS[rasi1st];
    const w3 = SHANI_RASI_TRANSIT_WINDOWS[rasi2nd];

    const diff = (saturnRasiNum - rasiNum + 12) % 12;
    const isCurrentlyInSadeSati = diff === 11 || diff === 0 || diff === 1;

    const overallPeriod = `${w1.start} – ${w3.end}`;
    const cycleStatusLabel = isCurrentlyInSadeSati
      ? 'Currently Active 7.5-Year Sade Sati Cycle'
      : rasiNum === 10
      ? 'Recently Completed Cycle (Next Cycle: Dec 2044 – Mar 2052)'
      : 'Full 7.5-Year Sade Sati Window for This Rashi';

    const phases: DhaiyaPhaseDetail[] = [
      {
        phaseTitle: '1st Phase: Rising Dhaiya (Udaya Charan)',
        houseFromMoon: '12th House from Moon (Vyaya Bhava)',
        transitRasi: w1.rasiLabel,
        period: `${w1.start} – ${w1.end}`,
        payaMetal: rasiNum % 2 === 0 ? 'Silver (Rajata Paya)' : 'Copper (Tamra Paya)',
        payaEffect:
          rasiNum % 2 === 0
            ? 'Silver Paya brings auspicious recognition and material protection despite initial expenses.'
            : 'Copper Paya supports health recovery, scholarly progress, and domestic restructuring.',
        effects:
          'Initiates the 7.5-year karmic refinement. Elevates expenditure on dharmic causes, prompts relocation or long journeys, tests sleep quality, and dissolves superficial alliances.',
        remediation:
          'Donate black sesame and mustard oil on Saturdays; avoid lending large sums without documentation; recite Dasharatha Shani Stotra before sleep.',
        isCurrentPhase: diff === 11,
      },
      {
        phaseTitle: '2nd Phase: Peak Dhaiya (Janma Shani / Shikhar)',
        houseFromMoon: '1st House over Natal Moon (Tanu/Manas)',
        transitRasi: w2.rasiLabel,
        period: `${w2.start} – ${w2.end}`,
        payaMetal: rasiNum % 3 === 0 ? 'Gold (Swarna Paya)' : 'Iron (Loha Paya)',
        payaEffect:
          rasiNum % 3 === 0
            ? 'Gold Paya demands high mental composure and careful balance between career duty and rest.'
            : 'Iron Paya forges unshakeable resilience through hard work, ultimately yielding lasting authority.',
        effects:
          'Saturn aspects the 3rd, 7th, and 10th houses from Moon. Directly restructures career identity, marital/business partnerships, and self-reliance while testing emotional stamina.',
        remediation:
          'Perform Saturday Tailabhishekam on Lord Shani, chant Hanuman Chalisa daily, maintain strict ethical transparency at work, and serve elders.',
        isCurrentPhase: diff === 0,
      },
      {
        phaseTitle: '3rd Phase: Setting Dhaiya (Asta Charan)',
        houseFromMoon: '2nd House from Moon (Dhana & Kutumba)',
        transitRasi: w3.rasiLabel,
        period: `${w3.start} – ${w3.end}`,
        payaMetal: 'Silver (Rajata Paya)',
        payaEffect:
          'Setting phase under Silver/Tamra influence rewards patience with financial stabilization and family reconciliation.',
        effects:
          'Focus shifts to accumulated wealth, family responsibilities, and speech restraint. As Saturn prepares to exit, Lord Shani bestows durable rewards for lessons mastered during the prior 5 years.',
        remediation:
          'Practice मधुर वाणी (gentle speech), feed seven types of grains (Satnaja) to birds, and offer Shami leaves or blue flowers on Saturdays.',
        isCurrentPhase: diff === 1,
      },
    ];

    return {
      overallPeriod,
      cycleStatusLabel,
      phases,
      overallEffects: {
        career:
          `For ${selectedRasiObj.sanskritName} (${selectedRasiObj.westernEquivalent}), Sade Sati strips away unsustainable shortcuts and replaces them with earned authority. Expect heightened accountability, role restructuring, and eventual durable promotion through persistent effort.`,
        finance:
          'Shifts financial habits from impulsive outflow toward disciplined asset creation. Guard against speculative risks or unverified guarantees during the Rising and Peak phases; long-term real estate and structured savings thrive in the Setting phase.',
        health:
          'Governs Vata balance, bones, teeth, knees, nervous system, and sleep quality. Regular oil massage (Abhyanga), warm nourishing meals, and structured rest prevent chronic fatigue.',
        relationships:
          'Tests mutual loyalty, emotional patience, and maturity with Wife [Female spouse] or life partner (via Saturn’s direct 7th aspect during Peak phase and 2nd house transit in Setting phase). Demands respectful dialogue with Father [Male], healthcare vigilance for Mother [Female - Matrukaraka], and steady guidance for Son [Male child] and Daughter [Female child]. Cordial communication with Maternal Uncle (Mama) [Male], Paternal Aunt (Bua) [Female], and Elder Brother [Male] dissolves friction, transforming domestic ties into lifelong pillars of strength.',
        spiritual:
          'Awakens deep Vairagya (inner poise), karmic clarity, and compassion for the underprivileged. Seva (selfless service) and nama-japa yield rapid spiritual elevation.',
      },
      overallRemedies: {
        mantra:
          'Chant Vedic Shani Beej Mantra: "ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः" (Om Pram Preem Proum Sah Shanaischaraya Namah — 108 times on Saturdays) & King Dasharatha’s Shani Stotra.',
        charity:
          'On Saturday evenings, donate black sesame (Kala Til), black urad dal, mustard oil, iron utensils, or black blankets to deserving laborers or temples.',
        karma:
          'Treat subordinates, sanitation workers, and elders with utmost respect; uphold 100% integrity in financial and professional commitments; avoid arrogance and intoxicants.',
        lalKitab:
          'Float a dry coconut or 400g black urad in flowing water, perform Chhaya Daan (viewing your reflection in a bowl of mustard oil and donating it on Saturday), and feed chapatis oiled with mustard oil to black dogs and crows.',
      },
    };
  }, [selectedRasiObj, saturnRasiNum]);

  const details = getSadeSatiDetails(selectedRasi);

  // Build Month-Wise Sade Sati Effects, Period & Remediation across all 12 Months
  const monthlyBreakdown = useMemo<MonthlySadeSatiRecord[]>(() => {
    const rasiNum = selectedRasiObj.number;
    const diff = (saturnRasiNum - rasiNum + 12) % 12;

    return MONTHLY_SHANI_EPHEMERIS_BASE.map((m) => {
      const isLeapYear = (selectedYear % 4 === 0 && selectedYear % 100 !== 0) || selectedYear % 400 === 0;
      const daysInMonth = m.monthIndex === 1 && isLeapYear ? 29 : m.days;
      const shortMonth = m.monthName.slice(0, 3);
      const periodRange = `01 ${shortMonth} ${selectedYear} – ${daysInMonth} ${shortMonth} ${selectedYear}`;

      const isVakri = m.motion === 'Retrograde (Vakri)';
      const isCombust = m.motion === 'Combust (Asta)';

      let intensity: MonthlySadeSatiRecord['intensity'] = 'Constructive Growth';
      if (diff === 0) {
        intensity = isVakri || isCombust ? 'High Vigilance' : 'Moderate Discipline';
      } else if (diff === 11 || diff === 1 || diff === 3 || diff === 7) {
        intensity = isVakri || isCombust ? 'High Vigilance' : 'Moderate Discipline';
      } else {
        intensity = isVakri ? 'Moderate Discipline' : 'Favorable Relief';
      }

      let careerAndFinanceEffect = '';
      let healthAndMindEffect = '';

      if (diff === 0) {
        careerAndFinanceEffect = isVakri
          ? `Peak Janma Shani + Vakri motion in ${m.monthName}: review pending career commitments, avoid sudden job switches, and audit cash flow carefully.`
          : `Peak Janma Shani in ${m.monthName}: steady execution brings respect from seniors; stick to structured budgets.`;
        healthAndMindEffect = isVakri
          ? 'Heightened mental introspection; prioritize 7–8 hours of sleep, knee/joint care, and evening Pranayama.'
          : 'Emotional steadiness improves through disciplined daily routines and morning sunlight.';
      } else if (diff === 11) {
        careerAndFinanceEffect = isVakri
          ? `Rising Dhaiya (12th house) + Vakri in ${m.monthName}: control unplanned overheads, foreign/travel delays, and hidden costs.`
          : `Rising Dhaiya in ${m.monthName}: favorable for international projects, research, and planned charitable outlays.`;
        healthAndMindEffect =
          'Guard against eye strain, foot fatigue, and late-night overthinking; practice Yoga Nidra before bed.';
      } else if (diff === 1) {
        careerAndFinanceEffect = isVakri
          ? `Setting Dhaiya (2nd house) + Vakri in ${m.monthName}: exercise patience in family property/wealth discussions and avoid harsh speech.`
          : `Setting Dhaiya in ${m.monthName}: steady accumulation of savings and consolidation of past hard work.`;
        healthAndMindEffect =
          'Pay attention to dental/throat care and nurture warm, supportive dialogue within the household.';
      } else if (diff === 3 || diff === 7) {
        careerAndFinanceEffect = isVakri
          ? `${details.shortPhase} + Vakri in ${m.monthName}: slow down major property or joint-asset decisions; focus on compliance.`
          : `${details.shortPhase} in ${m.monthName}: methodical progress at work when maintaining work-life balance.`;
        healthAndMindEffect =
          'Maintain domestic calm, postural care, and regular preventative checkups.';
      } else {
        careerAndFinanceEffect = isVakri
          ? `Favorable Shani Gochar (${details.shortPhase}) in ${m.monthName}: refine long-term strategy and clear backlogs.`
          : `Favorable Shani Gochar (${details.shortPhase}) in ${m.monthName}: strong momentum for career leadership and wealth creation.`;
        healthAndMindEffect =
          'High physical endurance, clear decision-making, and grounded mental peace.';
      }

      return {
        monthIndex: m.monthIndex,
        monthName: m.monthName,
        periodRange,
        shaniNakshatra: m.nakshatra,
        shaniMotion: m.motion,
        intensity,
        activePhaseLabel: details.shortPhase,
        monthlyEffects: `${m.focusTheme}. ${careerAndFinanceEffect}`,
        careerAndFinanceEffect,
        healthAndMindEffect,
        monthlyRemediation: m.remedyFocus,
      };
    });
  }, [selectedRasiObj, selectedYear, details.shortPhase]);

  const filteredMonths = useMemo(() => {
    if (monthFilter === 'vakri') {
      return monthlyBreakdown.filter(
        (m) => m.shaniMotion === 'Retrograde (Vakri)' || m.shaniMotion === 'Combust (Asta)'
      );
    }
    if (monthFilter === 'high') {
      return monthlyBreakdown.filter((m) => m.intensity === 'High Vigilance');
    }
    return monthlyBreakdown;
  }, [monthlyBreakdown, monthFilter]);

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-4">
      {/* Minimal Header + Moon Sign Dropdown */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-3">
        <div>
          <h2 className="font-vedic font-bold text-stone-900">
            Shani Sade Sati ({selectedRasiObj.sanskritName} · {selectedRasiObj.westernEquivalent})
          </h2>
          <p className="text-stone-600 text-[12.5px]">
            {details.shortPhase} · {overallCycle.overallPeriod} · Severity: <strong>{details.severity}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2 text-[12.5px]">
          <label htmlFor="sadesati-rasi-select" className="font-semibold text-stone-700">
            Moon Sign:
          </label>
          <select
            id="sadesati-rasi-select"
            value={selectedRasi}
            onChange={(e) => setSelectedRasi(e.target.value as VedicRasiName)}
            className="bg-white border border-stone-300 rounded-md px-2.5 py-1 font-semibold text-stone-900 cursor-pointer"
          >
            {VEDIC_RASIS.map((rasi) => (
              <option key={rasi.sanskritName} value={rasi.sanskritName}>
                {rasi.sanskritName} ({rasi.westernEquivalent})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Folder-Style 2-Tab Bar */}
      <div className="flex items-end gap-1 border-b border-stone-300">
        {[
          { id: 'overall' as const, title: 'Overall 7.5-Year Cycle' },
          { id: 'monthly' as const, title: `Month-Wise (${selectedYear})` },
        ].map((tab) => {
          const isActive = activeSadeSatiDeck === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSadeSatiDeck(tab.id)}
              className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isActive
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              {tab.title}
            </button>
          );
        })}
      </div>

      {/* 1. OVERALL SADE SATI CYCLE — CLEAN TABLES */}
      {activeSadeSatiDeck === 'overall' && (
        <div className="space-y-4">
          <p className="text-stone-800 px-1">
            <strong>{details.status}:</strong> {details.description}
          </p>

          {/* 3-Phase Timeline Table */}
          <div className="overflow-x-auto rounded-lg border border-stone-200">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#FAF8F5] border-b border-stone-200">
                <tr>
                  <th className="px-3 py-2">Phase</th>
                  <th className="px-3 py-2">Period &amp; Transit</th>
                  <th className="px-3 py-2">Effects</th>
                  <th className="px-3 py-2">Remedy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {overallCycle.phases.map((phase) => (
                  <tr key={phase.phaseTitle} className={phase.isCurrentPhase ? 'bg-[#FFF1EE]' : ''}>
                    <td className="px-3 py-2 font-bold whitespace-nowrap">
                      {phase.phaseTitle}
                      <div className="text-[11.5px] font-normal text-stone-500">
                        {phase.houseFromMoon}{phase.isCurrentPhase ? ' · Active Now' : ''}
                      </div>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <div>{phase.period}</div>
                      <div className="text-[11.5px] text-stone-500">{phase.transitRasi} · {phase.payaMetal}</div>
                    </td>
                    <td className="px-3 py-2">{phase.effects}</td>
                    <td className="px-3 py-2 text-stone-700">{phase.remediation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 5 Life Domains Effects Table */}
          <div className="overflow-x-auto rounded-lg border border-stone-200">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#FAF8F5] border-b border-stone-200">
                <tr>
                  <th className="px-3 py-2 w-48">Life Area</th>
                  <th className="px-3 py-2">Overall Sade Sati Effect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                <tr>
                  <td className="px-3 py-2 font-semibold">Career &amp; Authority</td>
                  <td className="px-3 py-2">{overallCycle.overallEffects.career}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-semibold">Wealth &amp; Finance</td>
                  <td className="px-3 py-2">{overallCycle.overallEffects.finance}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-semibold">Health &amp; Vitality</td>
                  <td className="px-3 py-2">{overallCycle.overallEffects.health}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-semibold">Family &amp; Relations</td>
                  <td className="px-3 py-2">{overallCycle.overallEffects.relationships}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-semibold">Mind &amp; Spirituality</td>
                  <td className="px-3 py-2">{overallCycle.overallEffects.spiritual}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Remedies Table */}
          <div className="overflow-x-auto rounded-lg border border-stone-200">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#FAF8F5] border-b border-stone-200">
                <tr>
                  <th className="px-3 py-2 w-48">Remedy Type</th>
                  <th className="px-3 py-2">Recommended Practice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                <tr>
                  <td className="px-3 py-2 font-semibold">Mantra &amp; Stotra</td>
                  <td className="px-3 py-2">{overallCycle.overallRemedies.mantra}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-semibold">Saturday Charity</td>
                  <td className="px-3 py-2">{overallCycle.overallRemedies.charity}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-semibold">Karma Yoga</td>
                  <td className="px-3 py-2">{overallCycle.overallRemedies.karma}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2 font-semibold">Lal Kitab Upay</td>
                  <td className="px-3 py-2">{overallCycle.overallRemedies.lalKitab}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. MONTH-WISE SADE SATI TABLE */}
      {activeSadeSatiDeck === 'monthly' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-end gap-1">
              {[
                { id: 'all', label: 'All 12 Months' },
                { id: 'vakri', label: 'Retrograde & Combust' },
                { id: 'high', label: 'High Vigilance' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setMonthFilter(f.id as any)}
                  className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    monthFilter === f.id
                      ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                      : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-[12.5px]">
              <label htmlFor="sadesati-year-select" className="font-semibold text-stone-700">Year:</label>
              <select
                id="sadesati-year-select"
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="bg-white border border-stone-300 rounded-md px-2.5 py-1 font-semibold text-stone-900 cursor-pointer"
              >
                {[2025, 2026, 2027, 2028].map((yr) => (
                  <option key={yr} value={yr}>{yr}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-stone-200">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#FAF8F5] border-b border-stone-200">
                <tr>
                  <th className="px-3 py-2">Month</th>
                  <th className="px-3 py-2">Motion &amp; Nakshatra</th>
                  <th className="px-3 py-2">Career &amp; Finance</th>
                  <th className="px-3 py-2">Health &amp; Mind</th>
                  <th className="px-3 py-2">Remedy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800">
                {filteredMonths.map((item) => (
                  <tr
                    key={item.monthName}
                    className={
                      item.shaniMotion === 'Combust (Asta)'
                        ? 'bg-rose-50/40'
                        : item.shaniMotion === 'Retrograde (Vakri)'
                        ? 'bg-[#FFF5F3]'
                        : ''
                    }
                  >
                    <td className="px-3 py-2 font-bold whitespace-nowrap">
                      {item.monthName} {selectedYear}
                      <div className="text-[11.5px] font-normal text-stone-500">{item.activePhaseLabel}</div>
                    </td>
                    <td className="px-3 py-2">
                      <div className="font-semibold">{item.shaniMotion}</div>
                      <div className="text-[11.5px] text-stone-500">{item.shaniNakshatra}</div>
                    </td>
                    <td className="px-3 py-2">{item.careerAndFinanceEffect}</td>
                    <td className="px-3 py-2">{item.healthAndMindEffect}</td>
                    <td className="px-3 py-2 text-stone-700">{item.monthlyRemediation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

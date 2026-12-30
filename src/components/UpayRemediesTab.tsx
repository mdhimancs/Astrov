import React, { useState, useMemo, useEffect } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import {
  calculatePlanetaryPositions,
  calculateVimshottariDasha,
  calculateAntardashas,
  checkSadeSati,
} from '../vedicMath';
import { calculatePlanetShadbala } from './ShadbalaD3Chart';
import { VEDIC_RASIS } from '../data';
import { GrahaName, UserProfile } from '../types';

interface UpayRemediesTabProps {
  activeProfileId: string;
  profiles: UserProfile[];
  initialDeck?: 'kundali' | 'dasha' | 'gemstones' | 'lifestyle' | 'all' | 'challenges';
  onNavigateToDasha?: () => void;
  onNavigateToBirthCharts?: () => void;
  onNavigateToKaalSarp?: () => void;
}

interface GrahaRemedyMaster {
  planet: GrahaName;
  englishName: string;
  sanskritTitle: string;
  rulingDay: string;
  deity: string;
  beejMantra: string;
  gayatriMantra: string;
  stotra: string;
  japaCount: string;
  bestTime: string;
  primaryGemstone: string;
  substituteGem: string;
  gemWeight: string;
  gemMetal: string;
  gemFinger: string;
  rudraksha: string;
  lifestyleChanges: string[];
  charityDana: string;
  vastuDirection: string;
  lalKitabUpay: string;
}

const GRAHA_REMEDY_MASTER: Record<GrahaName, GrahaRemedyMaster> = {
  Surya: {
    planet: 'Surya',
    englishName: 'Sun',
    sanskritTitle: 'Surya Deva (Atmakaraka)',
    rulingDay: 'Sunday (Ravivar)',
    deity: 'Lord Surya Narayana & Sri Rama',
    beejMantra: 'ॐ ह्रां ह्रीं ह्रौं सः सूर्याय नमः (Om Hram Hreem Hroum Sah Suryaya Namah)',
    gayatriMantra: 'ॐ भास्कराय विद्महे महातेजाय धीमहि तन्नो सूर्यः प्रचोदयात्',
    stotra: 'Aditya Hridaya Stotra (3 recitations at sunrise)',
    japaCount: '108 times daily (7,000 in 40-day Anushthan)',
    bestTime: 'Sunrise (within 45 mins of dawn facing East)',
    primaryGemstone: 'Natural Burma Ruby (Manikya)',
    substituteGem: 'Red Garnet (Tamda) or Sunstone',
    gemWeight: '5.25 – 6.25 Ratti (approx. 4.7 – 5.6 Carats)',
    gemMetal: 'Gold or Pure Copper',
    gemFinger: 'Ring Finger (Right Hand)',
    rudraksha: '1 Mukhi or 12 Mukhi Rudraksha',
    lifestyleChanges: [
      'Wake before sunrise during Brahma Muhurta and offer water (Arghya) in a copper vessel to the rising Sun.',
      'Practice upright spinal posture, keep promises unfailingly, and show heartfelt respect to your father and elders.',
      'Drink water stored overnight in a pure copper tumbler and reduce excessive late-night salt intake.',
    ],
    charityDana: 'Donate whole wheat, jaggery (Gud), copper vessels, or red cloth to needy elders on Sundays before noon.',
    vastuDirection: 'East (Purva) — Keep the eastern windows and entrance clean, bright, and unobstructed.',
    lalKitabUpay: 'Extinguish kitchen fire with a few drops of milk at night; feed wheat & jaggery to brown cows or monkeys on Sundays.',
  },
  Chandra: {
    planet: 'Chandra',
    englishName: 'Moon',
    sanskritTitle: 'Chandra Deva (Manokaraka)',
    rulingDay: 'Monday (Somvar)',
    deity: 'Lord Shiva (Somnath) & Goddess Gauri',
    beejMantra: 'ॐ श्रां श्रीं श्रौं सः चन्द्रमसे नमः (Om Shram Shreem Shroum Sah Chandramase Namah)',
    gayatriMantra: 'ॐ पद्मध्वजाय विद्महे हेमरूपाय धीमहि तन्नो सोमः प्रचोदयात्',
    stotra: 'Shiva Panchakshara Stotra & Chandrashekhara Ashtakam',
    japaCount: '108 times daily (11,000 in 40-day Anushthan)',
    bestTime: 'Monday evening during waxing Moon (Shukla Paksha)',
    primaryGemstone: 'Natural Basra / South Sea Pearl (Moti)',
    substituteGem: 'Natural Moonstone (Chandrakanta Mani)',
    gemWeight: '6.25 – 8.25 Ratti (approx. 5.6 – 7.5 Carats)',
    gemMetal: 'Pure Sterling Silver',
    gemFinger: 'Little Finger (Right Hand)',
    rudraksha: '2 Mukhi Rudraksha',
    lifestyleChanges: [
      'Seek your mother’s blessings daily; nurture emotional calm through 15 minutes of evening Chandra-Bhedana or Nadi Shodhana Pranayama.',
      'Drink water or warm milk from a pure silver glass and avoid cold/stale foods after sunset.',
      'Avoid wasting potable water; repair any dripping taps in the home immediately.',
    ],
    charityDana: 'Donate white basmati rice, raw cow milk, sugar candy (Mishri), white cloth, or silver items on Monday evenings.',
    vastuDirection: 'North-West (Vayavya) — Keep this zone serene, clutter-free, and softly lit with white/cream tones.',
    lalKitabUpay: 'Keep a solid square piece of pure silver in your pocket/wallet and offer raw milk + water to Shiva Lingam on Mondays.',
  },
  Mangal: {
    planet: 'Mangal',
    englishName: 'Mars',
    sanskritTitle: 'Mangal Deva (Bhauma)',
    rulingDay: 'Tuesday (Mangalvar)',
    deity: 'Lord Hanuman & Lord Kartikeya (Skanda)',
    beejMantra: 'ॐ क्रां क्रीं क्रौं सः भौमाय नमः (Om Kram Kreem Kroum Sah Bhaumaya Namah)',
    gayatriMantra: 'ॐ अङ्गारकाय विद्महे शक्तिहस्ताय धीमहि तन्नो भौमः प्रचोदयात्',
    stotra: 'Sri Hanuman Chalisa & Bajrang Baan (on Tuesdays)',
    japaCount: '108 times daily (10,000 in 40-day Anushthan)',
    bestTime: 'Tuesday morning (1 hour after sunrise facing South)',
    primaryGemstone: 'Italian / Mediterranean Red Coral (Moonga)',
    substituteGem: 'Red Carnelian',
    gemWeight: '6.25 – 8.25 Ratti (approx. 5.6 – 7.5 Carats)',
    gemMetal: 'Gold or Copper',
    gemFinger: 'Ring Finger (Right Hand)',
    rudraksha: '3 Mukhi Rudraksha',
    lifestyleChanges: [
      'Channel fiery Mars energy into structured daily physical exercise, running, or Surya Namaskar.',
      'Maintain warm brotherhood with younger siblings; avoid impulsive anger, harsh speech, or kitchen arguments.',
      'Walk barefoot on natural soil or grass for 15 minutes to balance excess Pitta element.',
    ],
    charityDana: 'Donate red masoor lentils, jaggery, roasted gram (chana), sindoor, or pomegranates on Tuesdays.',
    vastuDirection: 'South (Dakshina) — Avoid placing water tanks in the South; keep the kitchen in South-East clean.',
    lalKitabUpay: 'Distribute sweet rotis or boondi prasad on Tuesdays; float sweet batasha or rewari in clean flowing water.',
  },
  Budha: {
    planet: 'Budha',
    englishName: 'Mercury',
    sanskritTitle: 'Budha Deva (Buddhikaraka)',
    rulingDay: 'Wednesday (Budhavar)',
    deity: 'Lord Maha Vishnu & Lord Krishna',
    beejMantra: 'ॐ ब्रां ब्रीं ब्रौं सः बुधाय नमः (Om Bram Breem Broum Sah Budhaya Namah)',
    gayatriMantra: 'ॐ गजध्वजाय विद्महे सुखहस्ताय धीमहि तन्नो बुधः प्रचोदयात्',
    stotra: 'Sri Vishnu Sahasranama Stotram',
    japaCount: '108 times daily (9,000 in 40-day Anushthan)',
    bestTime: 'Wednesday morning during Budha Hora facing North',
    primaryGemstone: 'Zambian / Colombian Emerald (Panna)',
    substituteGem: 'Natural Peridot or Green Tourmaline',
    gemWeight: '5.25 – 6.25 Ratti (approx. 4.7 – 5.6 Carats)',
    gemMetal: 'Gold or Silver',
    gemFinger: 'Little Finger (Right Hand)',
    rudraksha: '4 Mukhi Rudraksha',
    lifestyleChanges: [
      'Care for sacred Tulsi and green indoor plants; practice truthful, articulate, and compassionate speech.',
      'Dedicate 30 minutes daily to reading scriptures, journaling, or sharpening analytical skills.',
      'Maintain impeccable oral hygiene and practice evening digital detox to soothe the nervous system.',
    ],
    charityDana: 'Feed fresh green grass/spinach to cows (Gau-Seva) and donate green moong dal or notebooks to students on Wednesdays.',
    vastuDirection: 'North (Uttara) — Keep your study desk or treasury in the North facing North or East.',
    lalKitabUpay: 'Pierce nose/ear or keep an alum (Phitkari) piece for oral hygiene; gift green clothes/bangles to young girls (Kanyas).',
  },
  Guru: {
    planet: 'Guru',
    englishName: 'Jupiter',
    sanskritTitle: 'Devaguru Brihaspati (Jeevakaraka)',
    rulingDay: 'Thursday (Guruvar)',
    deity: 'Lord Dakshinamurthy, Lord Vishnu & Brihaspati',
    beejMantra: 'ॐ ग्रां ग्रीं ग्रौं सः गुरवे नमः (Om Gram Greem Groum Sah Gurave Namah)',
    gayatriMantra: 'ॐ वृषभध्वजाय विद्महे क्रुणिहस्ताय धीमहि तन्नो गुरुः प्रचोदयात्',
    stotra: 'Sri Guru Paduka Stotram & Vishnu Sahasranama',
    japaCount: '108 times daily (19,000 in 40-day Anushthan)',
    bestTime: 'Thursday morning during Brahma Muhurta facing North-East',
    primaryGemstone: 'Ceylon Yellow Sapphire (Pukhraj)',
    substituteGem: 'Natural Golden Topaz or Citrine (Sunela)',
    gemWeight: '5.25 – 6.25 Ratti (approx. 4.7 – 5.6 Carats)',
    gemMetal: 'Yellow Gold',
    gemFinger: 'Index Finger (Right Hand)',
    rudraksha: '5 Mukhi Rudraksha',
    lifestyleChanges: [
      'Apply a pinch of Kesar (saffron) or Haldi (turmeric) tilak on your forehead and navel every morning after bath.',
      'Honor teachers, mentors, and spiritual elders; never speak cynically about dharma or sacred traditions.',
      'Water a Banana or Peepal tree on Thursdays and maintain a clean, sattvic diet on Guruvar.',
    ],
    charityDana: 'Donate chana dal (Bengal gram), turmeric, yellow bananas, saffron, or sacred books on Thursdays.',
    vastuDirection: 'North-East (Ishanya) — Keep the North-East corner sacred, spotless, and free of heavy storage.',
    lalKitabUpay: 'Apply saffron tilak daily for 43 days; offer yellow chana dal and jaggery to a cow on Thursdays.',
  },
  Shukra: {
    planet: 'Shukra',
    englishName: 'Venus',
    sanskritTitle: 'Shukracharya (Kalatrakaraka)',
    rulingDay: 'Friday (Shukravar)',
    deity: 'Goddess Mahalakshmi & Maa Lalita Tripurasundari',
    beejMantra: 'ॐ द्रां द्रीं द्रौं सः शुक्राय नमः (Om Dram Dreem Droum Sah Shukraya Namah)',
    gayatriMantra: 'ॐ अश्वध्वजाय विद्महे धनुर्हस्ताय धीमहि तन्नो शुक्रः प्रचोदयात्',
    stotra: 'Sri Suktam (Rigveda) & Kanakadhara Stotram',
    japaCount: '108 times daily (16,000 in 40-day Anushthan)',
    bestTime: 'Friday morning at sunrise or evening Pradosha facing South-East',
    primaryGemstone: 'Natural Diamond (Heera) or White Sapphire',
    substituteGem: 'Natural White Zircon (Jarkan) or Opal',
    gemWeight: '0.50 – 1.00 Carat (Diamond) or 5.25 Ratti (Opal/White Sapphire)',
    gemMetal: 'Platinum, Silver, or White Gold',
    gemFinger: 'Middle or Ring Finger (Right Hand)',
    rudraksha: '6 Mukhi Rudraksha',
    lifestyleChanges: [
      'Wear freshly laundered, neat attire daily; use natural rose, sandalwood, or mogra attar (fragrance).',
      'Treat your spouse and women in the household with utmost dignity, gentleness, and appreciation.',
      'Keep your bedroom and living space aesthetically harmonious, fragrant, and free of torn fabrics.',
    ],
    charityDana: 'Donate white rice Kheer, pure cow ghee, camphor, curd, or white silk/cotton cloth on Fridays.',
    vastuDirection: 'South-East (Agneya) — Light a pure cow-ghee lamp with camphor in the evening.',
    lalKitabUpay: 'Feed green fodder and jaggery to a white cow on Fridays; donate pure cow ghee and camphor at a temple.',
  },
  Shani: {
    planet: 'Shani',
    englishName: 'Saturn',
    sanskritTitle: 'Shani Deva (Karmakaraka)',
    rulingDay: 'Saturday (Shanivar)',
    deity: 'Lord Shani Deva, Lord Hanuman & Kaal Bhairava',
    beejMantra: 'ॐ प्रां प्रीं प्रौं सः शनैश्चराय नमः (Om Pram Preem Proum Sah Shanaishcharaya Namah)',
    gayatriMantra: 'ॐ काकध्वजाय विद्महे खड्गहस्ताय धीमहि तन्नो मन्दः प्रचोदयात्',
    stotra: 'Dasharatha Krit Shani Stotra & Sri Hanuman Chalisa',
    japaCount: '108 times daily (23,000 in 40-day Anushthan)',
    bestTime: 'Saturday evening after sunset facing West',
    primaryGemstone: 'Ceylon Blue Sapphire (Neelam — Strict 7-day trial required)',
    substituteGem: 'Natural Amethyst (Jamuniya) or Lapis Lazuli',
    gemWeight: '4.25 – 5.25 Ratti (approx. 3.8 – 4.7 Carats)',
    gemMetal: 'Panchdhatu or Pure Silver',
    gemFinger: 'Middle Finger (Right Hand)',
    rudraksha: '7 Mukhi or 14 Mukhi Rudraksha',
    lifestyleChanges: [
      'Practice strict punctuality, humility, and patience; always pay laborers, drivers, and domestic staff fairly and on time.',
      'Perform warm sesame oil (Til Taila) foot and joint massage before bath on Saturdays; avoid alcohol and tamasic habits.',
      'Light a sesame/mustard oil diya under a Peepal tree on Saturday evenings and walk 7 parikramas silently.',
    ],
    charityDana: 'Donate black urad dal, black sesame seeds (Til), mustard oil, iron utensils, or footwear to the needy on Saturdays.',
    vastuDirection: 'West (Paschima) — Keep storage areas organized, dark-free, and free of rusted iron scrap.',
    lalKitabUpay: 'Perform Chhaya-Patra Dana (view your reflection in a bowl of mustard oil and donate it) on 7 consecutive Saturdays.',
  },
  Rahu: {
    planet: 'Rahu',
    englishName: 'North Node',
    sanskritTitle: 'Rahu Graha (Chhaya Graha)',
    rulingDay: 'Saturday / Wednesday Night',
    deity: 'Goddess Maa Durga & Maa Saraswati',
    beejMantra: 'ॐ भ्रां भ्रीं भ्रौं सः राहवे नमः (Om Bhram Bhreem Bhroum Sah Rahave Namah)',
    gayatriMantra: 'ॐ नाकध्वजाय विद्महे पद्महस्ताय धीमहि तन्नो राहुः प्रचोदयात्',
    stotra: 'Sri Durga Kavach & Siddha Kunjika Stotram',
    japaCount: '108 times daily (18,000 in 40-day Anushthan)',
    bestTime: 'After sunset during Pradosha or Rahu Kaal facing South-West',
    primaryGemstone: 'Ceylon Hessonite Garnet (Gomed — Only if Rahu is favorable in Kendra/Upachaya)',
    substituteGem: 'Natural Spessartite or Agate (Hakik)',
    gemWeight: '6.25 Ratti (approx. 5.6 Carats)',
    gemMetal: 'Pure Silver or Ashtadhatu',
    gemFinger: 'Middle Finger (Right Hand)',
    rudraksha: '8 Mukhi Rudraksha',
    lifestyleChanges: [
      'Keep electronic devices away from your bed at night; maintain fixed sleep/wake hours to prevent mental restlessness.',
      'Practice daily Anulom-Vilom and Bhramari Pranayama to clear mental fog, anxiety, and overthinking.',
      'Eat meals in the kitchen or dining area with calm focus rather than on the bed.',
    ],
    charityDana: 'Feed seven types of grains (Satnaja) to birds daily; donate whole coconuts, black/blue blankets, or radishes on Saturdays.',
    vastuDirection: 'South-West (Nairutya) — Keep the South-West heavy, stable, and free of faulty electronics.',
    lalKitabUpay: 'Keep a small solid silver elephant in the home/office; float 4 dry coconuts in flowing water on a Saturday.',
  },
  Ketu: {
    planet: 'Ketu',
    englishName: 'South Node',
    sanskritTitle: 'Ketu Graha (Mokshakaraka)',
    rulingDay: 'Tuesday / Thursday',
    deity: 'Lord Maha Ganapati & Lord Matsya',
    beejMantra: 'ॐ स्रां स्रीं स्रौं सः केतवे नमः (Om Sram Sreem Sroum Sah Ketave Namah)',
    gayatriMantra: 'ॐ अश्वध्वजाय विद्महे शूलहस्ताय धीमहि तन्नो केतुः प्रचोदयात्',
    stotra: 'Sankat Nashan Ganesha Stotra & Ganapati Atharvashirsha',
    japaCount: '108 times daily (17,000 in 40-day Anushthan)',
    bestTime: 'Early morning Brahma Muhurta or sunset facing North-East',
    primaryGemstone: 'Chrysoberyl Cat’s Eye (Lehsuniya — Only under strict dasha guidance)',
    substituteGem: 'Tiger’s Eye or Turquoise',
    gemWeight: '5.25 Ratti (approx. 4.7 Carats)',
    gemMetal: 'Pure Silver or Gold',
    gemFinger: 'Middle or Little Finger (Right Hand)',
    rudraksha: '9 Mukhi Rudraksha',
    lifestyleChanges: [
      'Offer 21 blades of fresh Durva grass to Lord Ganesha on Wednesdays and practice silent Dhyana (meditation).',
      'Show compassion and feed stray dogs regularly; avoid sudden detachment or isolating yourself from family.',
      'Apply a light saffron-sandalwood tilak on the forehead and behind the ear.',
    ],
    charityDana: 'Donate two-colored (black & white) blankets, sesame-jaggery laddoos, or warm clothes to needy ascetics/shelters.',
    vastuDirection: 'North-East & Staircase — Keep prayer altar and staircases well-lit and sacred.',
    lalKitabUpay: 'Feed sweet chapatis/milk to a two-colored dog; donate black-and-white sesame seeds at a shrine.',
  },
  Lagna: {
    planet: 'Surya',
    englishName: 'Ascendant',
    sanskritTitle: 'Janma Lagna',
    rulingDay: 'Sunday',
    deity: 'Ishta Devata',
    beejMantra: 'ॐ तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्',
    gayatriMantra: 'Savitri Gayatri Mantra',
    stotra: 'Gayatri Stotram',
    japaCount: '108 times daily',
    bestTime: 'Brahma Muhurta',
    primaryGemstone: 'Lagna Lord Gemstone',
    substituteGem: 'Clear Quartz (Sphatik)',
    gemWeight: '5.25 Ratti',
    gemMetal: 'Gold / Silver',
    gemFinger: 'Ring Finger',
    rudraksha: '5 Mukhi Rudraksha',
    lifestyleChanges: ['Follow sattvic Dinacharya'],
    charityDana: 'Anna-Dana (Feeding the hungry)',
    vastuDirection: 'East / North-East',
    lalKitabUpay: 'Honor parents and elders daily.',
  },
};

const RASI_LORD_GRAHA: Record<number, GrahaName> = {
  1: 'Mangal',  // Mesha
  2: 'Shukra',  // Vrishabha
  3: 'Budha',   // Mithuna
  4: 'Chandra', // Karka
  5: 'Surya',   // Simha
  6: 'Budha',   // Kanya
  7: 'Shukra',  // Tula
  8: 'Mangal',  // Vrishchika
  9: 'Guru',    // Dhanu
  10: 'Shani',  // Makara
  11: 'Shani',  // Kumbha
  12: 'Guru',   // Meena
};

type GemstoneGoalId = 'job-business' | 'family-harmony' | 'good-education' | 'good-wealth';

interface OptionalBeneficialGemstone {
  id: string;
  gemName: string;
  sanskritName: string;
  rulingPlanet: GrahaName | 'Universal';
  benefitArea: string;
  goals: GemstoneGoalId[];
  whyBeneficial: string;
  primaryCostTier: string;
  lesserCostAlternatives: string[];
  savingsNote: string;
  alternativeHowToWear: string;
  isUniversalSafe?: boolean;
}

const BENEFICIAL_OPTIONAL_GEMSTONES: OptionalBeneficialGemstone[] = [
  {
    id: 'diamond',
    gemName: 'Natural Diamond (Heera)',
    sanskritName: 'Vajra Ratna',
    rulingPlanet: 'Shukra',
    benefitArea: 'Wealth, Brand Prestige, Luxury & Spouse Harmony',
    goals: ['job-business', 'family-harmony', 'good-wealth'],
    whyBeneficial:
      'Elevates executive charm, client attraction in business, luxury cashflow, and sweetness in marital/family bonds.',
    primaryCostTier: 'Premium Investment (0.50–1.00 Ct)',
    lesserCostAlternatives: [
      'Natural White Zircon (Jarkan)',
      'White Topaz (Safed Pukhraj)',
      'Australian White Opal',
    ],
    savingsNote: '80%–92% lower cost than Diamond while carrying Venusian lustre & wealth attraction',
    alternativeHowToWear: '5.25 Ratti in Silver or White Gold · Ring/Middle Finger · Friday morning',
  },
  {
    id: 'opal',
    gemName: 'Australian / Fire Opal (Upala)',
    sanskritName: 'Shukra Uparatna / Opal',
    rulingPlanet: 'Shukra',
    benefitArea: 'Family Harmony, Marital Warmth & Steady Prosperity',
    goals: ['family-harmony', 'good-wealth', 'job-business'],
    whyBeneficial:
      'Softens domestic friction, deepens affection between spouse and family members, and attracts creative income and comfortable wealth.',
    primaryCostTier: 'Mid-High Tier (Natural Australian Opal)',
    lesserCostAlternatives: [
      'White Moonstone (Chandrakanta)',
      'Rose Quartz (Family Harmony)',
      'Clear Sphatik / White Hakik',
    ],
    savingsNote: '65%–85% lower cost with soothing, conflict-calming domestic energy',
    alternativeHowToWear: '5.25–7.25 Ratti in Sterling Silver · Ring Finger · Friday morning',
    isUniversalSafe: true,
  },
  {
    id: 'yellow-sapphire',
    gemName: 'Yellow Sapphire (Pukhraj)',
    sanskritName: 'Pushparaga Ratna',
    rulingPlanet: 'Guru',
    benefitArea: 'Good Wealth, Higher Education & Executive Promotion',
    goals: ['good-wealth', 'good-education', 'job-business', 'family-harmony'],
    whyBeneficial:
      'The premier Vedic stone for expanding savings, ethical wealth, higher degrees, wise family counsel, and senior-level career growth.',
    primaryCostTier: 'High Cost Tier (Natural Ceylon Pukhraj)',
    lesserCostAlternatives: [
      'Natural Citrine (Sunela)',
      'Yellow Topaz (Sunehla)',
      'Yellow Tourmaline / Pyrite',
    ],
    savingsNote: '75%–90% lower cost; Sunela Citrine is revered as the Merchant’s Stone for cashflow & study clarity',
    alternativeHowToWear: '6.25 Ratti in Gold or Brass (Panchdhatu) · Index Finger · Thursday morning',
  },
  {
    id: 'emerald',
    gemName: 'Emerald (Panna)',
    sanskritName: 'Marakata Ratna',
    rulingPlanet: 'Budha',
    benefitArea: 'Business Scaling, Good Education & Smart Finance',
    goals: ['job-business', 'good-education', 'good-wealth'],
    whyBeneficial:
      'Sharpens analytical recall for students, strengthens negotiation in trade/corporate roles, and opens multiple income channels.',
    primaryCostTier: 'High Cost Tier (Zambian / Colombian Panna)',
    lesserCostAlternatives: [
      'Natural Peridot (Zabargad)',
      'Green Onyx (Harit Onyx)',
      'Green Aventurine / Green Fluorite',
    ],
    savingsNote: '75%–90% lower cost; Peridot & Green Onyx strongly support exams, memory, and business deals',
    alternativeHowToWear: '5.25–6.25 Ratti in Silver or Gold · Little Finger · Wednesday morning',
  },
  {
    id: 'ruby',
    gemName: 'Ruby (Manikya)',
    sanskritName: 'Padmaraga Ratna',
    rulingPlanet: 'Surya',
    benefitArea: 'Heights in Job, Authority, Leadership & Status',
    goals: ['job-business'],
    whyBeneficial:
      'Boosts workplace authority, promotion readiness, government/corporate visibility, and decisive business leadership.',
    primaryCostTier: 'High Cost Tier (Natural Burma / African Ruby)',
    lesserCostAlternatives: [
      'Red Garnet (Tamda)',
      'Red Spinel (Laaladi)',
      'Natural Sunstone / Tiger’s Eye',
    ],
    savingsNote: '80%–92% lower cost; Red Garnet and Sunstone build steady career confidence',
    alternativeHowToWear: '5.25–6.25 Ratti in Copper or Gold · Ring Finger · Sunday sunrise',
  },
  {
    id: 'pearl',
    gemName: 'South Sea / Basra Pearl (Moti)',
    sanskritName: 'Mukta Ratna',
    rulingPlanet: 'Chandra',
    benefitArea: 'Family Peace, Calm Study Focus & Emotional Bonding',
    goals: ['family-harmony', 'good-education'],
    whyBeneficial:
      'Cools household arguments, strengthens empathy with parents and children, and calms exam anxiety for focused learning.',
    primaryCostTier: 'Mid-High Tier (Natural Unbleached Pearl)',
    lesserCostAlternatives: [
      'Rainbow / White Moonstone',
      'Freshwater Cultured Pearl',
      'White Jade / Mother of Pearl',
    ],
    savingsNote: '70%–85% lower cost; Moonstone brings peaceful communication at home',
    alternativeHowToWear: '6.25–7.25 Ratti in Sterling Silver · Little Finger · Monday evening',
    isUniversalSafe: true,
  },
  {
    id: 'blue-sapphire',
    gemName: 'Blue Sapphire (Neelam)',
    sanskritName: 'Indraneela Ratna',
    rulingPlanet: 'Shani',
    benefitArea: 'Career Breakthroughs, Scale & Asset Wealth',
    goals: ['job-business', 'good-wealth'],
    whyBeneficial:
      'Accelerates long-term career climb, industrial/tech execution, and real-estate wealth; safer alternatives prevent intense Saturn shock.',
    primaryCostTier: 'High Cost Tier (Ceylon Neelam — strict trial needed)',
    lesserCostAlternatives: [
      'Natural Amethyst (Katela / Jamuniya)',
      'Natural Iolite (Neeli / Kaka-Neeli)',
      'Lapis Lazuli (Lajward)',
    ],
    savingsNote: '80%–93% lower cost and universally gentler for discipline, focus, and career stability',
    alternativeHowToWear: '6.25 Ratti in Silver or Panchdhatu · Middle Finger · Saturday evening',
  },
  {
    id: 'citrine-pyrite',
    gemName: 'Citrine (Sunela) & Golden Pyrite Duo',
    sanskritName: 'Subha Dhana-Karaka Uparatna',
    rulingPlanet: 'Universal',
    benefitArea: 'Business Cashflow, Good Wealth & Study Clarity',
    goals: ['good-wealth', 'job-business', 'good-education'],
    whyBeneficial:
      'A classic low-cost abundance pairing: Sunela (Citrine) lifts Jupiterian fortune and exam clarity while Pyrite magnetizes business revenue without planetary side effects.',
    primaryCostTier: 'Budget-Friendly Tier (High-Grade Natural Crystal)',
    lesserCostAlternatives: [
      'Green Aventurine (Stone of Opportunity)',
      'Golden Tiger’s Eye (Business Courage)',
      'Yellow Calcite',
    ],
    savingsNote: '90%+ more affordable than primary Ratnas and safe for daily desk or bracelet wear',
    alternativeHowToWear: 'Ring, Bracelet, or Work-Desk Crystal · Thursday morning',
    isUniversalSafe: true,
  },
  {
    id: 'rosequartz-fluorite',
    gemName: 'Turquoise (Feroza), Rose Quartz & Green Fluorite',
    sanskritName: 'Sarva-Hitakari Harmonizers',
    rulingPlanet: 'Universal',
    benefitArea: 'Family Love, Exam Concentration & Career Protection',
    goals: ['family-harmony', 'good-education', 'job-business'],
    whyBeneficial:
      'Turquoise shields business travel, Rose Quartz dissolves family tension and strengthens empathy, and Green Fluorite sharply improves study concentration.',
    primaryCostTier: 'Economical Tier (Natural Crystal / Feroza)',
    lesserCostAlternatives: [
      'Clear Quartz (Sphatik Mala/Pendant)',
      'Green Jade',
      'White Moonstone',
    ],
    savingsNote: 'Highly economical and 100% safe across all 12 Ascendants with zero dosha risk',
    alternativeHowToWear: 'Silver Pendant, Bracelet, or Study-Desk Sphere · Friday/Wednesday morning',
    isUniversalSafe: true,
  },
];

export function UpayRemediesTab({
  activeProfileId,
  profiles,
  initialDeck,
  onNavigateToDasha,
  onNavigateToBirthCharts,
}: UpayRemediesTabProps) {
  const currentProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];

  const [gemFilter, setGemFilter] = useState<
    'all' | 'job-business' | 'family-harmony' | 'good-education' | 'good-wealth' | 'chart-safe'
  >('all');

  // Deck of Cards selector
  const [selectedDeck, setSelectedDeck] = useState<
    'kundali' | 'dasha' | 'gemstones' | 'lifestyle' | 'all'
  >(() => {
    if (initialDeck === 'challenges' || initialDeck === 'kundali') return 'kundali';
    if (initialDeck === 'dasha') return 'dasha';
    if (initialDeck === 'gemstones') return 'gemstones';
    if (initialDeck === 'lifestyle') return 'lifestyle';
    if (initialDeck === 'all') return 'all';
    return 'kundali';
  });

  useEffect(() => {
    if (initialDeck) {
      if (initialDeck === 'challenges' || initialDeck === 'kundali') {
        setSelectedDeck('kundali');
      } else {
        setSelectedDeck(initialDeck as any);
      }
    }
  }, [initialDeck]);

  // Interactive daily checklist state
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    morningMantra: true,
    dashaRemedy: false,
    lifestyleSadhana: false,
    weeklyDana: false,
  });

  // AI Personalized Synthesis state
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [aiUpayData, setAiUpayData] = useState<{
    headline: string;
    diagnosticSummary: string;
    mantraSadhana: string;
    gemstoneGuidance: string;
    lifestyleAndKarma: string;
    lalKitabSpecialUpay: string;
  } | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    setAiUpayData(null);
    setAiError(null);
  }, [activeProfileId]);

  // 1. Compute Natal Chart, Shadbala, Dasha & Sade Sati for current profile
  const astroDiagnostics = useMemo(() => {
    const birthDate = currentProfile?.birthDate || '1990-05-18';
    const birthTime = currentProfile?.birthTime || '07:30';
    const lat = currentProfile?.latitude ?? 28.6139;
    const lng = currentProfile?.longitude ?? 77.209;

    const birthDateTime = new Date(`${birthDate}T${birthTime}:00`);
    const natalCalc = calculatePlanetaryPositions(birthDateTime, lat, lng);
    const transitCalc = calculatePlanetaryPositions(new Date(), lat, lng);

    const lagnaRasi = natalCalc.lagnaRasi || 1;
    const lagnaRasiObj = VEDIC_RASIS[lagnaRasi - 1] || VEDIC_RASIS[0];
    const natalMoon = natalCalc.planets.find((p) => p.name === 'Chandra') || natalCalc.planets[1];
    const moonRasi = natalMoon?.rasiNumber || 1;
    const moonRasiObj = VEDIC_RASIS[moonRasi - 1] || VEDIC_RASIS[0];
    const natalMoonTotalDeg = (moonRasi - 1) * 30 + (natalMoon?.degree || 15);
    const nakshatra = natalMoon?.nakshatra || 'Rohini';

    // Vimshottari Dasha & Antardasha
    const vimshottari = calculateVimshottariDasha(natalMoonTotalDeg, birthDate);
    const mahaLord = vimshottari.currentLord;
    const mahaInfo =
      vimshottari.cycle.find((c) => c.planet === mahaLord) || vimshottari.cycle[0];
    const antardashas = calculateAntardashas(
      mahaLord,
      mahaInfo.durationYears,
      mahaInfo.startAge,
      birthDate
    );
    const antarInfo = antardashas.find((a) => a.isCurrent) || antardashas[0];
    const antarLord = antarInfo.planet;

    // Shadbala strengths
    const shadbalaList = calculatePlanetShadbala(natalCalc.planets, birthTime);

    // Sade Sati check
    const transitShani = transitCalc.planets.find((p) => p.name === 'Shani') || transitCalc.planets[7];
    const sadeSati = checkSadeSati(moonRasi, transitShani.rasiNumber);

    // Detect Specific Natal Chart Challenges
    const challenges: {
      id: string;
      planet: GrahaName;
      badge: string;
      severity: 'High Priority' | 'Moderate Priority';
      challengeTitle: string;
      diagnosticReason: string;
      remedyMaster: GrahaRemedyMaster;
      specificAction: string;
    }[] = [];

    // A. Planets in Dusthana Houses (6th Ari, 8th Randhra, 12th Vyaya)
    const dusthanaPlanets = natalCalc.planets.filter(
      (p) => p.name !== 'Lagna' && [6, 8, 12].includes(p.house)
    );
    for (const dp of dusthanaPlanets) {
      const houseName =
        dp.house === 6
          ? '6th House (Ari / Roga-Runa-Shatru Bhava)'
          : dp.house === 8
          ? '8th House (Randhra / Transformation & Obstacles Bhava)'
          : '12th House (Vyaya / Expenditure & Liberation Bhava)';

      challenges.push({
        id: `dusthana-${dp.name}`,
        planet: dp.name,
        badge: `Dusthana H${dp.house} Placement`,
        severity: dp.house === 8 ? 'High Priority' : 'Moderate Priority',
        challengeTitle: `${dp.name} (${dp.englishName}) in ${houseName} (${dp.rasiName})`,
        diagnosticReason: `Natal ${dp.name} occupies the ${dp.house}th house (${dp.rasiName} at ${dp.degree}°${dp.minute}'). In Parashari Jyotish, Dusthana placement requires conscious pacification to protect ${dp.englishName}'s significations and prevent energy drain during its Dasha/Antardasha.`,
        remedyMaster: GRAHA_REMEDY_MASTER[dp.name],
        specificAction: `Avoid wearing ${dp.name}'s primary gemstone without trial; instead pacify via ${GRAHA_REMEDY_MASTER[dp.name].rulingDay} Dana (${GRAHA_REMEDY_MASTER[dp.name].charityDana}) and daily Beej Mantra.`,
      });
    }

    // B. Shadbala Weak / Moderate Planets (sorted by lowest strengthRatio)
    const sortedByWeakShadbala = [...shadbalaList].sort(
      (a, b) => a.strengthRatio - b.strengthRatio
    );
    for (const sb of sortedByWeakShadbala.slice(0, 3)) {
      if (!challenges.some((c) => c.planet === sb.planet)) {
        challenges.push({
          id: `shadbala-${sb.planet}`,
          planet: sb.planet,
          badge: `Shadbala ${sb.strengthRatio}% (${sb.totalRupas}R)`,
          severity: sb.strengthRatio < 95 ? 'High Priority' : 'Moderate Priority',
          challengeTitle: `${sb.planet} (${sb.englishName}) Shadbala Fortification — Weakest in ${sb.weakestBalaName}`,
          diagnosticReason: `Natal ${sb.planet} in H${sb.house} (${sb.rasiName}) measures ${sb.totalRupas} Rupas (${sb.strengthRatio}% of Parashari threshold), with its lowest component being ${sb.weakestBalaName}. Strengthening ${sb.planet} unlocks steadier results in House ${sb.house}.`,
          remedyMaster: GRAHA_REMEDY_MASTER[sb.planet],
          specificAction: sb.weakestBalaTip,
        });
      }
    }

    // C. Retrograde (Vakri) or Nodal Axis Challenge
    const rahuPos = natalCalc.planets.find((p) => p.name === 'Rahu');
    const ketuPos = natalCalc.planets.find((p) => p.name === 'Ketu');
    if (rahuPos && ketuPos && !challenges.some((c) => c.planet === 'Rahu')) {
      challenges.push({
        id: 'nodal-axis',
        planet: 'Rahu',
        badge: `Rahu H${rahuPos.house} / Ketu H${ketuPos.house} Axis`,
        severity: 'Moderate Priority',
        challengeTitle: `Nodal Karmic Axis: Rahu in H${rahuPos.house} (${rahuPos.rasiName}) & Ketu in H${ketuPos.house} (${ketuPos.rasiName})`,
        diagnosticReason: `The Rahu–Ketu nodal axis across Houses ${rahuPos.house} and ${ketuPos.house} represents your primary Prarabdha karmic pendulum between worldly ambition (H${rahuPos.house}) and spiritual detachment (H${ketuPos.house}).`,
        remedyMaster: GRAHA_REMEDY_MASTER.Rahu,
        specificAction: `Balance H${rahuPos.house} ambition with H${ketuPos.house} contentment; practice evening Pranayama, feed 7 grains to birds, and worship Maa Durga & Lord Ganesha.`,
      });
    }

    // Trikona & Goal-Specific House Lords from Natal Lagna
    const house1Rasi = lagnaRasi;
    const house2Rasi = ((lagnaRasi - 1 + 1) % 12) + 1;
    const house4Rasi = ((lagnaRasi - 1 + 3) % 12) + 1;
    const house5Rasi = ((lagnaRasi - 1 + 4) % 12) + 1;
    const house7Rasi = ((lagnaRasi - 1 + 6) % 12) + 1;
    const house9Rasi = ((lagnaRasi - 1 + 8) % 12) + 1;
    const house10Rasi = ((lagnaRasi - 1 + 9) % 12) + 1;
    const house11Rasi = ((lagnaRasi - 1 + 10) % 12) + 1;

    const lagnaLord = RASI_LORD_GRAHA[house1Rasi] || 'Surya';
    const secondLord = RASI_LORD_GRAHA[house2Rasi] || 'Budha';
    const fourthLord = RASI_LORD_GRAHA[house4Rasi] || 'Chandra';
    const fifthLord = RASI_LORD_GRAHA[house5Rasi] || 'Guru';
    const seventhLord = RASI_LORD_GRAHA[house7Rasi] || 'Shukra';
    const ninthLord = RASI_LORD_GRAHA[house9Rasi] || 'Guru';
    const tenthLord = RASI_LORD_GRAHA[house10Rasi] || 'Shani';
    const eleventhLord = RASI_LORD_GRAHA[house11Rasi] || 'Shani';

    // Dusthana Lords (6th, 8th, 12th House Lords from Lagna — Gemstones to Avoid)
    const house6Rasi = ((lagnaRasi - 1 + 5) % 12) + 1;
    const house8Rasi = ((lagnaRasi - 1 + 7) % 12) + 1;
    const house12Rasi = ((lagnaRasi - 1 + 11) % 12) + 1;

    const trishadayaDusthanaLords = Array.from(
      new Set([
        RASI_LORD_GRAHA[house6Rasi],
        RASI_LORD_GRAHA[house8Rasi],
        RASI_LORD_GRAHA[house12Rasi],
      ])
    ).filter((g) => g !== lagnaLord && g !== fifthLord && g !== ninthLord);

    const mahaPlanetPos = natalCalc.planets.find((p) => p.name === mahaLord);
    const antarPlanetPos = natalCalc.planets.find((p) => p.name === antarLord);

    // Natal Doshas Diagnostics
    const mangalPos = natalCalc.planets.find((p) => p.name === 'Mangal');
    const marsHouse = mangalPos?.house || 1;
    const isManglik = [1, 2, 4, 7, 8, 12].includes(marsHouse);
    const isManglikCancelled =
      (marsHouse === 1 && mangalPos?.rasiNumber === 1) ||
      (marsHouse === 8 && mangalPos?.rasiNumber === 8) ||
      (marsHouse === 4 && mangalPos?.rasiNumber === 4);

    const physicalPlanets = natalCalc.planets.filter(
      (p) => !['Rahu', 'Ketu', 'Lagna'].includes(p.name)
    );
    const rahuRasi = rahuPos?.rasiNumber || 1;
    const ketuRasi = ketuPos?.rasiNumber || 7;
    const allBetween = physicalPlanets.every((p) => {
      const r = p.rasiNumber;
      return rahuRasi < ketuRasi
        ? r >= rahuRasi && r <= ketuRasi
        : r >= rahuRasi || r <= ketuRasi;
    });
    const hasKaalSarp = allBetween;

    const suryaPos = natalCalc.planets.find((p) => p.name === 'Surya');
    const shaniPos = natalCalc.planets.find((p) => p.name === 'Shani');
    const hasPitraDosha =
      (suryaPos && rahuPos && suryaPos.house === rahuPos.house) ||
      (suryaPos && ketuPos && suryaPos.house === ketuPos.house) ||
      (suryaPos && shaniPos && suryaPos.house === shaniPos.house) ||
      (rahuPos && rahuPos.house === 9);

    const moonHouse = natalMoon?.house || 1;
    const house2FromMoon = (moonHouse % 12) + 1;
    const house12FromMoon = ((moonHouse + 10) % 12) + 1;
    const planetsNearMoon = physicalPlanets.filter(
      (p) =>
        p.name !== 'Chandra' && (p.house === house2FromMoon || p.house === house12FromMoon)
    );
    const hasKemadruma = planetsNearMoon.length === 0;

    return {
      lagnaRasi,
      lagnaRasiObj,
      moonRasi,
      moonRasiObj,
      nakshatra,
      mahaLord,
      mahaInfo,
      mahaPlanetPos,
      antarLord,
      antarInfo,
      antarPlanetPos,
      sadeSati,
      shadbalaList,
      challenges,
      lagnaLord,
      secondLord,
      fourthLord,
      fifthLord,
      seventhLord,
      ninthLord,
      tenthLord,
      eleventhLord,
      trishadayaDusthanaLords,
      house5RasiName: VEDIC_RASIS[house5Rasi - 1]?.sanskritName || 'Simha',
      house9RasiName: VEDIC_RASIS[house9Rasi - 1]?.sanskritName || 'Dhanu',
      doshas: {
        manglik: {
          isPresent: isManglik,
          isCancelled: isManglikCancelled,
          house: marsHouse,
          rasiName: mangalPos?.rasiName || 'Mesha',
        },
        kaalSarp: { isPresent: hasKaalSarp },
        pitra: { isPresent: !!hasPitraDosha },
        kemadruma: { isPresent: hasKemadruma },
      },
    };
  }, [currentProfile]);

  const mahaRemedy = GRAHA_REMEDY_MASTER[astroDiagnostics.mahaLord];
  const antarRemedy = GRAHA_REMEDY_MASTER[astroDiagnostics.antarLord];

  const handleGenerateAiUpay = async () => {
    setIsLoadingAi(true);
    setAiError(null);
    try {
      const res = await fetch('/api/astrology/upay-remedies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: currentProfile?.name || 'Seeker',
          birthDate: currentProfile?.birthDate || '1990-05-18',
          birthTime: currentProfile?.birthTime || '07:30',
          birthPlace: currentProfile?.place || 'New Delhi, India',
          lagnaRasi: astroDiagnostics.lagnaRasiObj.sanskritName,
          moonRasi: astroDiagnostics.moonRasiObj.sanskritName,
          nakshatra: astroDiagnostics.nakshatra,
          mahadashaLord: astroDiagnostics.mahaLord,
          antardashaLord: astroDiagnostics.antarLord,
          sadeSatiStatus: astroDiagnostics.sadeSati.inSadeSati
            ? `Active (${astroDiagnostics.sadeSati.phase})`
            : 'Not Active',
          natalChallenges: astroDiagnostics.challenges.map((c) => ({
            planet: c.planet,
            issue: c.challengeTitle,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to synthesize AI Upay protocol');
      }
      setAiUpayData(data);
    } catch (err: any) {
      console.error(err);
      setAiError('Cosmic AI channel is busy; full Parashari, Ratna & Lal Kitab remedies are active below.');
    } finally {
      setIsLoadingAi(false);
    }
  };

  const toggleCheck = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Deduplicated priority planets for Mantra & Lifestyle tables (Dasha Lords + Challenged Natal Planets)
  const priorityPlanets = useMemo(() => {
    const ordered: { planet: GrahaName; roleBadge: string }[] = [
      {
        planet: astroDiagnostics.mahaLord,
        roleBadge: `Active Mahadasha Lord (H${astroDiagnostics.mahaPlanetPos?.house || 1})`,
      },
    ];
    if (astroDiagnostics.antarLord !== astroDiagnostics.mahaLord) {
      ordered.push({
        planet: astroDiagnostics.antarLord,
        roleBadge: `Active Antardasha Sub-Lord (H${astroDiagnostics.antarPlanetPos?.house || 1})`,
      });
    }
    for (const ch of astroDiagnostics.challenges) {
      if (!ordered.some((o) => o.planet === ch.planet)) {
        ordered.push({
          planet: ch.planet,
          roleBadge: ch.badge,
        });
      }
    }
    if (!ordered.some((o) => o.planet === astroDiagnostics.lagnaLord)) {
      ordered.push({
        planet: astroDiagnostics.lagnaLord,
        roleBadge: `Lagna Lord (${astroDiagnostics.lagnaRasiObj.sanskritName})`,
      });
    }
    return ordered;
  }, [astroDiagnostics]);

  const DECK_TABS: { id: 'kundali' | 'dasha' | 'gemstones' | 'lifestyle' | 'all'; label: string }[] = [
    { id: 'kundali', label: 'Kundali Remedies' },
    { id: 'dasha', label: 'Dasha & Antardasha' },
    { id: 'gemstones', label: 'Gemstones & Rudraksha' },
    { id: 'lifestyle', label: 'Lal Kitab & Lifestyle' },
    { id: 'all', label: 'All Remedies' },
  ];

  const showKundali = selectedDeck === 'all' || selectedDeck === 'kundali' || selectedDeck === ('challenges' as any);
  const showDasha = selectedDeck === 'all' || selectedDeck === 'dasha';
  const showGemstones = selectedDeck === 'all' || selectedDeck === 'gemstones';
  const showLifestyle = selectedDeck === 'all' || selectedDeck === 'lifestyle';

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-5 text-stone-800">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-stone-200">
        <div>
          <h1 className="text-[18px] font-vedic font-bold text-stone-950">
            Vedic Upay &amp; Remedies
          </h1>
          <p className="text-[13px] text-stone-600">
            {astroDiagnostics.lagnaRasiObj.sanskritName} Lagna ({astroDiagnostics.lagnaLord}) · Moon in {astroDiagnostics.moonRasiObj.sanskritName} ({astroDiagnostics.nakshatra}) · Active Dasha: {astroDiagnostics.mahaLord} – {astroDiagnostics.antarLord}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleGenerateAiUpay}
            disabled={isLoadingAi}
            className="inline-flex items-center gap-1.5 bg-stone-900 hover:bg-stone-800 text-white text-[12px] font-semibold py-1.5 px-3 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            {isLoadingAi ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FFDCD5]" />
                <span>Synthesizing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-[#FFDCD5]" />
                <span>AI Upay Synthesis</span>
              </>
            )}
          </button>

          {onNavigateToDasha && (
            <button
              type="button"
              onClick={onNavigateToDasha}
              className="text-[12px] font-semibold text-[#9E2A33] hover:text-[#7A1C24] underline cursor-pointer"
            >
              View Dasha
            </button>
          )}
          {onNavigateToBirthCharts && (
            <button
              type="button"
              onClick={onNavigateToBirthCharts}
              className="text-[12px] font-semibold text-stone-700 hover:text-stone-950 underline cursor-pointer"
            >
              Charts
            </button>
          )}
        </div>
      </div>

      {/* FOLDER-STYLE DECK TABS */}
      <div className="flex items-end gap-1 border-b border-stone-300 overflow-x-auto">
        {DECK_TABS.map((tab) => {
          const isActive =
            selectedDeck === tab.id || (tab.id === 'kundali' && selectedDeck === ('challenges' as any));
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedDeck(tab.id)}
              className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                isActive
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* OPTIONAL AI SYNTHESIS */}
      {aiError && (
        <p className="text-[13px] text-[#9E2A33]">{aiError}</p>
      )}

      {aiUpayData && (
        <section className="space-y-2 pb-4 border-b border-stone-200 text-[13.5px] leading-relaxed">
          <h2 className="font-vedic font-bold text-stone-950 text-[15.5px]">
            {aiUpayData.headline}
          </h2>
          <p className="text-stone-700">{aiUpayData.diagnosticSummary}</p>
          <ul className="list-disc pl-5 space-y-1 text-stone-700">
            <li><strong className="text-stone-900">Mantra Sadhana:</strong> {aiUpayData.mantraSadhana}</li>
            <li><strong className="text-stone-900">Gemstone Guidance:</strong> {aiUpayData.gemstoneGuidance}</li>
            <li><strong className="text-stone-900">Lifestyle &amp; Karma:</strong> {aiUpayData.lifestyleAndKarma}</li>
            <li><strong className="text-stone-900">Lal Kitab Upay:</strong> {aiUpayData.lalKitabSpecialUpay}</li>
          </ul>
        </section>
      )}

      {/* 1. JANAM KUNDALI REMEDIES */}
      {showKundali && (
        <section className="space-y-4">
          <h2 className="font-vedic font-bold text-stone-950 text-[16px]">
            Janam Kundali Remedies &amp; Dosha Assessment
          </h2>

          {/* Natal Doshas Table */}
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3 w-48">Natal Dosha / Yoga</th>
                  <th className="py-2 px-3 w-36">Status</th>
                  <th className="py-2 px-3">Assessment &amp; Prescribed Pacification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                <tr>
                  <td className="py-2 px-3 font-medium text-stone-900">Manglik (Kuja) Dosha</td>
                  <td className="py-2 px-3 font-semibold text-stone-800">
                    {astroDiagnostics.doshas.manglik.isPresent
                      ? astroDiagnostics.doshas.manglik.isCancelled
                        ? 'Cancelled'
                        : `Active (H${astroDiagnostics.doshas.manglik.house})`
                      : 'Not Present'}
                  </td>
                  <td className="py-2 px-3 text-stone-700">
                    {astroDiagnostics.doshas.manglik.isPresent
                      ? `Mars in House ${astroDiagnostics.doshas.manglik.house} (${astroDiagnostics.doshas.manglik.rasiName}). Recite Hanuman Chalisa daily and offer red lentils on Tuesdays.`
                      : 'Mars is placed in non-Kuja houses. Marital harmony supported.'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-medium text-stone-900">Kaal Sarp Yoga</td>
                  <td className="py-2 px-3 font-semibold text-stone-800">
                    {astroDiagnostics.doshas.kaalSarp.isPresent ? 'Present' : 'Not Present'}
                  </td>
                  <td className="py-2 px-3 text-stone-700">
                    {astroDiagnostics.doshas.kaalSarp.isPresent
                      ? 'Planets hemmed between Rahu and Ketu. Perform Maha Mrityunjaya Japa and offer raw milk to Shiva Lingam on Mondays.'
                      : 'Planets are freely distributed outside the nodal axis. No Kaal Sarp constriction.'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-medium text-stone-900">Pitra Dosha</td>
                  <td className="py-2 px-3 font-semibold text-stone-800">
                    {astroDiagnostics.doshas.pitra.isPresent ? 'Indicated' : 'Clear'}
                  </td>
                  <td className="py-2 px-3 text-stone-700">
                    {astroDiagnostics.doshas.pitra.isPresent
                      ? 'Sun or 9th house influenced by Saturn or Nodes. Offer water to a Peepal tree and perform Anna-Dana on Amavasya days.'
                      : 'No severe nodal affliction on 9th house or Sun. Ancestral blessings favorable.'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 px-3 font-medium text-stone-900">Kemadruma Yoga</td>
                  <td className="py-2 px-3 font-semibold text-stone-800">
                    {astroDiagnostics.doshas.kemadruma.isPresent ? 'Present' : 'None / Cancelled'}
                  </td>
                  <td className="py-2 px-3 text-stone-700">
                    {astroDiagnostics.doshas.kemadruma.isPresent
                      ? 'Moon has no adjacent planets in 2nd/12th. Keep a pure silver piece with you and worship Lord Shiva.'
                      : 'Moon has planetary support on an adjacent house.'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Chart Challenges Table */}
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Planetary Focus &amp; Priority</th>
                  <th className="py-2 px-3">Chart Reason</th>
                  <th className="py-2 px-3">Mantra, Upay &amp; Lal Kitab Fix</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {astroDiagnostics.challenges.map((ch) => (
                  <tr key={ch.id} className="align-top">
                    <td className="py-2.5 px-3 min-w-[200px]">
                      <div className="font-semibold text-stone-950">{ch.challengeTitle}</div>
                      <div className="text-[12px] text-[#9E2A33] mt-0.5">
                        {ch.badge} · {ch.severity}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-stone-700">{ch.diagnosticReason}</td>
                    <td className="py-2.5 px-3 text-stone-700 space-y-1">
                      <div>
                        <strong className="text-stone-900">Action:</strong> {ch.specificAction}
                      </div>
                      <div>
                        <strong className="text-stone-900">Mantra ({ch.remedyMaster.rulingDay}):</strong>{' '}
                        {ch.remedyMaster.beejMantra}
                      </div>
                      <div>
                        <strong className="text-stone-900">Lal Kitab:</strong> {ch.remedyMaster.lalKitabUpay}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 2. DASHA & ANTARDASHA REMEDIES */}
      {showDasha && (
        <section className="space-y-4 pt-2 border-t border-stone-200 first:border-t-0 first:pt-0">
          <div>
            <h2 className="font-vedic font-bold text-stone-950 text-[16px]">
              Dasha &amp; Antardasha Remedies ({astroDiagnostics.mahaLord} – {astroDiagnostics.antarLord})
            </h2>
            <p className="text-[13px] text-stone-600">
              Active Window: {astroDiagnostics.antarInfo.startMonthYear} – {astroDiagnostics.antarInfo.endMonthYear}
            </p>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Active Period &amp; Planet</th>
                  <th className="py-2 px-3">Beej Mantra, Stotra &amp; Timing</th>
                  <th className="py-2 px-3">Dana, Rudraksha &amp; Lifestyle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 align-top">
                {[
                  {
                    role: `Mahadasha (${astroDiagnostics.mahaInfo.startMonthYear} – ${astroDiagnostics.mahaInfo.endMonthYear})`,
                    pos: astroDiagnostics.mahaPlanetPos,
                    remedy: mahaRemedy,
                  },
                  {
                    role: `Antardasha (${astroDiagnostics.antarInfo.startMonthYear} – ${astroDiagnostics.antarInfo.endMonthYear})`,
                    pos: astroDiagnostics.antarPlanetPos,
                    remedy: antarRemedy,
                  },
                ].map((row) => (
                  <tr key={row.role}>
                    <td className="py-2.5 px-3 min-w-[200px]">
                      <div className="font-semibold text-stone-950">
                        {row.remedy.sanskritTitle}
                      </div>
                      <div className="text-[12px] text-stone-600 mt-0.5">{row.role}</div>
                      <div className="text-[12px] text-[#9E2A33] mt-0.5">
                        Natal H{row.pos?.house || 1} ({row.pos?.rasiName || 'Mesha'}) · {row.remedy.rulingDay}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-stone-700 space-y-1">
                      <div className="font-medium text-stone-900">{row.remedy.beejMantra}</div>
                      <div>
                        <strong className="text-stone-900">Stotra:</strong> {row.remedy.stotra}
                      </div>
                      <div>
                        <strong className="text-stone-900">Best Time:</strong> {row.remedy.bestTime}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-stone-700 space-y-1">
                      <div>
                        <strong className="text-stone-900">Charity Dana:</strong> {row.remedy.charityDana}
                      </div>
                      <div>
                        <strong className="text-stone-900">Rudraksha &amp; Vastu:</strong> {row.remedy.rudraksha} · {row.remedy.vastuDirection}
                      </div>
                      <div>
                        <strong className="text-stone-900">Lal Kitab:</strong> {row.remedy.lalKitabUpay}
                      </div>
                      <ul className="list-disc pl-4 space-y-0.5 pt-1 text-[12.5px]">
                        {row.remedy.lifestyleChanges.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 3. GEMSTONES & RUDRAKSHA */}
      {showGemstones && (
        <section className="space-y-4 pt-2 border-t border-stone-200 first:border-t-0 first:pt-0">
          <div>
            <h2 className="font-vedic font-bold text-stone-950 text-[16px]">
              Ratna-Shastra (Gemstones) &amp; Rudraksha — {astroDiagnostics.lagnaRasiObj.sanskritName} Lagna
            </h2>
            <p className="text-[13px] text-stone-600">
              Primary Trikona gemstones (1st, 5th &amp; 9th lords) and budget-friendly Uparatna alternatives.
            </p>
          </div>

          {/* Trikona Stones Table */}
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Role &amp; Ruling Lord</th>
                  <th className="py-2 px-3">Primary Gemstone &amp; Purpose</th>
                  <th className="py-2 px-3">Budget Alternative &amp; Rudraksha</th>
                  <th className="py-2 px-3">Weight, Metal &amp; Timing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 align-top">
                {[
                  {
                    role: 'Life Stone (1st House)',
                    rasiLabel: `${astroDiagnostics.lagnaRasiObj.sanskritName} Lagna`,
                    lord: astroDiagnostics.lagnaLord,
                    purpose: 'Immunity, confidence, longevity, and general protection.',
                    master: GRAHA_REMEDY_MASTER[astroDiagnostics.lagnaLord],
                  },
                  {
                    role: 'Intellect & Punya Stone (5th House)',
                    rasiLabel: astroDiagnostics.house5RasiName,
                    lord: astroDiagnostics.fifthLord,
                    purpose: 'Clarity, memory, education, and creative wisdom.',
                    master: GRAHA_REMEDY_MASTER[astroDiagnostics.fifthLord],
                  },
                  {
                    role: 'Fortune Stone (9th House)',
                    rasiLabel: astroDiagnostics.house9RasiName,
                    lord: astroDiagnostics.ninthLord,
                    purpose: 'Fortune, dharma, mentors, and steady prosperity.',
                    master: GRAHA_REMEDY_MASTER[astroDiagnostics.ninthLord],
                  },
                ].map((item) => (
                  <tr key={item.role}>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-stone-950">{item.role}</div>
                      <div className="text-[12px] text-stone-600">
                        {item.rasiLabel} · Lord: {item.lord}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-semibold text-stone-900">{item.master.primaryGemstone}</div>
                      <div className="text-[12.5px] text-stone-600 mt-0.5">{item.purpose}</div>
                    </td>
                    <td className="py-2.5 px-3 text-stone-700">
                      <div><strong className="text-stone-900">Uparatna:</strong> {item.master.substituteGem}</div>
                      <div className="mt-0.5"><strong className="text-stone-900">Rudraksha:</strong> {item.master.rudraksha}</div>
                    </td>
                    <td className="py-2.5 px-3 text-stone-700">
                      <div>{item.master.gemWeight} in {item.master.gemMetal}</div>
                      <div className="text-[12px] text-stone-600 mt-0.5">
                        {item.master.gemFinger} · {item.master.rulingDay} morning
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Goal Filter Bar */}
          <div className="space-y-3 pt-2">
            <h3 className="font-vedic font-bold text-stone-950 text-[15px]">
              Goal-Focused Gemstones &amp; Budget Alternatives
            </h3>
            <div className="flex items-end gap-1 border-b border-stone-300 overflow-x-auto scrollbar-none">
              {[
                { id: 'all', label: 'All Stones' },
                { id: 'job-business', label: 'Job & Business' },
                { id: 'family-harmony', label: 'Family Harmony' },
                { id: 'good-education', label: 'Good Education' },
                { id: 'good-wealth', label: 'Good Wealth' },
                { id: 'chart-safe', label: 'Safe for My Lagna' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGemFilter(opt.id as any)}
                  className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    gemFilter === opt.id
                      ? 'bg-[#FFE6E0] text-[#7A1C24] border-[#DF8A7E] font-bold'
                      : 'bg-white text-stone-700 border-stone-300 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                    <th className="py-2 px-3">Gemstone &amp; Focus</th>
                    <th className="py-2 px-3">Lagna Compatibility</th>
                    <th className="py-2 px-3">Benefit &amp; Lower-Cost Alternatives</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200 align-top">
                  {BENEFICIAL_OPTIONAL_GEMSTONES.filter((gem) => {
                    const isDusthana =
                      gem.rulingPlanet !== 'Universal' &&
                      astroDiagnostics.trishadayaDusthanaLords.includes(gem.rulingPlanet);
                    if (gemFilter === 'chart-safe') return !isDusthana || !!gem.isUniversalSafe;
                    if (
                      gemFilter === 'job-business' ||
                      gemFilter === 'family-harmony' ||
                      gemFilter === 'good-education' ||
                      gemFilter === 'good-wealth'
                    ) {
                      return gem.goals.includes(gemFilter);
                    }
                    return true;
                  }).map((gem) => {
                    const isTrikonaLord =
                      gem.rulingPlanet !== 'Universal' &&
                      [astroDiagnostics.lagnaLord, astroDiagnostics.fifthLord, astroDiagnostics.ninthLord].includes(
                        gem.rulingPlanet
                      );
                    const isDusthanaLord =
                      gem.rulingPlanet !== 'Universal' &&
                      astroDiagnostics.trishadayaDusthanaLords.includes(gem.rulingPlanet);

                    const compatibilityLabel =
                      gem.rulingPlanet === 'Universal'
                        ? 'Universally Safe'
                        : isTrikonaLord
                        ? `Trikona Benefic (${gem.rulingPlanet})`
                        : isDusthanaLord
                        ? `Gentle Uparatna Only (${gem.rulingPlanet} H6/8/12)`
                        : `Beneficial Optional (${gem.rulingPlanet})`;

                    return (
                      <tr key={gem.id}>
                        <td className="py-2.5 px-3 min-w-[200px]">
                          <div className="font-semibold text-stone-950">{gem.gemName}</div>
                          <div className="text-[12px] text-stone-600">{gem.benefitArea}</div>
                          <div className="text-[11.5px] text-stone-500 mt-0.5">{gem.primaryCostTier}</div>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap font-medium text-stone-800">
                          {compatibilityLabel}
                        </td>
                        <td className="py-2.5 px-3 text-stone-700 space-y-1">
                          <div>{gem.whyBeneficial}</div>
                          <div>
                            <strong className="text-stone-900">Budget Alternatives:</strong>{' '}
                            {gem.lesserCostAlternatives.join(', ')} — {gem.savingsNote}
                          </div>
                          <div className="text-[12px] text-stone-600">
                            <strong className="text-stone-900">Wearing:</strong> {gem.alternativeHowToWear}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Safety Rule Note */}
          <p className="text-[13px] text-stone-700 leading-relaxed pt-1">
            <strong className="text-rose-900">Gemstone Caution ({astroDiagnostics.lagnaRasiObj.sanskritName} Lagna):</strong>{' '}
            Avoid wearing primary gemstones of Dusthana (6th, 8th, 12th) lords (
            {astroDiagnostics.trishadayaDusthanaLords
              .map((g) => `${g} – ${GRAHA_REMEDY_MASTER[g].primaryGemstone}`)
              .join('; ')}
            ). Pacify these planets via Mantra Japa, Rudraksha, and charitable Dana instead.
          </p>
        </section>
      )}

      {/* 4. BEEJ MANTRAS & STOTRAS TABLE (Visible in All Remedies) */}
      {selectedDeck === 'all' && (
        <section className="space-y-3 pt-2 border-t border-stone-200">
          <h2 className="font-vedic font-bold text-stone-950 text-[16px]">
            Vedic Beej Mantras &amp; Stotra Schedule
          </h2>
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Planet &amp; Role</th>
                  <th className="py-2 px-3">Beej Mantra &amp; Gayatri</th>
                  <th className="py-2 px-3">Stotra &amp; Deity</th>
                  <th className="py-2 px-3">Japa &amp; Best Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 align-top">
                {priorityPlanets.map((item) => {
                  const m = GRAHA_REMEDY_MASTER[item.planet];
                  return (
                    <tr key={item.planet}>
                      <td className="py-2 px-3">
                        <div className="font-semibold text-stone-950">
                          {m.planet} ({m.englishName})
                        </div>
                        <div className="text-[12px] text-[#9E2A33]">{item.roleBadge}</div>
                      </td>
                      <td className="py-2 px-3">
                        <div className="font-medium text-stone-900">{m.beejMantra}</div>
                        <div className="text-[12px] text-stone-600 mt-0.5">{m.gayatriMantra}</div>
                      </td>
                      <td className="py-2 px-3">
                        <div className="text-stone-900">{m.stotra}</div>
                        <div className="text-[12px] text-stone-600 mt-0.5">{m.deity}</div>
                      </td>
                      <td className="py-2 px-3">
                        <div className="text-stone-900">{m.japaCount}</div>
                        <div className="text-[12px] text-stone-600 mt-0.5">
                          {m.rulingDay} · {m.bestTime}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 5. LIFESTYLE, DANA & LAL KITAB UPAYAS */}
      {showLifestyle && (
        <section className="space-y-4 pt-2 border-t border-stone-200 first:border-t-0 first:pt-0">
          <h2 className="font-vedic font-bold text-stone-950 text-[16px]">
            Lifestyle Changes (Dinacharya), Dana &amp; Lal Kitab Upayas
          </h2>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3 w-44">Priority Planet</th>
                  <th className="py-2 px-3">Daily Lifestyle Habits</th>
                  <th className="py-2 px-3">Weekly Dana &amp; Lal Kitab Upay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 align-top">
                {priorityPlanets.slice(0, 3).map((item) => {
                  const m = GRAHA_REMEDY_MASTER[item.planet];
                  return (
                    <tr key={`lifestyle-${item.planet}`}>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-stone-950">
                          {m.planet} ({m.englishName})
                        </div>
                        <div className="text-[12px] text-stone-600 mt-0.5">{m.rulingDay}</div>
                      </td>
                      <td className="py-2.5 px-3 text-stone-700">
                        <ul className="list-disc pl-4 space-y-1">
                          {m.lifestyleChanges.map((lc, idx) => (
                            <li key={idx}>{lc}</li>
                          ))}
                        </ul>
                      </td>
                      <td className="py-2.5 px-3 text-stone-700 space-y-1">
                        <div>
                          <strong className="text-stone-900">Dana:</strong> {m.charityDana}
                        </div>
                        <div>
                          <strong className="text-stone-900">Lal Kitab:</strong> {m.lalKitabUpay}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Daily & Weekly Sadhana Checklist */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <h3 className="font-vedic font-bold text-stone-950 text-[14.5px]">
                Daily &amp; Weekly Sadhana Checklist
              </h3>
              <span className="text-[12px] font-semibold text-stone-600">
                {Object.values(checkedItems).filter(Boolean).length} / 4 Completed
              </span>
            </div>

            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left border-collapse text-[13px]">
                <tbody className="divide-y divide-stone-200">
                  {[
                    {
                      key: 'morningMantra',
                      title: `Morning ${astroDiagnostics.mahaLord} Mantra (108x)`,
                      sub: mahaRemedy.bestTime,
                    },
                    {
                      key: 'dashaRemedy',
                      title: `${astroDiagnostics.antarLord} Sub-Period Stotra`,
                      sub: antarRemedy.stotra,
                    },
                    {
                      key: 'lifestyleSadhana',
                      title: 'Surya Arghya & Dinacharya',
                      sub: 'Copper vessel water at sunrise and evening Pranayama',
                    },
                    {
                      key: 'weeklyDana',
                      title: `${mahaRemedy.rulingDay} Seva & Dana`,
                      sub: mahaRemedy.charityDana,
                    },
                  ].map((task) => {
                    const isDone = !!checkedItems[task.key];
                    return (
                      <tr
                        key={task.key}
                        onClick={() => toggleCheck(task.key)}
                        className={`cursor-pointer transition-colors ${
                          isDone ? 'bg-[#FFF1EE]' : 'hover:bg-[#FFF8F6]'
                        }`}
                      >
                        <td className="py-2 px-3 w-10">
                          <input
                            type="checkbox"
                            checked={isDone}
                            onChange={() => {}}
                            className="accent-[#C4554D] cursor-pointer"
                          />
                        </td>
                        <td className="py-2 px-3 font-medium text-stone-900">{task.title}</td>
                        <td className="py-2 px-3 text-stone-600">{task.sub}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

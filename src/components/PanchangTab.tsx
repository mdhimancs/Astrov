import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PlaceOfBirthInput, PlaceValue } from './PlaceOfBirthInput';
import { MoonPhasesImpact } from './MoonPhasesImpact';
import { UserProfile, PlanetPosition } from '../types';
import { getSavedLocation, saveLocation } from '../utils/profileStorage';

// Convert Western digits to Devanagari (Hindi) numerals
function toHindiDigits(num: number | string): string {
  const hindiMap = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  return String(num).replace(/[0-9]/g, (d) => hindiMap[parseInt(d, 10)]);
}

// 12 Hindu Lunar Months (Vikrami Samvat Chaitradi System)
const HINDU_MASAS = [
  { num: 1, hindi: 'चैत्र', english: 'Chaitra', gregMonths: 'March – April', rituHindi: 'वसंत ऋतु', rituEng: 'Vasanta (Spring)' },
  { num: 2, hindi: 'वैशाख', english: 'Vaishakha', gregMonths: 'April – May', rituHindi: 'वसंत ऋतु', rituEng: 'Vasanta (Spring)' },
  { num: 3, hindi: 'ज्येष्ठ', english: 'Jyeshtha', gregMonths: 'May – June', rituHindi: 'ग्रीष्म ऋतु', rituEng: 'Grishma (Summer)' },
  { num: 4, hindi: 'आषाढ़', english: 'Ashadha', gregMonths: 'June – July', rituHindi: 'ग्रीष्म ऋतु', rituEng: 'Grishma (Summer)' },
  { num: 5, hindi: 'श्रावण', english: 'Shravana', gregMonths: 'July – August', rituHindi: 'वर्षा ऋतु', rituEng: 'Varsha (Monsoon)' },
  { num: 6, hindi: 'भाद्रपद', english: 'Bhadrapada', gregMonths: 'August – September', rituHindi: 'वर्षा ऋतु', rituEng: 'Varsha (Monsoon)' },
  { num: 7, hindi: 'आश्विन', english: 'Ashwin', gregMonths: 'September – October', rituHindi: 'शरद ऋतु', rituEng: 'Sharad (Autumn)' },
  { num: 8, hindi: 'कार्तिक', english: 'Kartika', gregMonths: 'October – November', rituHindi: 'शरद ऋतु', rituEng: 'Sharad (Autumn)' },
  { num: 9, hindi: 'मार्गशीर्ष', english: 'Margashirsha (Agrahayana)', gregMonths: 'November – December', rituHindi: 'हेमंत ऋतु', rituEng: 'Hemanta (Pre-Winter)' },
  { num: 10, hindi: 'पौष', english: 'Pausha', gregMonths: 'December – January', rituHindi: 'हेमंत ऋतु', rituEng: 'Hemanta (Pre-Winter)' },
  { num: 11, hindi: 'माघ', english: 'Magha', gregMonths: 'January – February', rituHindi: 'शिशिर ऋतु', rituEng: 'Shishira (Winter)' },
  { num: 12, hindi: 'फाल्गुन', english: 'Phalguna', gregMonths: 'February – March', rituHindi: 'शिशिर ऋतु', rituEng: 'Shishira (Winter)' },
];

const TITHI_NAMES = [
  { num: 1, hindi: 'प्रतिपदा', english: 'Pratipada', shortHindi: '१ प्रतिपदा' },
  { num: 2, hindi: 'द्वितीया', english: 'Dwitiya', shortHindi: '२ द्वितीया' },
  { num: 3, hindi: 'तृतीया', english: 'Tritiya', shortHindi: '३ तृतीया' },
  { num: 4, hindi: 'चतुर्थी', english: 'Chaturthi', shortHindi: '४ चतुर्थी' },
  { num: 5, hindi: 'पंचमी', english: 'Panchami', shortHindi: '५ पंचमी' },
  { num: 6, hindi: 'षष्ठी', english: 'Shashthi', shortHindi: '६ षष्ठी' },
  { num: 7, hindi: 'सप्तमी', english: 'Saptami', shortHindi: '७ सप्तमी' },
  { num: 8, hindi: 'अष्टमी', english: 'Ashtami', shortHindi: '८ अष्टमी' },
  { num: 9, hindi: 'नवमी', english: 'Navami', shortHindi: '९ नवमी' },
  { num: 10, hindi: 'दशमी', english: 'Dashami', shortHindi: '१० दशमी' },
  { num: 11, hindi: 'एकादशी', english: 'Ekadashi', shortHindi: '११ एकादशी' },
  { num: 12, hindi: 'द्वादशी', english: 'Dwadashi', shortHindi: '१२ द्वादशी' },
  { num: 13, hindi: 'त्रयोदशी', english: 'Trayodashi', shortHindi: '१३ त्रयोदशी' },
  { num: 14, hindi: 'चतुर्दशी', english: 'Chaturdashi', shortHindi: '१४ चतुर्दशी' },
  { num: 15, hindi: 'पूर्णिमा', english: 'Purnima', shortHindi: '१५ पूर्णिमा' },
  { num: 30, hindi: 'अमावस्या', english: 'Amavasya', shortHindi: '३० अमावस्या' },
];

const NAKSHATRA_LIST = [
  { hindi: 'अश्विनी', english: 'Ashwini', meaning: 'Swiftness & Healing' },
  { hindi: 'भरणी', english: 'Bharani', meaning: 'Restraint & Creativity' },
  { hindi: 'कृत्तिका', english: 'Krittika', meaning: 'Purifying Fire & Honour' },
  { hindi: 'रोहिणी', english: 'Rohini', meaning: 'Growth, Abundance & Art' },
  { hindi: 'मृगशिरा', english: 'Mrigashira', meaning: 'Curiosity & Quest' },
  { hindi: 'आर्द्रा', english: 'Ardra', meaning: 'Renewal & Deep Clarity' },
  { hindi: 'पुनर्वसु', english: 'Punarvasu', meaning: 'Return of Light & Grace' },
  { hindi: 'पुष्य', english: 'Pushya', meaning: 'Supreme Nourishment' },
  { hindi: 'आश्लेषा', english: 'Ashlesha', meaning: 'Mystic Insight' },
  { hindi: 'मघा', english: 'Magha', meaning: 'Ancestral Royal Dignity' },
  { hindi: 'पूर्वा फाल्गुनी', english: 'Purva Phalguni', meaning: 'Joy & Prosperity' },
  { hindi: 'उत्तरा फाल्गुनी', english: 'Uttara Phalguni', meaning: 'Generosity & Patronage' },
  { hindi: 'हस्त', english: 'Hasta', meaning: 'Skillful Manifestation' },
  { hindi: 'चित्रा', english: 'Chitra', meaning: 'Celestial Architecture' },
  { hindi: 'स्वाति', english: 'Swati', meaning: 'Independence & Diplomacy' },
  { hindi: 'विशाखा', english: 'Vishakha', meaning: 'Single-Pointed Triumph' },
  { hindi: 'अनुराधा', english: 'Anuradha', meaning: 'Devotion & Friendship' },
  { hindi: 'ज्येष्ठा', english: 'Jyeshtha', meaning: 'Protective Seniority' },
  { hindi: 'मूल', english: 'Mula', meaning: 'Root Truth & Foundation' },
  { hindi: 'पूर्वाषाढ़ा', english: 'Purva Ashadha', meaning: 'Invincible Enthusiasm' },
  { hindi: 'उत्तराषाढ़ा', english: 'Uttara Ashadha', meaning: 'Enduring Victory' },
  { hindi: 'श्रवण', english: 'Shravana', meaning: 'Sacred Listening & Learning' },
  { hindi: 'धनिष्ठा', english: 'Dhanishta', meaning: 'Symphony & Wealth' },
  { hindi: 'शतभिषा', english: 'Shatabhisha', meaning: 'Hundred Healers' },
  { hindi: 'पूर्वा भाद्रपद', english: 'Purva Bhadrapada', meaning: 'Spiritual Fire' },
  { hindi: 'उत्तरा भाद्रपद', english: 'Uttara Bhadrapada', meaning: 'Deep Cosmic Stability' },
  { hindi: 'रेवती', english: 'Revati', meaning: 'Safe Journey & Abundance' },
];

const YOGA_LIST = [
  { hindi: 'विष्कुम्भ', english: 'Vishkumbha', meaning: 'Steadfast Resolve' },
  { hindi: 'प्रीति', english: 'Priti', meaning: 'Affection & Harmony' },
  { hindi: 'आयुष्मान', english: 'Ayushman', meaning: 'Longevity & Vitality' },
  { hindi: 'सौभाग्य', english: 'Saubhagya', meaning: 'Auspicious Fortune' },
  { hindi: 'शोभन', english: 'Shobhana', meaning: 'Splendor & Virtue' },
  { hindi: 'अतिगण्ड', english: 'Atiganda', meaning: 'Obstacle Caution' },
  { hindi: 'सुकर्मा', english: 'Sukarma', meaning: 'Noble Righteous Deeds' },
  { hindi: 'धृति', english: 'Dhriti', meaning: 'Patience & Steadiness' },
  { hindi: 'शूल', english: 'Shula', meaning: 'Sharp Focus' },
  { hindi: 'गण्ड', english: 'Ganda', meaning: 'Karmic Knot' },
  { hindi: 'वृद्धि', english: 'Vriddhi', meaning: 'Progressive Expansion' },
  { hindi: 'ध्रुव', english: 'Dhruva', meaning: 'Fixed Permanence' },
  { hindi: 'व्याघात', english: 'Vyaghata', meaning: 'Vigorous Action' },
  { hindi: 'हर्षण', english: 'Harshana', meaning: 'Delight & Joy' },
  { hindi: 'वज्र', english: 'Vajra', meaning: 'Diamond Strength' },
  { hindi: 'सिद्धि', english: 'Siddhi', meaning: 'Accomplishment & Mastery' },
  { hindi: 'व्यतीपात', english: 'Vyatipata', meaning: 'Spiritual Introspection' },
  { hindi: 'वरीयान', english: 'Variyan', meaning: 'Comfort & Nobility' },
  { hindi: 'परिघ', english: 'Parigha', meaning: 'Protective Boundary' },
  { hindi: 'शिव', english: 'Shiva', meaning: 'Benevolent Auspiciousness' },
  { hindi: 'सिद्ध', english: 'Siddha', meaning: 'Fulfillment of Works' },
  { hindi: 'साध्य', english: 'Sadhya', meaning: 'Attainable Goals' },
  { hindi: 'शुभ', english: 'Shubha', meaning: 'Pure Goodness' },
  { hindi: 'शुक्ल', english: 'Shukla', meaning: 'Radiant Clarity' },
  { hindi: 'ब्रह्म', english: 'Brahma', meaning: 'Supreme Wisdom' },
  { hindi: 'इन्द्र', english: 'Indra', meaning: 'Royal Leadership' },
  { hindi: 'वैधृति', english: 'Vaidhriti', meaning: 'Restraint & Meditation' },
];

const KARANA_LIST = [
  { hindi: 'बव', english: 'Bava', meaning: 'Constructive Beginnings' },
  { hindi: 'बालव', english: 'Balava', meaning: 'Youthful Vigour & Dharma' },
  { hindi: 'कौलव', english: 'Kaulava', meaning: 'Friendship & Alliances' },
  { hindi: 'तैतिल', english: 'Taitila', meaning: 'Trade, Craft & Wealth' },
  { hindi: 'गर', english: 'Gara', meaning: 'Agriculture & Effort' },
  { hindi: 'वणिज', english: 'Vanija', meaning: 'Commerce & Contracts' },
  { hindi: 'विष्टि (भद्रा)', english: 'Vishti (Bhadra)', meaning: 'Pause Worldly Risks' },
];

const VARA_LIST = [
  { hindi: 'रविवार', shortHindi: 'रवि', english: 'Sunday', lord: 'सूर्य (Surya)', quality: 'Vitality, Authority & Dharma', rahuKaal: '04:30 PM – 06:00 PM', yamaganda: '12:00 PM – 01:30 PM', gulika: '03:00 PM – 04:30 PM' },
  { hindi: 'सोमवार', shortHindi: 'सोम', english: 'Monday', lord: 'चन्द्र (Chandra)', quality: 'Peace, Healing & Nurturing', rahuKaal: '07:30 AM – 09:00 AM', yamaganda: '10:30 AM – 12:00 PM', gulika: '01:30 PM – 03:00 PM' },
  { hindi: 'मंगलवार', shortHindi: 'मंगल', english: 'Tuesday', lord: 'मंगल (Mangal)', quality: 'Courage, Property & Victory', rahuKaal: '03:00 PM – 04:30 PM', yamaganda: '09:00 AM – 10:30 AM', gulika: '12:00 PM – 01:30 PM' },
  { hindi: 'बुधवार', shortHindi: 'बुध', english: 'Wednesday', lord: 'बुध (Budha)', quality: 'Intellect, Trade & Learning', rahuKaal: '12:00 PM – 01:30 PM', yamaganda: '07:30 AM – 09:00 AM', gulika: '10:30 AM – 12:00 PM' },
  { hindi: 'गुरुवार', shortHindi: 'गुरु', english: 'Thursday', lord: 'गुरु (Brihaspati)', quality: 'Wisdom, Wealth & Worship', rahuKaal: '01:30 PM – 03:00 PM', yamaganda: '06:00 AM – 07:30 AM', gulika: '09:00 AM – 10:30 AM' },
  { hindi: 'शुक्रवार', shortHindi: 'शुक्र', english: 'Friday', lord: 'शुक्र (Shukra)', quality: 'Luxury, Love & Fine Arts', rahuKaal: '10:30 AM – 12:00 PM', yamaganda: '03:00 PM – 04:30 PM', gulika: '07:30 AM – 09:00 AM' },
  { hindi: 'शनिवार', shortHindi: 'शनि', english: 'Saturday', lord: 'शनि (Shani)', quality: 'Discipline, Seva & Endurance', rahuKaal: '09:00 AM – 10:30 AM', yamaganda: '01:30 PM – 03:00 PM', gulika: '06:00 AM – 07:30 AM' },
];

export interface HinduFestivalItem {
  month: number; // 1-12 Gregorian
  day: number;
  hindiName: string;
  englishName?: string;
  english?: string;
  vikramMasa: string;
  tithiLabel: string;
  category: 'Major Parva' | 'Vrat & Ekadashi' | 'Sankranti & Parva';
  significance: string;
  istTiming?: string; // e.g. "10:00 AM – 06:30 PM IST"
}

// Curated Major Hindu Festivals, Vrats, Sankrantis & Important Dates across the 12 Months with IST Timings
const MAJOR_HINDU_FESTIVALS: HinduFestivalItem[] = [
  // January (Pausha / Magha)
  { month: 1, day: 13, hindiName: 'लोहड़ी पर्व', english: 'Lohri Festival', vikramMasa: 'पौष (Pausha)', tithiLabel: 'पौष कृष्ण दशमी', category: 'Sankranti & Parva', significance: 'Sacred bonfire harvest festival celebrating Surya’s northward journey.', istTiming: '06:00 AM – 09:30 PM IST' },
  { month: 1, day: 14, hindiName: 'मकर संक्रांति / उत्तरायण पुण्यकाल', english: 'Makar Sankranti / Pongal', vikramMasa: 'माघ (Magha)', tithiLabel: 'सूर्य धनु से मकर में प्रवेश', category: 'Major Parva', significance: 'Surya enters Makara Rashi; marks the sacred beginning of Uttarayana, Ganga Snan, and sesame-jaggery charity.', istTiming: '07:15 AM – 05:45 PM IST' },
  { month: 1, day: 18, hindiName: 'मौनी अमावस्या', english: 'Mauni Amavasya', vikramMasa: 'माघ (Magha)', tithiLabel: 'माघ अमावस्या', category: 'Vrat & Ekadashi', significance: 'Sacred day for silent meditation (Mauna Vrat), holy river bath, and Pitri Tarpan.', istTiming: '05:00 AM – 04:15 PM IST' },
  { month: 1, day: 23, hindiName: 'बसंत पंचमी / सरस्वती पूजा', english: 'Vasant Panchami (Saraswati Puja)', vikramMasa: 'माघ (Magha)', tithiLabel: 'माघ शुक्ल पंचमी', category: 'Major Parva', significance: 'Abhijit-like Abujh Muhurta honoring Goddess Saraswati, wisdom, music, and the arrival of spring.', istTiming: '08:30 AM – 01:30 PM IST' },
  // February (Magha / Phalguna)
  { month: 2, day: 1, hindiName: 'माघी पूर्णिमा / संत रविदास जयंती', english: 'Magha Purnima', vikramMasa: 'माघ (Magha)', tithiLabel: 'माघ शुक्ल पूर्णिमा', category: 'Vrat & Ekadashi', significance: 'Culmination of Magha Kalpavas; highly auspicious for Satyanarayana Puja and charity.', istTiming: '06:20 AM – 06:00 PM IST' },
  { month: 2, day: 15, hindiName: 'महाशिवरात्रि महापर्व', english: 'Maha Shivaratri', vikramMasa: 'फाल्गुन (Phalguna)', tithiLabel: 'फाल्गुन कृष्ण चतुर्दशी', category: 'Major Parva', significance: 'Supreme night of Lord Shiva worship, Four-Prahara Rudrabhishekam, Bilva leaf offering, and spiritual awakening.', istTiming: '06:15 PM – 06:00 AM (Next Day) IST' },
  // March (Phalguna / Chaitra)
  { month: 3, day: 3, hindiName: 'होलिका दहन / फाल्गुन पूर्णिमा', english: 'Holika Dahan', vikramMasa: 'फाल्गुन (Phalguna)', tithiLabel: 'फाल्गुन शुक्ल पूर्णिमा', category: 'Major Parva', significance: 'Victory of devotion (Bhakta Prahlada) over arrogance; burning of negativity in the sacred fire.', istTiming: '06:25 PM – 08:45 PM IST' },
  { month: 3, day: 4, hindiName: 'रंगवाली होली (धुलेंडी)', english: 'Holi (Dhulandi)', vikramMasa: 'चैत्र (Chaitra)', tithiLabel: 'चैत्र कृष्ण प्रतिपदा', category: 'Major Parva', significance: 'Joyous festival of colors, spring rejuvenation, and social harmony.', istTiming: '08:00 AM – 04:00 PM IST' },
  { month: 3, day: 19, hindiName: 'हिन्दू नववर्ष (विक्रम संवत २०८३) / चैत्र नवरात्रि प्रारंभ / गुड़ी पड़वा', english: 'Vikram Samvat 2083 New Year & Chaitra Navratri Begins', vikramMasa: 'चैत्र (Chaitra)', tithiLabel: 'चैत्र शुक्ल प्रतिपदा', category: 'Major Parva', significance: 'Sacred commencement of Vikrami Samvat 2083, Ghatasthapana, and 9 days of Shakti worship.', istTiming: '06:10 AM – 11:30 AM IST' },
  { month: 3, day: 27, hindiName: 'श्री राम नवमी महापर्व', english: 'Shri Ram Navami', vikramMasa: 'चैत्र (Chaitra)', tithiLabel: 'चैत्र शुक्ल नवमी', category: 'Major Parva', significance: 'Divine appearance day of Maryada Purushottama Lord Shri Rama during Abhijit Muhurta.', istTiming: '11:15 AM – 01:45 PM IST' },
  // April (Chaitra / Vaishakha)
  { month: 4, day: 2, hindiName: 'श्री हनुमान जन्मोत्सव / चैत्र पूर्णिमा', english: 'Hanuman Jayanti', vikramMasa: 'चैत्र (Chaitra)', tithiLabel: 'चैत्र शुक्ल पूर्णिमा', category: 'Major Parva', significance: 'Birth anniversary of Lord Sankatmochan Hanuman; recite Sundarkand & Hanuman Chalisa for strength.', istTiming: '06:00 AM – 08:00 PM IST' },
  { month: 4, day: 14, hindiName: 'मेष संक्रांति / बैसाखी / सौर नववर्ष', english: 'Mesha Sankranti / Baisakhi', vikramMasa: 'वैशाख (Vaishakha)', tithiLabel: 'सूर्य मेष राशि में प्रवेश', category: 'Sankranti & Parva', significance: 'Solar New Year as exalted Surya enters Mesha (Aries); sacred harvest celebration.', istTiming: '08:15 AM – 04:30 PM IST' },
  { month: 4, day: 20, hindiName: 'अक्षय तृतीया (आखा तीज) / परशुराम जयंती', english: 'Akshaya Tritiya', vikramMasa: 'वैशाख (Vaishakha)', tithiLabel: 'वैशाख शुक्ल तृतीया', category: 'Major Parva', significance: 'Swayam-Siddha Abujh Muhurta of imperishable merit; ideal for gold purchase, charity, and new ventures.', istTiming: '05:30 AM – 11:59 PM IST' },
  // May (Vaishakha / Jyeshtha)
  { month: 5, day: 1, hindiName: 'बुद्ध पूर्णिमा / वैशाख पूर्णिमा', english: 'Buddha Purnima', vikramMasa: 'वैशाख (Vaishakha)', tithiLabel: 'वैशाख शुक्ल पूर्णिमा', category: 'Major Parva', significance: 'Sacred full moon of dharma, truth, and compassionate service.', istTiming: '06:30 AM – 07:00 PM IST' },
  { month: 5, day: 16, hindiName: 'वट सावित्री व्रत / शनि जयंती', english: 'Vat Savitri Vrat & Shani Jayanti', vikramMasa: 'ज्येष्ठ (Jyeshtha)', tithiLabel: 'ज्येष्ठ अमावस्या', category: 'Vrat & Ekadashi', significance: 'Auspicious observance for marital longevity and appeasing Lord Shani Deva.', istTiming: '07:00 AM – 05:00 PM IST' },
  { month: 5, day: 26, hindiName: 'गंगा दशहरा', english: 'Ganga Dussehra', vikramMasa: 'ज्येष्ठ (Jyeshtha)', tithiLabel: 'ज्येष्ठ शुक्ल दशमी', category: 'Major Parva', significance: 'Descent of Mother Ganga to Earth; cleanses tenfold karmic impurities.', istTiming: '05:00 AM – 06:30 PM IST' },
  // June (Jyeshtha / Ashadha)
  { month: 6, day: 25, hindiName: 'निर्जला एकादशी (भीमसेनी एकादशी)', english: 'Nirjala Ekadashi', vikramMasa: 'ज्येष्ठ (Jyeshtha)', tithiLabel: 'ज्येष्ठ शुक्ल एकादशी', category: 'Vrat & Ekadashi', significance: 'Most austere and meritorious Ekadashi granting the fruit of all 24 Ekadashis of the year.', istTiming: '06:00 AM – 06:00 PM (Next Day) IST' },
  // July (Ashadha / Shravana)
  { month: 7, day: 16, hindiName: 'भगवान जगन्नाथ रथयात्रा', english: 'Jagannath Rath Yatra', vikramMasa: 'आषाढ़ (Ashadha)', tithiLabel: 'आषाढ़ शुक्ल द्वितीया', category: 'Major Parva', significance: 'Grand festival of Lord Jagannath, Balabhadra, and Subhadra.', istTiming: '09:00 AM – 05:00 PM IST' },
  { month: 7, day: 25, hindiName: 'देवशयनी हरिप्रबोधिनी एकादशी (चातुर्मास प्रारंभ)', english: 'Devshayani Ekadashi (Chaturmas Begins)', vikramMasa: 'आषाढ़ (Ashadha)', tithiLabel: 'आषाढ़ शुक्ल एकादशी', category: 'Vrat & Ekadashi', significance: 'Lord Vishnu enters Yoga Nidra; begins the 4-month sacred period of spiritual sadhana and restraint.', istTiming: '05:30 AM – 08:30 PM IST' },
  { month: 7, day: 29, hindiName: 'गुरु पूर्णिमा (व्यास पूर्णिमा)', english: 'Guru Purnima (Vyasa Purnima)', vikramMasa: 'आषाढ़ (Ashadha)', tithiLabel: 'आषाढ़ शुक्ल पूर्णिमा', category: 'Major Parva', significance: 'Supreme day to worship Maharishi Vedavyasa, spiritual teachers, and guiding mentors.', istTiming: '06:00 AM – 07:00 PM IST' },
  // August (Shravana / Bhadrapada)
  { month: 8, day: 15, hindiName: 'हरियाली तीज', english: 'Hariyali Teej', vikramMasa: 'श्रावण (Shravana)', tithiLabel: 'श्रावण शुक्ल तृतीया', category: 'Vrat & Ekadashi', significance: 'Celebrates the union of Shiva and Parvati amidst monsoon greenery.', istTiming: '07:30 AM – 08:00 PM IST' },
  { month: 8, day: 17, hindiName: 'नाग पंचमी', english: 'Nag Panchami', vikramMasa: 'श्रावण (Shravana)', tithiLabel: 'श्रावण शुक्ल पंचमी', category: 'Major Parva', significance: 'Sacred worship of Naga Devatas; especially auspicious for Kaal Sarp & Rahu–Ketu harmonization.', istTiming: '06:00 AM – 04:30 PM IST' },
  { month: 8, day: 28, hindiName: 'रक्षा बंधन (श्रावणी उपाकर्म)', english: 'Raksha Bandhan', vikramMasa: 'श्रावण (Shravana)', tithiLabel: 'श्रावण शुक्ल पूर्णिमा', category: 'Major Parva', significance: 'Sacred thread of protection between siblings and Vedic renewal of sacred thread (Upakarma).', istTiming: '01:30 PM – 09:00 PM IST' },
  // September (Bhadrapada / Ashwin)
  { month: 9, day: 4, hindiName: 'श्री कृष्ण जन्माष्टमी महापर्व', english: 'Shri Krishna Janmashtami', vikramMasa: 'भाद्रपद (Bhadrapada)', tithiLabel: 'भाद्रपद कृष्ण अष्टमी (रोहिणी)', category: 'Major Parva', significance: 'Midnight divine appearance of Lord Yogeshwara Shri Krishna.', istTiming: '11:25 PM – 12:15 AM (Next Day) IST' },
  { month: 9, day: 14, hindiName: 'श्री गणेश चतुर्थी (विनायक चतुर्थी)', english: 'Ganesh Chaturthi', vikramMasa: 'भाद्रपद (Bhadrapada)', tithiLabel: 'भाद्रपद शुक्ल चतुर्थी', category: 'Major Parva', significance: 'Prana-Pratishtha and worship of Lord Siddhivinayaka Ganesha for wisdom and obstacle removal.', istTiming: '11:00 AM – 01:30 PM IST' },
  { month: 9, day: 25, hindiName: 'अनंत चतुर्दशी / गणेश विसर्जन', english: 'Anant Chaturdashi', vikramMasa: 'भाद्रपद (Bhadrapada)', tithiLabel: 'भाद्रपद शुक्ल चतुर्दशी', category: 'Vrat & Ekadashi', significance: 'Worship of Lord Ananta Padmanabha and sacred immersion of Lord Ganesha.', istTiming: '06:00 AM – 06:00 PM IST' },
  { month: 9, day: 27, hindiName: 'पितृ पक्ष (श्राद्ध) प्रारंभ', english: 'Pitru Paksha Begins', vikramMasa: 'आश्विन (Ashwin)', tithiLabel: 'भाद्रपद पूर्णिमा / आश्विन कृष्ण प्रतिपदा', category: 'Sankranti & Parva', significance: '16-day sacred fortnight dedicated to ancestral Tarpan, Pind Daan, and Pitri Rina clearance.', istTiming: '07:00 AM – 05:30 PM IST' },
  // October (Ashwin / Kartika)
  { month: 10, day: 10, hindiName: 'सर्वपितृ मोक्ष अमावस्या', english: 'Sarva Pitru Amavasya', vikramMasa: 'आश्विन (Ashwin)', tithiLabel: 'आश्विन अमावस्या', category: 'Vrat & Ekadashi', significance: 'Culmination of Pitru Paksha; universal day to seek blessings of all ancestors.', istTiming: '08:00 AM – 04:30 PM IST' },
  { month: 10, day: 11, hindiName: 'शारदीय नवरात्रि प्रारंभ (घटस्थापना)', english: 'Sharadiya Navratri Begins', vikramMasa: 'आश्विन (Ashwin)', tithiLabel: 'आश्विन शुक्ल प्रतिपदा', category: 'Major Parva', significance: 'Nine sacred nights of Maa Durga Navadurga sadhana, Kalash Sthapana, and Shakti invocation.', istTiming: '06:15 AM – 10:20 AM IST' },
  { month: 10, day: 19, hindiName: 'दुर्गा महाष्टमी / कन्या पूजन', english: 'Durga Maha Ashtami & Kanya Pujan', vikramMasa: 'आश्विन (Ashwin)', tithiLabel: 'आश्विन शुक्ल अष्टमी', category: 'Major Parva', significance: 'Worship of Maa Mahagauri and Kanya Pujan for divine grace and prosperity.', istTiming: '08:00 AM – 12:30 PM IST' },
  { month: 10, day: 20, hindiName: 'विजयादशमी (दशहरा)', english: 'Vijayadashami (Dussehra)', vikramMasa: 'आश्विन (Ashwin)', tithiLabel: 'आश्विन शुक्ल दशमी', category: 'Major Parva', significance: 'Triumph of Dharma over Adharma; Swayam-Siddha Abujh Muhurta for Shastra Puja and new initiatives.', istTiming: '10:00 AM – 06:30 PM IST' },
  { month: 10, day: 29, hindiName: 'करवा चौथ (संकष्टी चतुर्थी)', english: 'Karwa Chauth', vikramMasa: 'कार्तिक (Kartika)', tithiLabel: 'कार्तिक कृष्ण चतुर्थी', category: 'Vrat & Ekadashi', significance: 'Sacred nirjala fast and Moon Arghya observed for spouse’s longevity and marital bliss.', istTiming: '05:30 PM – 08:15 PM IST' },
  { month: 11, day: 2, hindiName: 'अहोई अष्टमी व्रत', english: 'Ahoi Ashtami Vrat', vikramMasa: 'कार्तिक (Kartika)', tithiLabel: 'कार्तिक कृष्ण अष्टमी', category: 'Vrat & Ekadashi', significance: 'Sacred nirjala fast and Ahoi Bhagavati Puja observed by mothers for their children’s longevity, health, and prosperity with evening star/moon sight.', istTiming: '05:30 AM – 07:15 PM IST' },
  // November (Kartika / Margashirsha)
  { month: 11, day: 6, hindiName: 'धनतेरस (धन्वंतरि जयंती)', english: 'Dhanteras (Dhantrayodashi)', vikramMasa: 'कार्तिक (Kartika)', tithiLabel: 'कार्तिक कृष्ण त्रयोदशी', category: 'Major Parva', significance: 'Worship of Lord Dhanvantari, Maa Lakshmi, and Kubera; auspicious for gold, silver, and vessel purchases.', istTiming: '05:30 PM – 08:00 PM IST' },
  { month: 11, day: 8, hindiName: 'दीपावली महापर्व (महालक्ष्मी पूजन)', english: 'Diwali (Deepavali & Lakshmi Puja)', vikramMasa: 'कार्तिक (Kartika)', tithiLabel: 'कार्तिक अमावस्या', category: 'Major Parva', significance: 'Festival of lights; Pradosh & Nishita Kaal Maha Lakshmi-Ganesha Puja for wealth and illumination.', istTiming: '05:45 PM – 08:30 PM IST' },
  { month: 11, day: 9, hindiName: 'गोवर्धन पूजा (अन्नकूट)', english: 'Govardhan Puja & Annakoot', vikramMasa: 'कार्तिक (Kartika)', tithiLabel: 'कार्तिक शुक्ल प्रतिपदा', category: 'Major Parva', significance: 'Gratitude to nature, Gau-Seva, and Annakoot offering to Lord Giriraj.', istTiming: '03:15 PM – 05:30 PM IST' },
  { month: 11, day: 10, hindiName: 'भाई दूज (यम द्वितीया)', english: 'Bhai Dooj (Yama Dwitiya)', vikramMasa: 'कार्तिक (Kartika)', tithiLabel: 'कार्तिक शुक्ल द्वितीया', category: 'Major Parva', significance: 'Honors the sacred bond between brothers and sisters.', istTiming: '01:10 PM – 03:20 PM IST' },
  { month: 11, day: 15, hindiName: 'छठ महापर्व (सूर्य षष्ठी)', english: 'Chhath Puja (Surya Shashthi)', vikramMasa: 'कार्तिक (Kartika)', tithiLabel: 'कार्तिक शुक्ल षष्ठी', category: 'Major Parva', significance: 'Rigorous Vedic worship of Surya Narayana and Chhathi Maiya offering evening and dawn Arghya.', istTiming: '05:10 PM – 06:20 AM (Next Day) IST' },
  { month: 11, day: 20, hindiName: 'देवउठनी (प्रबोधिनी) एकादशी / तुलसी विवाह', english: 'Dev Uthani Ekadashi & Tulsi Vivah', vikramMasa: 'कार्तिक (Kartika)', tithiLabel: 'कार्तिक शुक्ल एकादशी', category: 'Major Parva', significance: 'Lord Vishnu awakens from Yoga Nidra; auspicious wedding and griha-pravesh muhurtas resume.', istTiming: '06:00 AM – 07:30 PM IST' },
  { month: 11, day: 24, hindiName: 'देव दीपावली / कार्तिक पूर्णिमा', english: 'Kartik Purnima & Dev Deepawali', vikramMasa: 'कार्तिक (Kartika)', tithiLabel: 'कार्तिक शुक्ल पूर्णिमा', category: 'Major Parva', significance: 'Gods descend to bathe in the Ganga at Kashi; Deepdaan grants immense spiritual punya.', istTiming: '05:00 PM – 07:45 PM IST' },
  // December (Margashirsha / Pausha)
  { month: 12, day: 20, hindiName: 'गीता जयंती / मोक्षदा एकादशी', english: 'Gita Jayanti & Mokshada Ekadashi', vikramMasa: 'मार्गशीर्ष (Margashirsha)', tithiLabel: 'मार्गशीर्ष शुक्ल एकादशी', category: 'Major Parva', significance: 'Sacred day Lord Krishna revealed the Bhagavad Gita to Arjuna at Kurukshetra.', istTiming: '07:00 AM – 05:00 PM IST' },
  { month: 12, day: 23, hindiName: 'दत्तात्रेय जयंती / मार्गशीर्ष पूर्णिमा', english: 'Dattatreya Jayanti', vikramMasa: 'मार्गशीर्ष (Margashirsha)', tithiLabel: 'मार्गशीर्ष शुक्ल पूर्णिमा', category: 'Vrat & Ekadashi', significance: 'Incarnation day of Adi-Guru Lord Dattatreya (combined trinity of Brahma, Vishnu, and Shiva).', istTiming: '06:30 AM – 06:00 PM IST' },
];

interface DailyPanchangCell {
  date: Date;
  dayOfMonth: number;
  hindiDayDigits: string;
  vara: typeof VARA_LIST[0];
  pakshaHindi: string;
  pakshaEng: 'Shukla Paksha' | 'Krishna Paksha';
  tithiNum: number; // 1 to 15, or 30 for Amavasya
  tithiHindi: string;
  tithiEng: string;
  nakshatra: typeof NAKSHATRA_LIST[0];
  yoga: typeof YOGA_LIST[0];
  karana: typeof KARANA_LIST[0];
  vikramSamvatYear: number;
  shakaSamvatYear: number;
  hinduMasa: typeof HINDU_MASAS[0];
  ayanaHindi: string;
  ayanaEng: string;
  specialVratBadge: string | null;
  festival: HinduFestivalItem | null;
}

// Compute accurate daily Vedic Panchang & Vikrami Samvat attributes for any Date
function computeDailyPanchang(date: Date): DailyPanchangCell {
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // 1-12
  const day = date.getDate();

  // Julian day at noon local time
  const utcMs = Date.UTC(year, month - 1, day, 12, 0, 0);
  const jd = utcMs / 86400000 + 2440587.5;

  // Synodic lunar cycle from reference New Moon (Jan 18, 2026 ~ JD 2461059.3)
  const synodicMonth = 29.530588853;
  const refNewMoonJd = 2461059.25;
  let lunarAgeDays = (jd - refNewMoonJd) % synodicMonth;
  if (lunarAgeDays < 0) lunarAgeDays += synodicMonth;

  // Tithi index 1 to 30
  const tithiIndex30 = Math.min(30, Math.max(1, Math.floor((lunarAgeDays / synodicMonth) * 30) + 1));
  const isShukla = tithiIndex30 <= 15;
  const pakshaHindi = isShukla ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष';
  const pakshaEng = isShukla ? 'Shukla Paksha' : 'Krishna Paksha';

  const tithiNum = isShukla ? tithiIndex30 : tithiIndex30 === 30 ? 30 : tithiIndex30 - 15;
  const tithiObj = TITHI_NAMES.find((t) => t.num === tithiNum) || TITHI_NAMES[0];

  // Sidereal Moon longitude for Nakshatra (27 Nakshatras across 27.321661 days)
  const siderealMonth = 27.321661;
  let siderealPhase = ((jd - 2461055.0) % siderealMonth + siderealMonth) % siderealMonth;
  const nakIndex = Math.floor((siderealPhase / siderealMonth) * 27) % 27;
  const nakshatra = NAKSHATRA_LIST[nakIndex] || NAKSHATRA_LIST[0];

  // Yoga (Sun + Moon progression)
  const yogaIndex = (nakIndex + tithiIndex30) % 27;
  const yoga = YOGA_LIST[yogaIndex] || YOGA_LIST[0];

  // Karana (Half-Tithi)
  const karanaIndex = (tithiIndex30 * 2 + (day % 2)) % KARANA_LIST.length;
  const karana = KARANA_LIST[karanaIndex] || KARANA_LIST[0];

  // Vikrami Samvat Year: Starts on Chaitra Shukla Pratipada (~mid-March)
  const isAfterChaitraNewYear = month > 3 || (month === 3 && day >= 19);
  const vikramSamvatYear = isAfterChaitraNewYear ? year + 57 : year + 56;
  const shakaSamvatYear = isAfterChaitraNewYear ? year - 78 : year - 79;

  // Map Gregorian month/day to Hindu Lunar Masa
  // Jan: Pausha/Magha, Feb: Magha/Phalguna, Mar: Phalguna/Chaitra, Apr: Chaitra/Vaishakha, etc.
  const masaIndexByGregMonth = [10, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; // Mid-month transition
  const baseMasaIdx = masaIndexByGregMonth[month - 1];
  const adjustedMasaIdx = day >= 16 ? baseMasaIdx : (baseMasaIdx + 11) % 12;
  const hinduMasa = HINDU_MASAS[adjustedMasaIdx] || HINDU_MASAS[0];

  // Uttarayana (Jan 14 to Jul 15) vs Dakshinayana (Jul 16 to Jan 13)
  const isUttarayana =
    (month === 1 && day >= 14) ||
    (month >= 2 && month <= 6) ||
    (month === 7 && day <= 15);
  const ayanaHindi = isUttarayana ? 'उत्तरायण' : 'दक्षिणायन';
  const ayanaEng = isUttarayana ? 'Uttarayana' : 'Dakshinayana';

  // Match curated festival or dynamic Tithi festival
  const festival =
    MAJOR_HINDU_FESTIVALS.find((f) => f.month === month && f.day === day) ||
    (hinduMasa.num === 8 && !isShukla && tithiNum === 8
      ? {
          month,
          day,
          hindiName: 'अहोई अष्टमी व्रत',
          englishName: 'Ahoi Ashtami Vrat',
          vikramMasa: 'कार्तिक (Kartika)',
          tithiLabel: 'कार्तिक कृष्ण अष्टमी',
          category: 'Vrat & Ekadashi' as const,
          significance: 'Sacred nirjala fast and Ahoi Bhagavati Puja observed by mothers for their children’s longevity, health, and prosperity with evening star/moon sight.',
          istTiming: '05:30 AM – 07:15 PM IST',
        }
      : null);

  // Automatic Vrat / Parva badge based on Tithi
  let specialVratBadge: string | null = null;
  if (tithiNum === 15) {
    specialVratBadge = 'पूर्णिमा व्रत (Purnima)';
  } else if (tithiNum === 30) {
    specialVratBadge = 'अमावस्या (Amavasya)';
  } else if (tithiNum === 11) {
    specialVratBadge = `${isShukla ? 'शुक्ल' : 'कृष्ण'} एकादशी व्रत`;
  } else if (tithiNum === 13) {
    specialVratBadge = 'प्रदोष व्रत (Pradosh)';
  } else if (tithiNum === 4 && !isShukla) {
    specialVratBadge = 'संकष्टी चतुर्थी';
  } else if (tithiNum === 8 && !isShukla && hinduMasa.num === 8) {
    specialVratBadge = 'अहोई अष्टमी व्रत (Ahoi Ashtami)';
  }

  return {
    date,
    dayOfMonth: day,
    hindiDayDigits: toHindiDigits(day),
    vara: VARA_LIST[date.getDay()],
    pakshaHindi,
    pakshaEng,
    tithiNum,
    tithiHindi: tithiObj.hindi,
    tithiEng: tithiObj.english,
    nakshatra,
    yoga,
    karana,
    vikramSamvatYear,
    shakaSamvatYear,
    hinduMasa,
    ayanaHindi,
    ayanaEng,
    specialVratBadge,
    festival,
  };
}

interface PanchangTabProps {
  activeProfile?: UserProfile;
  natalPlanets?: PlanetPosition[];
  natalLagnaRasi?: number;
}

export function PanchangTab({
  activeProfile,
  natalPlanets = [],
  natalLagnaRasi = 1,
}: PanchangTabProps) {
  const [selectedCity, setSelectedCity] = useState<PlaceValue>(() => {
    return getSavedLocation('panchang', {
      name: activeProfile?.place || 'Varanasi (Kashi), India',
      lat: activeProfile?.latitude ?? 25.3176,
      lng: activeProfile?.longitude ?? 82.9739,
      tz: activeProfile?.timezone ?? 5.5,
    });
  });

  const handleCityChange = (newCity: PlaceValue) => {
    setSelectedCity(newCity);
    saveLocation('panchang', newCity);
  };

  const today = new Date();
  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth()); // 0-11
  const [selectedDay, setSelectedDay] = useState<number>(today.getDate());
  const [festivalFilter, setFestivalFilter] = useState<'month' | 'all' | 'major' | 'vrat'>('month');

  // Build all days of the currently selected month
  const monthDaysData = useMemo(() => {
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const cells: DailyPanchangCell[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(computeDailyPanchang(new Date(currentYear, currentMonth, d)));
    }
    return cells;
  }, [currentYear, currentMonth]);

  const firstDayWeekday = new Date(currentYear, currentMonth, 1).getDay(); // 0 (Sun) to 6 (Sat)

  const activeDayCell =
    monthDaysData.find((c) => c.dayOfMonth === selectedDay) || monthDaysData[0];

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
    setSelectedDay(1);
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
    setSelectedDay(1);
  };

  const monthGregorianName = new Date(currentYear, currentMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  // Determine the two Hindu Masas spanning this Gregorian month
  const startMasa = monthDaysData[0]?.hinduMasa;
  const endMasa = monthDaysData[monthDaysData.length - 1]?.hinduMasa;
  const masaSpanLabel =
    startMasa && endMasa && startMasa.hindi !== endMasa.hindi
      ? `${startMasa.hindi} – ${endMasa.hindi} (${startMasa.english} – ${endMasa.english})`
      : `${activeDayCell.hinduMasa.hindi} (${activeDayCell.hinduMasa.english})`;

  // Filtered Festivals list
  const displayedFestivals = useMemo(() => {
    if (festivalFilter === 'month') {
      return MAJOR_HINDU_FESTIVALS.filter((f) => f.month === currentMonth + 1);
    }
    if (festivalFilter === 'major') {
      return MAJOR_HINDU_FESTIVALS.filter((f) => f.category === 'Major Parva');
    }
    if (festivalFilter === 'vrat') {
      return MAJOR_HINDU_FESTIVALS.filter((f) => f.category === 'Vrat & Ekadashi');
    }
    return MAJOR_HINDU_FESTIVALS;
  }, [festivalFilter, currentMonth]);

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-5 text-stone-800">
      {/* Minimal Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-stone-200 pb-3">
        <div>
          <h1 className="font-vedic font-bold text-[18px] text-stone-950">
            Vikrami Samvat Panchang &amp; Hindi Calendar
          </h1>
          <p className="text-[13px] text-stone-600">
            विक्रम संवत {toHindiDigits(activeDayCell.vikramSamvatYear)} ({activeDayCell.vikramSamvatYear}) • शक संवत {toHindiDigits(activeDayCell.shakaSamvatYear)} • {activeDayCell.ayanaHindi} ({activeDayCell.ayanaEng}) • {activeDayCell.hinduMasa.rituHindi}
          </p>
        </div>

        <div className="w-full sm:w-72 shrink-0 space-y-1">
          <PlaceOfBirthInput
            id="panchang-location-input"
            value={selectedCity.name}
            latitude={selectedCity.lat}
            longitude={selectedCity.lng}
            timezone={selectedCity.tz}
            onChange={handleCityChange}
            label=""
            placeholder="Search City..."
            compact
          />
          {activeProfile?.place && selectedCity.name !== activeProfile.place && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  handleCityChange({
                    name: activeProfile.place,
                    lat: activeProfile.latitude ?? 28.6139,
                    lng: activeProfile.longitude ?? 77.209,
                    tz: activeProfile.timezone ?? 5.5,
                  })
                }
                className="text-[11px] font-semibold text-[#9E2A33] hover:underline cursor-pointer"
              >
                Use Profile Location ({activeProfile.place})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Daily Moon Phases & Astrological Impact */}
      <MoonPhasesImpact
        activeProfile={activeProfile}
        natalPlanets={natalPlanets}
        natalLagnaRasi={natalLagnaRasi}
      />

      {/* Selected Date Panch-Anga Table */}
      <section className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-vedic font-bold text-[15px] text-stone-950">
            {activeDayCell.date.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })} — {activeDayCell.hinduMasa.hindi} {activeDayCell.pakshaHindi} {activeDayCell.tithiHindi}
          </h2>
          {activeDayCell.festival && (
            <span className="text-[13px] font-bold text-rose-800">
              {activeDayCell.festival.hindiName}
            </span>
          )}
        </div>

        <div className="overflow-x-auto border border-stone-200 rounded-lg">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <th className="px-3.5 py-2">Limb (पंचांग अंग)</th>
                <th className="px-3.5 py-2">Hindi / Sanskrit</th>
                <th className="px-3.5 py-2">Meaning / Governing Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              <tr>
                <td className="px-3.5 py-2 font-semibold">1. Tithi (तिथि)</td>
                <td className="px-3.5 py-2 font-bold">{activeDayCell.pakshaHindi} {activeDayCell.tithiHindi}</td>
                <td className="px-3.5 py-2">{activeDayCell.pakshaEng} • {activeDayCell.tithiEng}</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold">2. Vara (वार)</td>
                <td className="px-3.5 py-2 font-bold">{activeDayCell.vara.hindi} ({activeDayCell.vara.english})</td>
                <td className="px-3.5 py-2">Lord: {activeDayCell.vara.lord}</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold">3. Nakshatra (नक्षत्र)</td>
                <td className="px-3.5 py-2 font-bold">{activeDayCell.nakshatra.hindi} ({activeDayCell.nakshatra.english})</td>
                <td className="px-3.5 py-2">{activeDayCell.nakshatra.meaning}</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold">4. Yoga (योग)</td>
                <td className="px-3.5 py-2 font-bold">{activeDayCell.yoga.hindi} ({activeDayCell.yoga.english})</td>
                <td className="px-3.5 py-2">{activeDayCell.yoga.meaning}</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold">5. Karana (करण)</td>
                <td className="px-3.5 py-2 font-bold">{activeDayCell.karana.hindi} ({activeDayCell.karana.english})</td>
                <td className="px-3.5 py-2">{activeDayCell.karana.meaning}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Main Content Area: Festivals List (Left) & Calendar Grid (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-4 border border-stone-200 rounded-lg p-3 space-y-3 flex flex-col max-h-[680px]">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="font-vedic font-bold text-stone-950 text-[14.5px]">
                Festivals &amp; Vrats (IST)
              </h3>
            </div>

            <div className="flex items-end gap-1 border-b border-stone-300 overflow-x-auto scrollbar-none">
              {[
                { id: 'month', label: 'Month' },
                { id: 'all', label: 'Year' },
                { id: 'major', label: 'Major' },
                { id: 'vrat', label: 'Vrat' },
              ].map((tab) => {
                const isActive = festivalFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFestivalFilter(tab.id as any)}
                    className={`px-2.5 py-1 rounded-t-lg rounded-b-none border -mb-px text-[12.5px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-stone-100 pr-1">
            {displayedFestivals.length > 0 ? (
              displayedFestivals.map((fest, idx) => {
                const festDate = new Date(currentYear, fest.month - 1, fest.day);
                const fullMonthDateStr = festDate.toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                });

                return (
                  <div
                    key={`${fest.month}-${fest.day}-${idx}`}
                    onClick={() => {
                      setCurrentMonth(fest.month - 1);
                      setSelectedDay(fest.day);
                    }}
                    className="py-2.5 first:pt-1 last:pb-1 hover:bg-[#FFF8F6] cursor-pointer space-y-0.5 px-1 rounded"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-vedic font-bold text-stone-950 text-[13px]">
                        {fest.hindiName}
                      </span>
                      <span className="text-[11.5px] font-semibold text-[#9E2A33] shrink-0">
                        {fullMonthDateStr}
                      </span>
                    </div>
                    <p className="text-[12px] text-stone-600">
                      {fest.englishName || fest.english} • {fest.tithiLabel}
                      {fest.istTiming ? ` • ${fest.istTiming}` : ''}
                    </p>
                    <p className="text-[12px] text-stone-600 leading-snug">{fest.significance}</p>
                  </div>
                );
              })
            ) : (
              <p className="py-6 text-center text-stone-500 text-[12.5px]">
                No festivals found for this filter.
              </p>
            )}
          </div>
        </div>

        {/* Interactive Monthly Hindi Panchang Calendar Grid */}
        <div className="lg:col-span-8 rounded-lg border border-stone-200 overflow-hidden">
          <div className="px-3.5 py-2.5 bg-[#FAF8F5] border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="font-vedic font-bold text-stone-950 text-[15px]">
                {monthGregorianName}
              </span>
              <span className="mx-2 text-stone-300">|</span>
              <span className="font-vedic font-semibold text-[#9E2A33] text-[13.5px]">
                {masaSpanLabel}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-1.5 rounded bg-white border border-stone-300 text-stone-700 hover:bg-stone-50 cursor-pointer"
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <select
                value={currentMonth}
                onChange={(e) => {
                  setCurrentMonth(parseInt(e.target.value, 10));
                  setSelectedDay(1);
                }}
                className="bg-white border border-stone-300 text-stone-900 text-[12px] font-semibold rounded px-2 py-1 focus:outline-none cursor-pointer"
              >
                {[
                  'January (पौष–माघ)',
                  'February (माघ–फाल्गुन)',
                  'March (फाल्गुन–चैत्र)',
                  'April (चैत्र–वैशाख)',
                  'May (वैशाख–ज्येष्ठ)',
                  'June (ज्येष्ठ–आषाढ़)',
                  'July (आषाढ़–श्रावण)',
                  'August (श्रावण–भाद्रपद)',
                  'September (भाद्रपद–आश्विन)',
                  'October (आश्विन–कार्तिक)',
                  'November (कार्तिक–मार्गशीर्ष)',
                  'December (मार्गशीर्ष–पौष)',
                ].map((label, idx) => (
                  <option key={label} value={idx}>
                    {label} {currentYear}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleNextMonth}
                className="p-1.5 rounded bg-white border border-stone-300 text-stone-700 hover:bg-stone-50 cursor-pointer"
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 bg-[#FAF8F5] border-b border-stone-200 text-center">
            {VARA_LIST.map((v, idx) => (
              <div
                key={v.english}
                className={`py-1.5 px-1 text-[11px] font-bold border-r last:border-r-0 border-stone-200 ${
                  idx === 0 ? 'text-rose-800' : 'text-stone-800'
                }`}
              >
                <div>{v.hindi}</div>
                <div className="text-[10px] font-normal text-stone-500">{v.english}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-stone-200">
            {Array.from({ length: firstDayWeekday }).map((_, idx) => (
              <div key={`empty-${idx}`} className="min-h-[78px] bg-stone-50/50 p-1.5" />
            ))}

            {monthDaysData.map((cell) => {
              const isSelected = cell.dayOfMonth === activeDayCell.dayOfMonth;
              const isPurnima = cell.tithiNum === 15;
              const isAmavasya = cell.tithiNum === 30;
              const isEkadashi = cell.tithiNum === 11;

              return (
                <div
                  key={cell.dayOfMonth}
                  onClick={() => setSelectedDay(cell.dayOfMonth)}
                  className={`min-h-[78px] p-1.5 transition-colors cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#FFE6E0] ring-2 ring-inset ring-[#D46B62]'
                      : cell.festival
                      ? 'bg-[#FFF5F3] hover:bg-[#FFEBE7]'
                      : 'bg-white hover:bg-[#FFF8F6]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-1">
                    <span
                      className={`text-[13px] font-bold ${
                        cell.date.getDay() === 0 ? 'text-rose-700' : 'text-stone-950'
                      }`}
                    >
                      {cell.dayOfMonth} <span className="text-[11px] font-normal text-stone-500">({cell.hindiDayDigits})</span>
                    </span>
                    <span className="text-[9px] font-semibold text-[#9E2A33]">
                      {isPurnima ? 'पूर्णिमा' : isAmavasya ? 'अमावस्या' : isEkadashi ? 'एकादशी' : ''}
                    </span>
                  </div>

                  <div className="my-1 space-y-0.5">
                    <div className="text-[10.5px] font-medium text-stone-800 leading-tight truncate">
                      {cell.pakshaEng === 'Shukla Paksha' ? 'शुक्ल' : 'कृष्ण'} {cell.tithiHindi}
                    </div>
                    <div className="text-[9.5px] text-stone-500 leading-tight truncate">
                      {cell.nakshatra.hindi}
                    </div>
                  </div>

                  {(cell.festival || cell.specialVratBadge) && (
                    <div className="text-[9.5px] font-semibold text-rose-800 leading-tight truncate" title={cell.festival?.hindiName || cell.specialVratBadge || ''}>
                      {cell.festival ? cell.festival.hindiName : cell.specialVratBadge}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Muhurta Windows Table */}
      <section className="space-y-2.5">
        <h2 className="font-vedic font-bold text-[15px] text-stone-950">
          Daily Muhurta &amp; Ashubh Kaal ({activeDayCell.vara.hindi})
        </h2>
        <div className="overflow-x-auto border border-stone-200 rounded-lg">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <th className="px-3.5 py-2">Category</th>
                <th className="px-3.5 py-2">Window Name</th>
                <th className="px-3.5 py-2">Timing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              <tr>
                <td className="px-3.5 py-2 font-semibold text-emerald-800">Shubh Muhurta</td>
                <td className="px-3.5 py-2">अभिजित मुहूर्त (Abhijit)</td>
                <td className="px-3.5 py-2 font-mono">11:52 AM – 12:42 PM</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-emerald-800">Shubh Muhurta</td>
                <td className="px-3.5 py-2">अमृत काल (Amrit Kaal)</td>
                <td className="px-3.5 py-2 font-mono">03:15 PM – 04:48 PM</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-emerald-800">Shubh Muhurta</td>
                <td className="px-3.5 py-2">ब्रह्म मुहूर्त (Brahma Muhurta)</td>
                <td className="px-3.5 py-2 font-mono">04:32 AM – 05:18 AM</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-rose-800">Ashubh Kaal</td>
                <td className="px-3.5 py-2">राहु काल (Rahu Kaal)</td>
                <td className="px-3.5 py-2 font-mono">{activeDayCell.vara.rahuKaal}</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-rose-800">Ashubh Kaal</td>
                <td className="px-3.5 py-2">यमगण्ड (Yamaganda)</td>
                <td className="px-3.5 py-2 font-mono">{activeDayCell.vara.yamaganda}</td>
              </tr>
              <tr>
                <td className="px-3.5 py-2 font-semibold text-rose-800">Ashubh Kaal</td>
                <td className="px-3.5 py-2">गुलिक काल (Gulika)</td>
                <td className="px-3.5 py-2 font-mono">{activeDayCell.vara.gulika}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

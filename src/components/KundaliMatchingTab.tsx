import React, { useState, useEffect } from 'react';
import { VEDIC_RASIS, NAKSHATRAS } from '../data';
import { UserProfile } from '../types';
import { calculatePlanetaryPositions } from '../vedicMath';

interface NakshatraAttributes {
  gana: 'Deva' | 'Manushya' | 'Rakshasa';
  nadi: 'Adi (Vata)' | 'Madhya (Pitta)' | 'Antya (Kapha)';
  animal: string;
  animalKey: string;
}

const NAKSHATRA_ATTRIBUTES: Record<string, NakshatraAttributes> = {
  Ashwini: { gana: 'Deva', nadi: 'Adi (Vata)', animal: 'Ashva (Horse)', animalKey: 'horse' },
  Bharani: { gana: 'Manushya', nadi: 'Madhya (Pitta)', animal: 'Gaja (Elephant)', animalKey: 'elephant' },
  Krittika: { gana: 'Rakshasa', nadi: 'Antya (Kapha)', animal: 'Mesha (Ram/Sheep)', animalKey: 'sheep' },
  Rohini: { gana: 'Manushya', nadi: 'Antya (Kapha)', animal: 'Sarpa (Serpent)', animalKey: 'serpent' },
  Mrigashira: { gana: 'Deva', nadi: 'Madhya (Pitta)', animal: 'Sarpa (Serpent)', animalKey: 'serpent' },
  Ardra: { gana: 'Manushya', nadi: 'Adi (Vata)', animal: 'Shvan (Dog)', animalKey: 'dog' },
  Punarvasu: { gana: 'Deva', nadi: 'Adi (Vata)', animal: 'Marjara (Cat)', animalKey: 'cat' },
  Pushya: { gana: 'Deva', nadi: 'Madhya (Pitta)', animal: 'Mesha (Ram/Sheep)', animalKey: 'sheep' },
  Ashlesha: { gana: 'Rakshasa', nadi: 'Antya (Kapha)', animal: 'Marjara (Cat)', animalKey: 'cat' },
  Magha: { gana: 'Rakshasa', nadi: 'Antya (Kapha)', animal: 'Mushaka (Rat)', animalKey: 'rat' },
  'Purva Phalguni': { gana: 'Manushya', nadi: 'Madhya (Pitta)', animal: 'Mushaka (Rat)', animalKey: 'rat' },
  'Uttara Phalguni': { gana: 'Manushya', nadi: 'Adi (Vata)', animal: 'Gau (Cow)', animalKey: 'cow' },
  Hasta: { gana: 'Deva', nadi: 'Adi (Vata)', animal: 'Mahisha (Buffalo)', animalKey: 'buffalo' },
  Chitra: { gana: 'Rakshasa', nadi: 'Madhya (Pitta)', animal: 'Vyaghra (Tiger)', animalKey: 'tiger' },
  Swati: { gana: 'Deva', nadi: 'Antya (Kapha)', animal: 'Mahisha (Buffalo)', animalKey: 'buffalo' },
  Vishakha: { gana: 'Rakshasa', nadi: 'Antya (Kapha)', animal: 'Vyaghra (Tiger)', animalKey: 'tiger' },
  Anuradha: { gana: 'Deva', nadi: 'Madhya (Pitta)', animal: 'Mriga (Deer)', animalKey: 'deer' },
  Jyeshtha: { gana: 'Rakshasa', nadi: 'Adi (Vata)', animal: 'Mriga (Deer)', animalKey: 'deer' },
  Mula: { gana: 'Rakshasa', nadi: 'Adi (Vata)', animal: 'Shvan (Dog)', animalKey: 'dog' },
  'Purva Ashadha': { gana: 'Manushya', nadi: 'Madhya (Pitta)', animal: 'Vanara (Monkey)', animalKey: 'monkey' },
  'Uttara Ashadha': { gana: 'Manushya', nadi: 'Antya (Kapha)', animal: 'Nakula (Mongoose)', animalKey: 'mongoose' },
  Shravana: { gana: 'Deva', nadi: 'Antya (Kapha)', animal: 'Vanara (Monkey)', animalKey: 'monkey' },
  Dhanishta: { gana: 'Rakshasa', nadi: 'Madhya (Pitta)', animal: 'Simha (Lion)', animalKey: 'lion' },
  Shatabhisha: { gana: 'Rakshasa', nadi: 'Adi (Vata)', animal: 'Ashva (Horse)', animalKey: 'horse' },
  'Purva Bhadrapada': { gana: 'Manushya', nadi: 'Adi (Vata)', animal: 'Simha (Lion)', animalKey: 'lion' },
  'Uttara Bhadrapada': { gana: 'Manushya', nadi: 'Madhya (Pitta)', animal: 'Gau (Cow)', animalKey: 'cow' },
  Revati: { gana: 'Deva', nadi: 'Antya (Kapha)', animal: 'Gaja (Elephant)', animalKey: 'elephant' },
};

const RASI_VARNA_MAP: Record<string, { varna: string; rank: number }> = {
  Karka: { varna: 'Brahmin (Water / Wisdom)', rank: 4 },
  Vrischika: { varna: 'Brahmin (Water / Wisdom)', rank: 4 },
  Meena: { varna: 'Brahmin (Water / Wisdom)', rank: 4 },
  Mesha: { varna: 'Kshatriya (Fire / Leadership)', rank: 3 },
  Simha: { varna: 'Kshatriya (Fire / Leadership)', rank: 3 },
  Dhanu: { varna: 'Kshatriya (Fire / Leadership)', rank: 3 },
  Vrishabha: { varna: 'Vaishya (Earth / Commerce)', rank: 2 },
  Kanya: { varna: 'Vaishya (Earth / Commerce)', rank: 2 },
  Makara: { varna: 'Vaishya (Earth / Commerce)', rank: 2 },
  Mithuna: { varna: 'Shudra (Air / Enterprise & Skill)', rank: 1 },
  Tula: { varna: 'Shudra (Air / Enterprise & Skill)', rank: 1 },
  Kumbha: { varna: 'Shudra (Air / Enterprise & Skill)', rank: 1 },
};

const RASI_VASHYA_MAP: Record<string, { vashya: string; group: string }> = {
  Mesha: { vashya: 'Chatushpada (Quadruped)', group: 'chatushpada' },
  Vrishabha: { vashya: 'Chatushpada (Quadruped)', group: 'chatushpada' },
  Mithuna: { vashya: 'Manava (Human / Biped)', group: 'manava' },
  Karka: { vashya: 'Jalachara (Water-Dweller)', group: 'jalachara' },
  Simha: { vashya: 'Vanachara (Wild / Forest Beast)', group: 'vanachara' },
  Kanya: { vashya: 'Manava (Human / Biped)', group: 'manava' },
  Tula: { vashya: 'Manava (Human / Biped)', group: 'manava' },
  Vrischika: { vashya: 'Keeta (Insect / Scorpion)', group: 'keeta' },
  Dhanu: { vashya: 'Manava / Chatushpada', group: 'manava' },
  Makara: { vashya: 'Jalachara / Chatushpada', group: 'jalachara' },
  Kumbha: { vashya: 'Manava (Human / Biped)', group: 'manava' },
  Meena: { vashya: 'Jalachara (Water-Dweller)', group: 'jalachara' },
};

const TARA_NAMES = [
  'Janma (Destiny / Vitality)',
  'Sampat (Wealth & Abundance)',
  'Vipat (Obstacle & Caution)',
  'Kshema (Well-being & Prosperity)',
  'Pratyak (Friction & Resistance)',
  'Sadhana (Accomplishment & Success)',
  'Naidhana (Vadha / Vulnerability)',
  'Mitra (Friendship & Harmony)',
  'Parama Mitra (Supreme Alliance)',
];

const ENEMY_YONI_PAIRS: [string, string][] = [
  ['horse', 'buffalo'],
  ['elephant', 'lion'],
  ['sheep', 'monkey'],
  ['serpent', 'mongoose'],
  ['dog', 'deer'],
  ['cat', 'rat'],
  ['cow', 'tiger'],
];

interface KundaliMatchingTabProps {
  activeProfileId: string;
  profiles: UserProfile[];
}

export function KundaliMatchingTab({ activeProfileId, profiles }: KundaliMatchingTabProps) {
  const currentProfile = profiles.find((p) => p.id === activeProfileId) || profiles[0];

  const [partner1ProfileId, setPartner1ProfileId] = useState<string>(currentProfile?.id || 'profile-1');
  const [partner2ProfileId, setPartner2ProfileId] = useState<string>('custom');

  const [person1, setPerson1] = useState({
    name: 'First Partner (Seeker)',
    rasi: 'Mesha',
    nakshatra: 'Ashwini',
    isManglik: false,
    lagnaRasi: 1,
  });

  const [person2, setPerson2] = useState({
    name: 'Second Partner',
    rasi: 'Simha',
    nakshatra: 'Magha',
    isManglik: false,
    lagnaRasi: 5,
  });

  useEffect(() => {
    const prof = profiles.find((p) => p.id === partner1ProfileId) || currentProfile;
    if (prof) {
      const [year, month, day] = prof.birthDate.split('-').map(Number);
      const [hour, minute] = prof.birthTime.split(':').map(Number);
      const birthDateTime = new Date(year, month - 1, day, hour, minute);

      const natalCalc = calculatePlanetaryPositions(
        birthDateTime,
        prof.latitude ?? 28.6139,
        prof.longitude ?? 77.209
      );

      const natalMoon = natalCalc.planets.find((p) => p.name === 'Chandra') || natalCalc.planets[1];
      const mars = natalCalc.planets.find((p) => p.name === 'Mangal');
      const isManglik = mars ? [1, 4, 7, 8, 12].includes(mars.house) : false;

      setPerson1({
        name: prof.label || 'First Partner (Seeker)',
        rasi: natalMoon.rasiName || 'Mesha',
        nakshatra: natalMoon.nakshatra || 'Ashwini',
        isManglik,
        lagnaRasi: natalCalc.lagnaRasi,
      });
    }
  }, [partner1ProfileId, currentProfile, profiles]);

  useEffect(() => {
    if (partner2ProfileId !== 'custom') {
      const prof = profiles.find((p) => p.id === partner2ProfileId);
      if (prof) {
        const [year, month, day] = prof.birthDate.split('-').map(Number);
        const [hour, minute] = prof.birthTime.split(':').map(Number);
        const birthDateTime = new Date(year, month - 1, day, hour, minute);

        const natalCalc = calculatePlanetaryPositions(
          birthDateTime,
          prof.latitude ?? 28.6139,
          prof.longitude ?? 77.209
        );

        const natalMoon = natalCalc.planets.find((p) => p.name === 'Chandra') || natalCalc.planets[1];
        const mars = natalCalc.planets.find((p) => p.name === 'Mangal');
        const isManglik = mars ? [1, 4, 7, 8, 12].includes(mars.house) : false;

        setPerson2({
          name: prof.label || 'Second Partner',
          rasi: natalMoon.rasiName || 'Simha',
          nakshatra: natalMoon.nakshatra || 'Magha',
          isManglik,
          lagnaRasi: natalCalc.lagnaRasi,
        });
      }
    }
  }, [partner2ProfileId, profiles]);

  const calculateGunas = () => {
    const rasi1Idx = VEDIC_RASIS.findIndex((r) => r.sanskritName === person1.rasi);
    const rasi2Idx = VEDIC_RASIS.findIndex((r) => r.sanskritName === person2.rasi);
    const nak1Idx = NAKSHATRAS.findIndex((n) => n.name === person1.nakshatra);
    const nak2Idx = NAKSHATRAS.findIndex((n) => n.name === person2.nakshatra);

    const rasi1 = VEDIC_RASIS[rasi1Idx] || VEDIC_RASIS[0];
    const rasi2 = VEDIC_RASIS[rasi2Idx] || VEDIC_RASIS[1];

    const nak1Attr: NakshatraAttributes = NAKSHATRA_ATTRIBUTES[person1.nakshatra] || {
      gana: 'Deva',
      nadi: 'Adi (Vata)',
      animal: 'Ashva (Horse)',
      animalKey: 'horse',
    };
    const nak2Attr: NakshatraAttributes = NAKSHATRA_ATTRIBUTES[person2.nakshatra] || {
      gana: 'Manushya',
      nadi: 'Madhya (Pitta)',
      animal: 'Gaja (Elephant)',
      animalKey: 'elephant',
    };

    const varna1 = RASI_VARNA_MAP[person1.rasi] || { varna: 'Kshatriya (Fire / Leadership)', rank: 3 };
    const varna2 = RASI_VARNA_MAP[person2.rasi] || { varna: 'Brahmin (Water / Wisdom)', rank: 4 };

    const vashya1 = RASI_VASHYA_MAP[person1.rasi] || { vashya: 'Chatushpada (Quadruped)', group: 'chatushpada' };
    const vashya2 = RASI_VASHYA_MAP[person2.rasi] || { vashya: 'Manava (Human / Biped)', group: 'manava' };

    // 1. Varna (1 Point) - Spiritual ego & natural life orientation
    const varnaPoints = varna1.rank >= varna2.rank ? 1 : 0;
    const varnaFormula = `Boy Rank (${varna1.rank}) ${varna1.rank >= varna2.rank ? '≥' : '<'} Girl Rank (${varna2.rank}) → ${varnaPoints} pt`;
    const varnaDesc =
      varnaPoints === 1
        ? 'Spiritual ego harmony & mutual deference. Boy matches or exceeds girl caste rank.'
        : 'Spiritual ego friction; groom should respect bride’s intellectual insights with humility.';

    // 2. Vashya (2 Points) - Mutual psychological magnetic pull and dominance
    let vashyaPoints = 1;
    if (vashya1.group === vashya2.group) {
      vashyaPoints = 2;
    } else if (
      (vashya1.group === 'manava' && vashya2.group === 'chatushpada') ||
      (vashya1.group === 'manava' && vashya2.group === 'jalachara')
    ) {
      vashyaPoints = 1.5;
    } else if (vashya1.group === 'vanachara' || vashya2.group === 'vanachara') {
      vashyaPoints = vashya1.group === vashya2.group ? 2 : 0;
    } else if (vashya1.group === 'keeta' || vashya2.group === 'keeta') {
      vashyaPoints = 0.5;
    }
    const vashyaFormula = `${vashya1.group} vs ${vashya2.group} alignment → ${vashyaPoints} pts`;
    const vashyaDesc =
      vashyaPoints >= 1.5
        ? 'Natural mutual magnetism and psychological responsiveness.'
        : 'Requires conscious patience in shared decisions and autonomy.';

    // 3. Tara (3 Points) - Destiny resonance & birth star health vitality
    const boyToGirlTara = ((nak2Idx - nak1Idx + 27) % 9) + 1;
    const girlToBoyTara = ((nak1Idx - nak2Idx + 27) % 9) + 1;
    const isAuspiciousTara = (t: number) => [2, 4, 6, 8, 9].includes(t);
    const boyTaraOk = isAuspiciousTara(boyToGirlTara);
    const girlTaraOk = isAuspiciousTara(girlToBoyTara);
    let taraPoints = 0;
    if (boyTaraOk && girlTaraOk) taraPoints = 3;
    else if (boyTaraOk || girlTaraOk) taraPoints = 1.5;
    else taraPoints = 0;

    const boyTaraLabel = TARA_NAMES[boyToGirlTara - 1] || `${boyToGirlTara}th Tara`;
    const girlTaraLabel = TARA_NAMES[girlToBoyTara - 1] || `${girlToBoyTara}th Tara`;
    const taraFormula = `Boy→Girl: ${boyToGirlTara} (${boyTaraOk ? 'Auspicious' : 'Inauspicious'}) & Girl→Boy: ${girlToBoyTara} (${girlTaraOk ? 'Auspicious' : 'Inauspicious'})`;
    const taraDesc =
      taraPoints === 3
        ? 'Mutual karmic longevity, health vitality, and enduring destiny fortune.'
        : taraPoints === 1.5
        ? 'Balanced destiny vitality; regular prayer supports longevity.'
        : 'Vadha/Vipat tara tension present; Mahamrityunjaya chanting advised.';

    // 4. Yoni (4 Points) - Instinctive biological and intimate harmony
    const isEnemyYoni = ENEMY_YONI_PAIRS.some(
      ([a, b]) =>
        (a === nak1Attr.animalKey && b === nak2Attr.animalKey) ||
        (b === nak1Attr.animalKey && a === nak2Attr.animalKey)
    );
    let yoniPoints = 2;
    if (nak1Attr.animalKey === nak2Attr.animalKey) {
      yoniPoints = 4;
    } else if (isEnemyYoni) {
      yoniPoints = 0;
    } else {
      yoniPoints = 2;
    }
    const yoniFormula = isEnemyYoni
      ? `Hostile Yoni Pair (${nak1Attr.animalKey} ⚔ ${nak2Attr.animalKey}) → 0 pts`
      : nak1Attr.animalKey === nak2Attr.animalKey
      ? `Identical Yoni (${nak1Attr.animalKey}) → 4 pts`
      : `Neutral Yoni (${nak1Attr.animalKey} ~ ${nak2Attr.animalKey}) → 2 pts`;
    const yoniDesc =
      yoniPoints === 4
        ? 'Supreme biological chemistry, instinctual empathy, and marital bliss.'
        : yoniPoints >= 2
        ? 'Balanced natural harmony and physiological understanding.'
        : 'Shatru Yoni (biological incompatibility); conscious warmth and understanding essential.';

    // 5. Graha Maitri (5 Points) - Moon Sign Lord friendship & mental wavelength
    const lord1 = rasi1.lord;
    const lord2 = rasi2.lord;
    const devaGroup = ['Surya', 'Chandra', 'Mangal', 'Guru'];
    const asuraGroup = ['Budha', 'Shukra', 'Shani'];
    let maitriPoints = 3;
    let maitriType = 'Neutral (Sama)';
    if (lord1 === lord2) {
      maitriPoints = 5;
      maitriType = 'Same Lord (Mitra)';
    } else if (
      (devaGroup.includes(lord1) && devaGroup.includes(lord2)) ||
      (asuraGroup.includes(lord1) && asuraGroup.includes(lord2))
    ) {
      maitriPoints = 4;
      maitriType = 'Natural Friends (Mitra)';
    } else if (
      (lord1 === 'Surya' && lord2 === 'Shani') ||
      (lord1 === 'Shani' && lord2 === 'Surya') ||
      (lord1 === 'Mangal' && lord2 === 'Budha') ||
      (lord1 === 'Budha' && lord2 === 'Mangal')
    ) {
      maitriPoints = 0.5;
      maitriType = 'Bitter Enemies (Shatru)';
    } else if (
      (lord1 === 'Surya' && lord2 === 'Budha') ||
      (lord1 === 'Budha' && lord2 === 'Surya')
    ) {
      maitriPoints = 5;
      maitriType = 'Budhaditya Alliance (Mitra)';
    }
    const maitriFormula = `${lord1} vs ${lord2} (${maitriType}) → ${maitriPoints} pts`;
    const maitriDesc =
      maitriPoints >= 4
        ? 'Excellent mental resonance, mutual worldview, and joyful daily companionship.'
        : maitriPoints >= 3
        ? 'Cordial understanding with room for diverse perspectives.'
        : 'Different thought processes; regular open communication helps bridge gaps.';

    // 6. Gana (6 Points) - Temperament & innate nature
    const gana1 = nak1Attr.gana;
    const gana2 = nak2Attr.gana;
    let ganaPoints = 6;
    if (gana1 === gana2) {
      ganaPoints = 6;
    } else if ((gana1 === 'Deva' && gana2 === 'Manushya') || (gana1 === 'Manushya' && gana2 === 'Deva')) {
      ganaPoints = 5;
    } else if (gana1 === 'Deva' && gana2 === 'Rakshasa') {
      ganaPoints = 1;
    } else if (gana1 === 'Manushya' && gana2 === 'Rakshasa') {
      ganaPoints = 0;
    } else if (gana1 === 'Rakshasa' && gana2 === 'Deva') {
      ganaPoints = 0;
    } else if (gana1 === 'Rakshasa' && gana2 === 'Manushya') {
      ganaPoints = 0;
    }
    const ganaFormula = `Boy ${gana1} vs Girl ${gana2} → ${ganaPoints} pts`;
    const ganaDesc =
      ganaPoints >= 5
        ? 'Harmonious temperament, lifestyle rhythm, and complementary coping styles.'
        : 'Temperamental contrast; groom and bride require gentle accommodation.';

    // 7. Bhakoot (7 Points) - Moon sign distance & family happiness
    const rasiDist = ((rasi2Idx - rasi1Idx + 12) % 12) + 1;
    let isBhakootDosha = false;
    let bhakootPoints = 7;
    let bhakootName = `${rasiDist}/${(14 - rasiDist) % 12 || 12}`;
    if (rasiDist === 1) {
      bhakootName = '1/1 (Same Sign)';
      bhakootPoints = 7;
    } else if (rasiDist === 7) {
      bhakootName = '1/7 (Samasaptaka - Mutual Aspect)';
      bhakootPoints = 7;
    } else if ([3, 11].includes(rasiDist)) {
      bhakootName = '3/11 (Trine / Growth)';
      bhakootPoints = 7;
    } else if ([4, 10].includes(rasiDist)) {
      bhakootName = '4/10 (Kendra)';
      bhakootPoints = 7;
    } else if ([5, 9].includes(rasiDist)) {
      bhakootName = '5/9 (Navapanchama - Auspicious)';
      bhakootPoints = 7;
    } else if ([2, 12].includes(rasiDist)) {
      bhakootName = '2/12 (Dwidwadasha - Financial / Travel)';
      if (lord1 === lord2) {
        bhakootPoints = 7;
        bhakootName += ' (Dosha Cancelled by Same Lord)';
      } else {
        isBhakootDosha = true;
        bhakootPoints = 0;
      }
    } else if ([6, 8].includes(rasiDist)) {
      bhakootName = '6/8 (Shadashtaka - Health / Discord)';
      if (lord1 === lord2) {
        bhakootPoints = 7;
        bhakootName += ' (Dosha Cancelled by Same Lord)';
      } else {
        isBhakootDosha = true;
        bhakootPoints = 0;
      }
    }
    const bhakootFormula = `Rasi Relative Distance: ${bhakootName} → ${bhakootPoints} pts`;
    const bhakootDesc =
      bhakootPoints === 7
        ? 'Abundant domestic peace, wealth accumulation, and family longevity.'
        : 'Bhakoot friction indicated; regular Shiva-Parvati worship brings harmony.';

    // 8. Nadi (8 Points) - Physiological health, genetic compatibility & progeny
    const nadi1 = nak1Attr.nadi;
    const nadi2 = nak2Attr.nadi;
    const isNadiDosha = nadi1 === nadi2;
    const nadiPoints = isNadiDosha ? 0 : 8;
    const nadiFormula = isNadiDosha
      ? `Same Nadi (${nadi1}) → 0 pts (Nadi Dosha Active)`
      : `Different Nadis (${nadi1} ≠ ${nadi2}) → 8 pts (Dosha Free)`;
    const nadiDesc = !isNadiDosha
      ? 'Immunity vitality, balanced tridosha equilibrium, and healthy progeny.'
      : 'Nadi Dosha active (same metabolic constitution). Classical Parihar: gold/grain charity, Mahamrityunjaya japa.';

    const total =
      varnaPoints + vashyaPoints + taraPoints + yoniPoints + maitriPoints + ganaPoints + bhakootPoints + nadiPoints;

    return {
      total: Math.round(total * 10) / 10,
      max: 36,
      verdict:
        total >= 28
          ? 'Uttama (Excellent Match - High Harmony)'
          : total >= 18
          ? 'Madhyama (Auspicious & Acceptable Match)'
          : 'Adhama (Vulnerable Match — Specific Vedic Parihars Advised)',
      isManglikMatch: person1.isManglik === person2.isManglik,
      isBhakootDosha,
      isNadiDosha,
      koots: [
        {
          name: '1. Varna (Spiritual Ego)',
          boyClass: varna1.varna,
          girlClass: varna2.varna,
          points: varnaPoints,
          max: 1,
          formula: varnaFormula,
          description: varnaDesc,
        },
        {
          name: '2. Vashya (Mutual Attraction)',
          boyClass: vashya1.vashya,
          girlClass: vashya2.vashya,
          points: vashyaPoints,
          max: 2,
          formula: vashyaFormula,
          description: vashyaDesc,
        },
        {
          name: '3. Tara (Destiny & Health)',
          boyClass: boyTaraLabel,
          girlClass: girlTaraLabel,
          points: taraPoints,
          max: 3,
          formula: taraFormula,
          description: taraDesc,
        },
        {
          name: '4. Yoni (Intimate Harmony)',
          boyClass: nak1Attr.animal,
          girlClass: nak2Attr.animal,
          points: yoniPoints,
          max: 4,
          formula: yoniFormula,
          description: yoniDesc,
        },
        {
          name: '5. Graha Maitri (Lord Friendship)',
          boyClass: `${lord1} (${person1.rasi})`,
          girlClass: `${lord2} (${person2.rasi})`,
          points: maitriPoints,
          max: 5,
          formula: maitriFormula,
          description: maitriDesc,
        },
        {
          name: '6. Gana (Temperament)',
          boyClass: gana1,
          girlClass: gana2,
          points: ganaPoints,
          max: 6,
          formula: ganaFormula,
          description: ganaDesc,
        },
        {
          name: '7. Bhakoot (Emotional Bond)',
          boyClass: `${person1.rasi} (Rasi ${rasi1Idx + 1})`,
          girlClass: `${person2.rasi} (Rasi ${rasi2Idx + 1})`,
          points: bhakootPoints,
          max: 7,
          formula: bhakootFormula,
          description: bhakootDesc,
        },
        {
          name: '8. Nadi (Progeny & Health)',
          boyClass: nadi1,
          girlClass: nadi2,
          points: nadiPoints,
          max: 8,
          formula: nadiFormula,
          description: nadiDesc,
        },
      ],
    };
  };

  const results = calculateGunas();

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-6 text-stone-800">
      {/* Minimal Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="font-vedic font-bold text-[18px] text-stone-950">
            Ashtakoot Guna Milan &amp; Marriage Matching
          </h1>
          <p className="text-[13px] text-stone-600 mt-0.5">
            36-point Vedic compatibility analysis across 8 Koots, Kuja (Manglik) Dosha, Bhakoot, and Nadi.
          </p>
        </div>
        <span className="text-[12.5px] font-medium text-stone-600 shrink-0">
          Minimum Auspicious Threshold: 18 / 36
        </span>
      </div>

      {/* Partner Selection Table */}
      <div className="overflow-x-auto border border-stone-200 rounded-lg">
        <table className="w-full text-left text-[13px] border-collapse">
          <thead>
            <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
              <th className="py-2 px-3">Partner</th>
              <th className="py-2 px-3">Profile / Preset</th>
              <th className="py-2 px-3">Name</th>
              <th className="py-2 px-3">Moon Rasi</th>
              <th className="py-2 px-3">Nakshatra</th>
              <th className="py-2 px-3">Manglik Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 bg-white">
            <tr>
              <td className="py-2.5 px-3 font-semibold text-stone-900 whitespace-nowrap">First Partner</td>
              <td className="py-2.5 px-3">
                <select
                  value={partner1ProfileId}
                  onChange={(e) => setPartner1ProfileId(e.target.value)}
                  className="border border-stone-300 rounded px-2 py-1 text-[12.5px] bg-white text-stone-900 cursor-pointer"
                >
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label || `Profile ${p.id.replace('profile-', '')}`}
                    </option>
                  ))}
                </select>
              </td>
              <td className="py-2.5 px-3">
                <input
                  type="text"
                  value={person1.name}
                  onChange={(e) => setPerson1({ ...person1, name: e.target.value })}
                  className="border border-stone-300 rounded px-2 py-1 text-[12.5px] bg-white text-stone-900 w-40"
                />
              </td>
              <td className="py-2.5 px-3">
                <select
                  value={person1.rasi}
                  onChange={(e) => setPerson1({ ...person1, rasi: e.target.value })}
                  className="border border-stone-300 rounded px-2 py-1 text-[12.5px] bg-white text-stone-900 cursor-pointer"
                >
                  {VEDIC_RASIS.map((r) => (
                    <option key={r.sanskritName} value={r.sanskritName}>
                      {r.sanskritName} ({r.englishName})
                    </option>
                  ))}
                </select>
              </td>
              <td className="py-2.5 px-3">
                <select
                  value={person1.nakshatra}
                  onChange={(e) => setPerson1({ ...person1, nakshatra: e.target.value })}
                  className="border border-stone-300 rounded px-2 py-1 text-[12.5px] bg-white text-stone-900 cursor-pointer"
                >
                  {NAKSHATRAS.map((n) => (
                    <option key={n.name} value={n.name}>
                      {n.name} ({n.lord})
                    </option>
                  ))}
                </select>
              </td>
              <td className="py-2.5 px-3">
                <button
                  type="button"
                  onClick={() => setPerson1({ ...person1, isManglik: !person1.isManglik })}
                  className={`px-2.5 py-1 rounded text-[12px] font-semibold border cursor-pointer ${
                    person1.isManglik
                      ? 'bg-rose-50 text-rose-800 border-rose-300'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  }`}
                >
                  {person1.isManglik ? 'Manglik' : 'Non-Manglik'}
                </button>
              </td>
            </tr>

            <tr>
              <td className="py-2.5 px-3 font-semibold text-stone-900 whitespace-nowrap">Second Partner</td>
              <td className="py-2.5 px-3">
                <select
                  value={partner2ProfileId}
                  onChange={(e) => setPartner2ProfileId(e.target.value)}
                  className="border border-stone-300 rounded px-2 py-1 text-[12.5px] bg-white text-stone-900 cursor-pointer"
                >
                  <option value="custom">Custom Partner</option>
                  {profiles
                    .filter((p) => p.id !== partner1ProfileId)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label || `Profile ${p.id.replace('profile-', '')}`}
                      </option>
                    ))}
                </select>
              </td>
              <td className="py-2.5 px-3">
                <input
                  type="text"
                  value={person2.name}
                  onChange={(e) => setPerson2({ ...person2, name: e.target.value })}
                  className="border border-stone-300 rounded px-2 py-1 text-[12.5px] bg-white text-stone-900 w-40"
                />
              </td>
              <td className="py-2.5 px-3">
                <select
                  value={person2.rasi}
                  onChange={(e) => setPerson2({ ...person2, rasi: e.target.value })}
                  className="border border-stone-300 rounded px-2 py-1 text-[12.5px] bg-white text-stone-900 cursor-pointer"
                >
                  {VEDIC_RASIS.map((r) => (
                    <option key={r.sanskritName} value={r.sanskritName}>
                      {r.sanskritName} ({r.englishName})
                    </option>
                  ))}
                </select>
              </td>
              <td className="py-2.5 px-3">
                <select
                  value={person2.nakshatra}
                  onChange={(e) => setPerson2({ ...person2, nakshatra: e.target.value })}
                  className="border border-stone-300 rounded px-2 py-1 text-[12.5px] bg-white text-stone-900 cursor-pointer"
                >
                  {NAKSHATRAS.map((n) => (
                    <option key={n.name} value={n.name}>
                      {n.name} ({n.lord})
                    </option>
                  ))}
                </select>
              </td>
              <td className="py-2.5 px-3">
                <button
                  type="button"
                  onClick={() => setPerson2({ ...person2, isManglik: !person2.isManglik })}
                  className={`px-2.5 py-1 rounded text-[12px] font-semibold border cursor-pointer ${
                    person2.isManglik
                      ? 'bg-rose-50 text-rose-800 border-rose-300'
                      : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  }`}
                >
                  {person2.isManglik ? 'Manglik' : 'Non-Manglik'}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Results & 8-Koot Breakdown */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div className="text-[15px] font-bold text-stone-950">
            Total Score:{' '}
            <span className="text-[#9E2A33] text-[18px] font-vedic">
              {results.total} / {results.max} Gunas
            </span>{' '}
            —{' '}
            <span
              className={
                results.total >= 28
                  ? 'text-emerald-800'
                  : results.total >= 18
                  ? 'text-[#9E2A33]'
                  : 'text-rose-800'
              }
            >
              {results.verdict}
            </span>
          </div>
          <div className="text-[13px] text-stone-700">
            Manglik: <strong>{results.isManglikMatch ? 'Balanced' : 'Mismatch'}</strong>
            {results.isNadiDosha && ' • Nadi Dosha Present'}
            {results.isBhakootDosha && ' • Bhakoot Dosha Present'}
          </div>
        </div>

        <div className="overflow-x-auto border border-stone-200 rounded-lg">
          <table className="w-full text-left text-[13px] border-collapse">
            <thead>
              <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <th className="py-2.5 px-3">Guna / Koot</th>
                <th className="py-2.5 px-3">Boy ({person1.name || 'Seeker'}) Classification</th>
                <th className="py-2.5 px-3">Girl ({person2.name || 'Partner'}) Classification</th>
                <th className="py-2.5 px-3 text-center">Obtained</th>
                <th className="py-2.5 px-3 text-center">Max</th>
                <th className="py-2.5 px-3">Calculation &amp; Vedic Rule</th>
                <th className="py-2.5 px-3">Compatibility Analysis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {results.koots.map((koot) => (
                <tr key={koot.name} className="hover:bg-stone-50/70">
                  <td className="py-2.5 px-3 font-semibold text-stone-900 whitespace-nowrap">{koot.name}</td>
                  <td className="py-2.5 px-3 font-medium text-stone-900 whitespace-nowrap bg-stone-50/30">
                    <span className="inline-block px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 text-[12px] font-medium">
                      {koot.boyClass}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-medium text-stone-900 whitespace-nowrap bg-stone-50/30">
                    <span className="inline-block px-2 py-0.5 rounded bg-rose-50 text-rose-900 border border-rose-200 text-[12px] font-medium">
                      {koot.girlClass}
                    </span>
                  </td>
                  <td
                    className={`py-2.5 px-3 font-mono font-bold text-center whitespace-nowrap ${
                      koot.points === koot.max
                        ? 'text-emerald-800'
                        : koot.points > 0
                        ? 'text-[#9E2A33]'
                        : 'text-rose-800'
                    }`}
                  >
                    {koot.points}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-center text-stone-600 whitespace-nowrap">{koot.max}</td>
                  <td className="py-2.5 px-3 font-mono text-[12px] text-stone-700">{koot.formula}</td>
                  <td className="py-2.5 px-3 text-stone-700 leading-snug">{koot.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Synthesis & Parihar Guidance (Plain List) */}
      <section className="pt-3 border-t border-stone-200 space-y-2.5">
        <h3 className="font-vedic font-bold text-[15px] text-stone-950">
          Astrological Synthesis &amp; Parihar Guidance
        </h3>
        <ul className="list-disc pl-5 space-y-1.5 text-[13.5px] text-stone-700 leading-relaxed">
          <li>
            <strong>Compatibility Overview:</strong> The total score of {results.total} / 36 indicates {results.verdict}.{' '}
            {person1.name}&apos;s temperament ({results.koots[5].points > 3 ? 'Resilient' : 'Sensitive'}) pairs with{' '}
            {person2.name}&apos;s approach for {results.total > 25 ? 'high' : 'moderate'} emotional synergy.
          </li>
          <li>
            <strong>Planetary Lord Resonance:</strong> Compare Moon sign lords{' '}
            {VEDIC_RASIS[VEDIC_RASIS.findIndex((r) => r.sanskritName === person1.rasi)]?.lord} and{' '}
            {VEDIC_RASIS[VEDIC_RASIS.findIndex((r) => r.sanskritName === person2.rasi)]?.lord} to gauge daily mutual understanding.
          </li>
          {results.isNadiDosha && (
            <li className="text-rose-900">
              <strong>Nadi Dosha Warning:</strong> Both partners share the same Nadi. Classical Parihar: charity of gold/grains or Mahamrityunjaya Mantra chanting prior to marriage.
            </li>
          )}
          {results.isBhakootDosha && (
            <li className="text-[#7A1C24]">
              <strong>Bhakoot Dosha Warning:</strong> Requires conscious emotional patience; worship of Shiva and Parvati harmonizes friction.
            </li>
          )}
          <li className={results.isManglikMatch ? 'text-emerald-900' : 'text-rose-900'}>
            <strong>Manglik Status:</strong>{' '}
            {results.isManglikMatch
              ? 'Both partners share matching Manglik status, balancing Mars energy.'
              : 'Manglik status mismatch detected; Kumbh Vivah or Mangal Shanti pujas are traditionally advised.'}
          </li>
        </ul>
      </section>
    </div>
  );
}

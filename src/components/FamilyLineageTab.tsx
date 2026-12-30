import React, { useState, useMemo, useEffect } from 'react';
import { UserProfile, PlanetPosition, VedicRasiName } from '../types';
import { calculatePlanetaryPositions, buildHouseStructure } from '../vedicMath';
import { VEDIC_RASIS } from '../data';

interface FamilyLineageTabProps {
  activeProfile?: UserProfile;
  profiles: UserProfile[];
  natalPlanets: PlanetPosition[];
  natalHouses: any[];
  lagnaRasi: string;
}

const RASI_ORDER: VedicRasiName[] = [
  'Mesha',
  'Vrishabha',
  'Mithuna',
  'Karka',
  'Simha',
  'Kanya',
  'Tula',
  'Vrischika',
  'Dhanu',
  'Makara',
  'Kumbha',
  'Meena',
];

const RASI_ELEMENTS: Record<string, 'Fire' | 'Earth' | 'Air' | 'Water'> = {
  Mesha: 'Fire',
  Simha: 'Fire',
  Dhanu: 'Fire',
  Vrishabha: 'Earth',
  Kanya: 'Earth',
  Makara: 'Earth',
  Mithuna: 'Air',
  Tula: 'Air',
  Kumbha: 'Air',
  Karka: 'Water',
  Vrischika: 'Water',
  Meena: 'Water',
};

const RASI_LORDS: Record<string, string> = {
  Mesha: 'Mangal',
  Vrishabha: 'Shukra',
  Mithuna: 'Budha',
  Karka: 'Chandra',
  Simha: 'Surya',
  Kanya: 'Budha',
  Tula: 'Shukra',
  Vrischika: 'Mangal',
  Dhanu: 'Guru',
  Makara: 'Shani',
  Kumbha: 'Shani',
  Meena: 'Guru',
};

function getMemberSixPillars(
  memberKey: 'father' | 'mother' | 'siblings' | 'spouse' | 'children' | 'inlaws',
  houses: any[],
  _planets: PlanetPosition[],
  profileName?: string
) {
  const rootHouseNum =
    memberKey === 'father'
      ? 9
      : memberKey === 'mother'
      ? 4
      : memberKey === 'spouse'
      ? 7
      : memberKey === 'children'
      ? 5
      : memberKey === 'siblings'
      ? 3
      : 8;

  const memberName =
    memberKey === 'father'
      ? profileName ? `${profileName}'s Father (Pitru)` : 'Father (Pitru)'
      : memberKey === 'mother'
      ? profileName ? `${profileName}'s Mother (Matru)` : 'Mother (Matru)'
      : memberKey === 'spouse'
      ? profileName ? `${profileName}'s Spouse (Kalatra)` : 'Spouse (Kalatra)'
      : memberKey === 'children'
      ? profileName ? `${profileName}'s Children (Putra / Santan)` : 'Children (Putra / Santan)'
      : memberKey === 'siblings'
      ? profileName ? `${profileName}'s Siblings (Sahodara)` : 'Siblings (Sahodara)'
      : profileName ? `${profileName}'s In-Laws & Extended Kin` : 'In-Laws & Extended Kin';

  const shortMemberName =
    memberKey === 'father'
      ? 'Father'
      : memberKey === 'mother'
      ? 'Mother'
      : memberKey === 'spouse'
      ? 'Spouse'
      : memberKey === 'children'
      ? 'Children'
      : memberKey === 'siblings'
      ? 'Siblings'
      : 'In-Laws';

  const getH = (n: number) =>
    houses.find((h) => h.houseNumber === n) || {
      houseNumber: n,
      rasiName: RASI_ORDER[(n - 1) % 12],
      rasiNumber: ((n - 1) % 12) + 1,
      signLord: RASI_LORDS[RASI_ORDER[(n - 1) % 12]] || 'Surya',
      planets: [],
    };

  const getDerivedH = (count: number) => getH(((rootHouseNum - 1 + count - 1) % 12) + 1);
  const rootHouse = getH(rootHouseNum);

  const wealthH = getDerivedH(2);
  const eduH4 = getDerivedH(4);
  const eduH5 = getDerivedH(5);
  const marriageH = getDerivedH(7);
  const propertyH = getDerivedH(4);
  const mentalH = getDerivedH(5);
  const ayurH = getDerivedH(8);

  const assessHouse = (h: any, naturalBenefics: string[] = ['Guru', 'Shukra', 'Budha', 'Chandra']) => {
    let score = 67;
    const occupants = h.planets || [];
    occupants.forEach((p: any) => {
      if (naturalBenefics.includes(p.name)) score += 9;
      if (['Shani', 'Mangal', 'Rahu', 'Ketu'].includes(p.name)) score -= 7;
      if (p.name === h.signLord) score += 6;
    });
    return {
      score: Math.min(96, Math.max(48, score)),
      occupantSummary:
        occupants.length > 0
          ? occupants.map((p: any) => p.name).join(', ')
          : 'Unoccupied (Lord ' + h.signLord + ')',
    };
  };

  const wealthAss = assessHouse(wealthH, ['Guru', 'Shukra', 'Budha']);
  const wealthRating =
    wealthAss.score >= 80
      ? 'Exceptional Prosperity'
      : wealthAss.score >= 65
      ? 'Stable & Progressive'
      : 'Moderate Inflow';
  const wealthDetails = `${shortMemberName}'s treasury and economic stability are governed by House ${wealthH.houseNumber} (${wealthH.rasiName}, lord ${wealthH.signLord}). Planetary disposition (${wealthAss.occupantSummary}) indicates steady asset preservation and financial dependability.`;

  const eduAss = assessHouse(eduH5, ['Budha', 'Guru', 'Shukra']);
  const eduRating =
    eduAss.score >= 80
      ? 'Distinguished & Scholarly'
      : eduAss.score >= 65
      ? 'Sharp Analytical Acumen'
      : 'Practical Skills Focus';
  const eduDetails = `${shortMemberName}'s academic foundation and wisdom follow Houses ${eduH4.houseNumber} and ${eduH5.houseNumber} (${eduH5.rasiName}, lord ${eduH5.signLord}), supporting sound judgment and specialized expertise.`;

  const marriageAss = assessHouse(marriageH, ['Shukra', 'Guru', 'Chandra']);
  const marriageRating =
    marriageAss.score >= 76
      ? 'Harmonious & Devoted'
      : marriageAss.score >= 62
      ? 'Enduring & Practical'
      : 'Dynamic / Needs Patience';
  const marriageDetails = `Conjugal harmony and relationship dynamics map to House ${marriageH.houseNumber} (${marriageH.rasiName}, lord ${marriageH.signLord}), indicating steadfast commitment and mutual loyalty.`;

  const propAss = assessHouse(propertyH, ['Mangal', 'Shukra', 'Guru']);
  const propRating =
    propAss.score >= 76
      ? 'Substantial Property & Vehicles'
      : propAss.score >= 62
      ? 'Residential Security'
      : 'Gradual Asset Buildup';
  const propDetails = `Land, residences, and vehicles (Vahana Sukha) trace to House ${propertyH.houseNumber} (${propertyH.rasiName}, lord ${propertyH.signLord}), supporting peaceful domestic comfort and property appreciation.`;

  const mentalAss = assessHouse(mentalH, ['Chandra', 'Guru', 'Budha']);
  const mentalRating =
    mentalAss.score >= 76
      ? 'Serene & Resilient'
      : mentalAss.score >= 62
      ? 'Sharp Memory & Endurance'
      : 'Prone to Overthinking';
  const mentalDetails = `Mental peace and emotional fortitude follow House ${mentalH.houseNumber} (${mentalH.rasiName}, lord ${mentalH.signLord}) and Chandra, supporting poise through family and work transitions.`;

  const ayurAss = assessHouse(ayurH, ['Guru', 'Shani', 'Surya']);
  let longevityClass:
    | 'Purnayu (Long Life: 75+ yrs)'
    | 'Madhyayu (Moderate Life: 60-75 yrs)'
    | 'Alpayu (Sensitive Longevity)' = 'Purnayu (Long Life: 75+ yrs)';
  if (ayurAss.score < 60) {
    longevityClass = 'Alpayu (Sensitive Longevity)';
  } else if (ayurAss.score < 75) {
    longevityClass = 'Madhyayu (Moderate Life: 60-75 yrs)';
  }
  const ayurDetails = `Ayur Bhava sits in House ${ayurH.houseNumber} (${ayurH.rasiName}, lord ${ayurH.signLord}) with Saturn as Ayush Karaka. Vitality falls under ${longevityClass}, supported by disciplined routine.`;

  const ayurRemedy =
    memberKey === 'father'
      ? 'Offer water (Surya Arghya) to the rising Sun with Gayatri Mantra and recite Maha Mrityunjaya Mantra on Sundays for paternal vitality.'
      : memberKey === 'mother'
      ? 'Chant Gauri Mantra and offer milk or white flowers on Mondays for maternal health and tranquility.'
      : memberKey === 'spouse'
      ? 'Worship Goddess Lakshmi and Lord Vishnu on Fridays and light a ghee lamp in the evening for marital longevity.'
      : memberKey === 'children'
      ? 'Recite Santan Gopal Stotram and donate yellow fruits on Thursdays for children’s vitality and protection.'
      : memberKey === 'siblings'
      ? 'Worship Lord Hanuman on Tuesdays and recite Hanuman Chalisa for sibling vitality and courage.'
      : 'Recite Maha Mrityunjaya Mantra on Mondays for the health and longevity of extended relatives.';

  return {
    memberName,
    shortMemberName,
    rootHouseNum,
    rootHouse,
    wealth: {
      derivedHouse: wealthH.houseNumber,
      houseName: `H${wealthH.houseNumber} (${wealthH.rasiName})`,
      score: wealthAss.score,
      rating: wealthRating,
      lord: wealthH.signLord,
      occupants: wealthAss.occupantSummary,
      details: wealthDetails,
    },
    education: {
      derivedHouse: eduH5.houseNumber,
      houseName: `H${eduH5.houseNumber} & H${eduH4.houseNumber} (${eduH5.rasiName})`,
      score: eduAss.score,
      rating: eduRating,
      lord: eduH5.signLord,
      occupants: eduAss.occupantSummary,
      details: eduDetails,
    },
    marriage: {
      derivedHouse: marriageH.houseNumber,
      houseName: `H${marriageH.houseNumber} (${marriageH.rasiName})`,
      score: marriageAss.score,
      rating: marriageRating,
      lord: marriageH.signLord,
      occupants: marriageAss.occupantSummary,
      details: marriageDetails,
    },
    property: {
      derivedHouse: propertyH.houseNumber,
      houseName: `H${propertyH.houseNumber} (${propertyH.rasiName})`,
      score: propAss.score,
      rating: propRating,
      lord: propertyH.signLord,
      occupants: propAss.occupantSummary,
      details: propDetails,
    },
    mentalCondition: {
      derivedHouse: mentalH.houseNumber,
      houseName: `H${mentalH.houseNumber} (${mentalH.rasiName})`,
      score: mentalAss.score,
      rating: mentalRating,
      lord: mentalH.signLord,
      occupants: mentalAss.occupantSummary,
      details: mentalDetails,
    },
    lifeExpectancy: {
      derivedHouse: ayurH.houseNumber,
      houseName: `H${ayurH.houseNumber} (${ayurH.rasiName})`,
      score: ayurAss.score,
      classification: longevityClass,
      lord: ayurH.signLord,
      occupants: ayurAss.occupantSummary,
      details: ayurDetails,
      remedy: ayurRemedy,
    },
  };
}

function MemberSixPillarsGrid({
  pillars,
  memberName,
}: {
  pillars: any;
  memberName: string;
}) {
  const [activeFilter, setActiveFilter] = useState<
    'all' | 'wealth' | 'education' | 'marriage' | 'property' | 'mental' | 'longevity'
  >('all');

  const items = [
    { id: 'wealth', title: 'Wealth & Finance', data: pillars.wealth, isLongevity: false },
    { id: 'education', title: 'Education & Intellect', data: pillars.education, isLongevity: false },
    { id: 'marriage', title: 'Marriage & Partnerships', data: pillars.marriage, isLongevity: false },
    { id: 'property', title: 'Property & Vehicles', data: pillars.property, isLongevity: false },
    { id: 'mental', title: 'Mental Condition', data: pillars.mentalCondition, isLongevity: false },
    { id: 'longevity', title: 'Life Expectancy', data: pillars.lifeExpectancy, isLongevity: true },
  ];

  const visibleItems = activeFilter === 'all' ? items : items.filter((it) => it.id === activeFilter);

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
        <h3 className="font-vedic font-bold text-[15px] text-stone-950">
          {memberName} — 6 Life Pillars (Radical House {pillars.rootHouseNum}: {pillars.rootHouse.rasiName}, Lord {pillars.rootHouse.signLord})
        </h3>
      </div>

      {/* Folder-style filter tabs */}
      <div className="flex items-end gap-1.5 border-b border-stone-300 overflow-x-auto scrollbar-none">
        {[
          { id: 'all', label: 'All 6 Pillars' },
          { id: 'wealth', label: 'Wealth' },
          { id: 'education', label: 'Education' },
          { id: 'marriage', label: 'Marriage' },
          { id: 'property', label: 'Property' },
          { id: 'mental', label: 'Mental Condition' },
          { id: 'longevity', label: 'Life Expectancy' },
        ].map((tab) => {
          const isActive = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id as any)}
              className={`px-3 py-1.5 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap cursor-pointer transition-colors shrink-0 ${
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

      {/* Flat 6-Pillars Table */}
      <div className="overflow-x-auto border border-stone-200 rounded-lg">
        <table className="w-full text-left text-[13px] border-collapse">
          <thead>
            <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
              <th className="py-2 px-3">Pillar</th>
              <th className="py-2 px-3">Derived Bhava &amp; Lord</th>
              <th className="py-2 px-3">Score &amp; Rating</th>
              <th className="py-2 px-3">Astrological Reading</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 bg-white">
            {visibleItems.map((item) => {
              const d = item.data;
              return (
                <tr key={item.id} className="hover:bg-stone-50/70">
                  <td className="py-2.5 px-3 font-semibold text-stone-950 whitespace-nowrap">{item.title}</td>
                  <td className="py-2.5 px-3 text-stone-700 whitespace-nowrap">
                    {d.houseName}
                    <span className="block text-[11.5px] text-stone-500">
                      Lord: {d.lord} • {d.occupants}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className="font-bold text-stone-900 font-mono">{d.score}/100</span>
                    <span className="block text-[12px] text-[#9E2A33] font-medium">
                      {item.isLongevity ? d.classification.split('(')[0].trim() : d.rating}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-stone-700 leading-relaxed min-w-[240px]">
                    {d.details}
                    {item.isLongevity && d.remedy && (
                      <span className="block mt-1 text-[12.5px] text-stone-800">
                        <strong>Longevity Safeguard:</strong> {d.remedy}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function FamilyLineageTab({
  activeProfile,
  profiles,
  natalPlanets,
  natalHouses,
  lagnaRasi,
}: FamilyLineageTabProps) {
  const [selectedProfileId, setSelectedProfileId] = useState<string>(
    activeProfile?.id || profiles[0]?.id || ''
  );
  const [selectedFamilyMember, setSelectedFamilyMember] = useState<
    | 'six-pillars-overview'
    | 'father'
    | 'mother'
    | 'siblings'
    | 'spouse'
    | 'children'
    | 'inlaws'
    | 'ancestral'
    | 'combinations'
    | 'synastry'
  >('father');

  useEffect(() => {
    if (activeProfile?.id) {
      setSelectedProfileId(activeProfile.id);
    }
  }, [activeProfile?.id]);

  const [synastryRelation, setSynastryRelation] = useState<
    'Spouse' | 'Father' | 'Mother' | 'Sibling' | 'Child' | 'In-Law'
  >('Spouse');
  const [comparedRasi, setComparedRasi] = useState<string>('Tula');
  const [selectedSavedProfileId, setSelectedSavedProfileId] = useState<string>('');

  if (!activeProfile) {
    return (
      <div className="bg-white rounded-xl border border-stone-200 p-5 text-[13.5px] text-stone-600">
        Please select or add a profile to view family member predictions.
      </div>
    );
  }

  const currentExaminedProfile = profiles.find((p) => p.id === selectedProfileId) || activeProfile;

  const examinedChart = useMemo(() => {
    if (!currentExaminedProfile) {
      return { planets: natalPlanets, houses: natalHouses, lagnaRasi };
    }
    const bDate = new Date(`${currentExaminedProfile.birthDate}T${currentExaminedProfile.birthTime}:00`);
    const pos = calculatePlanetaryPositions(
      bDate,
      currentExaminedProfile.latitude || 28.61,
      currentExaminedProfile.longitude || 77.2
    );
    const houses = buildHouseStructure(pos.lagnaRasi, pos.planets);
    return {
      planets: pos.planets,
      houses,
      lagnaRasi: VEDIC_RASIS[pos.lagnaRasi - 1]?.sanskritName || 'Mesha',
    };
  }, [currentExaminedProfile, natalPlanets, natalHouses, lagnaRasi]);

  const activePlanets = examinedChart.planets;
  const activeHouses = examinedChart.houses;
  const activeLagna = examinedChart.lagnaRasi;

  const fatherPillars = useMemo(
    () => getMemberSixPillars('father', activeHouses, activePlanets, currentExaminedProfile?.name),
    [activeHouses, activePlanets, currentExaminedProfile?.name]
  );
  const motherPillars = useMemo(
    () => getMemberSixPillars('mother', activeHouses, activePlanets, currentExaminedProfile?.name),
    [activeHouses, activePlanets, currentExaminedProfile?.name]
  );
  const spousePillars = useMemo(
    () => getMemberSixPillars('spouse', activeHouses, activePlanets, currentExaminedProfile?.name),
    [activeHouses, activePlanets, currentExaminedProfile?.name]
  );
  const childrenPillars = useMemo(
    () => getMemberSixPillars('children', activeHouses, activePlanets, currentExaminedProfile?.name),
    [activeHouses, activePlanets, currentExaminedProfile?.name]
  );
  const siblingsPillars = useMemo(
    () => getMemberSixPillars('siblings', activeHouses, activePlanets, currentExaminedProfile?.name),
    [activeHouses, activePlanets, currentExaminedProfile?.name]
  );
  const inlawsPillars = useMemo(
    () => getMemberSixPillars('inlaws', activeHouses, activePlanets, currentExaminedProfile?.name),
    [activeHouses, activePlanets, currentExaminedProfile?.name]
  );

  const getHouse = (num: number) =>
    activeHouses.find((h: any) => h.houseNumber === num) || {
      houseNumber: num,
      rasiName: RASI_ORDER[(num - 1) % 12],
      rasiNumber: ((num - 1) % 12) + 1,
      signLord: RASI_LORDS[RASI_ORDER[(num - 1) % 12]] || 'Surya',
      planets: [],
    };

  const getPlanet = (name: string) => activePlanets.find((p: any) => p.name === name);

  const house1 = getHouse(1);
  const house3 = getHouse(3);
  const house4 = getHouse(4);
  const house5 = getHouse(5);
  const house6 = getHouse(6);
  const house7 = getHouse(7);
  const house8 = getHouse(8);
  const house9 = getHouse(9);
  const house10 = getHouse(10);
  const house11 = getHouse(11);
  const house12 = getHouse(12);

  const sunPlanet = getPlanet('Surya');
  const moonPlanet = getPlanet('Chandra');
  const marsPlanet = getPlanet('Mangal');
  const jupiterPlanet = getPlanet('Guru');
  const venusPlanet = getPlanet('Shukra');
  const rahuPlanet = getPlanet('Rahu');
  const ketuPlanet = getPlanet('Ketu');

  const lineageYogas = useMemo(() => {
    const yogas = [];

    const isJupiterStrong = jupiterPlanet && [1, 4, 5, 7, 9, 10, 11].includes(jupiterPlanet.house);
    yogas.push({
      name: 'Kuladipika Yoga',
      title: 'Beacon of the Lineage',
      status: isJupiterStrong ? 'Vigorous & Active' : 'Supportive Potential',
      isActive: Boolean(isJupiterStrong),
      description: 'Devaguru Jupiter or 5th Lord occupies Kendras or Trikonas, elevating family prestige and prosperity.',
      impact: 'Native acts as a central pillar bringing honor and stability to the clan.',
    });

    const isSunWellPlaced = sunPlanet && ![6, 8, 12].includes(sunPlanet.house);
    yogas.push({
      name: 'Pitru Bhakta Yoga',
      title: 'Devotion to Paternal Wisdom',
      status: isSunWellPlaced ? 'Fully Manifest' : 'Remediation Beneficial',
      isActive: Boolean(isSunWellPlaced),
      description: 'Surya and the 9th house remain well placed, granting paternal harmony and inherited discipline.',
      impact: 'Protective paternal blessings, career elevation, and mentorship.',
    });

    const isMoonWellPlaced = moonPlanet && ![6, 8, 12].includes(moonPlanet.house);
    yogas.push({
      name: 'Matru Sneha Yoga',
      title: 'Maternal Fortune',
      status: isMoonWellPlaced ? 'Active & Nurturing' : 'Moderate',
      isActive: Boolean(isMoonWellPlaced),
      description: '4th house (Matru Bhava) and Chandra signify domestic peace, maternal support, and property comfort.',
      impact: 'Emotional shelter, resilience, and owned residence comfort.',
    });

    const isGuruInTrine = jupiterPlanet && [1, 5, 9].includes(jupiterPlanet.house);
    yogas.push({
      name: 'Kulavardhana Yoga',
      title: 'Expander of the Family Line',
      status: isGuruInTrine ? 'Auspicious' : 'Promising',
      isActive: Boolean(isGuruInTrine),
      description: 'Jupiter aspecting or occupying 1st, 5th, or 9th bhava ensures righteous descendants.',
      impact: 'Preservation of family name through dutiful descendants.',
    });

    const isH4Benefic = [1, 4, 7, 10, 5, 9, 11].includes(house4.houseNumber);
    yogas.push({
      name: 'Bandhu Pujya Yoga',
      title: 'Respected by Kinsmen',
      status: isH4Benefic ? 'Prominent' : 'Latent',
      isActive: Boolean(isH4Benefic),
      description: 'Harmonious 4th and 2nd lords foster leadership and admiration among extended relatives.',
      impact: 'Kinsmen consult the native for family councils and guidance.',
    });

    const isJupiterOrH5Benefic = jupiterPlanet && [2, 5, 9, 11].includes(jupiterPlanet.house);
    yogas.push({
      name: 'Santan Saukhya Yoga',
      title: 'Progeny Joy',
      status: isJupiterOrH5Benefic ? 'Blessed' : 'Favorable',
      isActive: Boolean(isJupiterOrH5Benefic),
      description: '5th house supported by benefics promises scholarly and dutiful children.',
      impact: 'Children bring distinction and emotional fulfillment.',
    });

    const isMarsBenefic = marsPlanet && [3, 6, 10, 11].includes(marsPlanet.house);
    yogas.push({
      name: 'Bhratru Sahaya Yoga',
      title: 'Sibling Alliance',
      status: isMarsBenefic ? 'Strong Support' : 'Cooperative',
      isActive: Boolean(isMarsBenefic),
      description: '3rd house and Mangal grant enterprise and solidarity among siblings.',
      impact: 'Siblings act as trusted allies during important endeavors.',
    });

    const isSunWithRahuKetu =
      sunPlanet && (sunPlanet.house === rahuPlanet?.house || sunPlanet.house === ketuPlanet?.house);
    const isRahuIn9th = rahuPlanet?.house === 9 || ketuPlanet?.house === 9;
    const pitruDoshaPresent = isSunWithRahuKetu || isRahuIn9th;
    yogas.push({
      name: 'Pitru Karma / Rina',
      title: 'Ancestral Karmic Debt Check',
      status: pitruDoshaPresent ? 'Mild Karmic Debt Indicated' : 'Pitru Ashirwad Clear',
      isActive: !pitruDoshaPresent,
      description: pitruDoshaPresent
        ? 'Nodal axis touching 9th house or Sun benefits from Amavasya Tarpanam.'
        : 'Carries favorable ancestral goodwill (Purva Punya) across the paternal lineage.',
      impact: pitruDoshaPresent
        ? 'Occasional milestone delays eased through Shraddha and charity.'
        : 'Natural lineage protection and clean karmic backing.',
    });

    return yogas;
  }, [sunPlanet, moonPlanet, marsPlanet, jupiterPlanet, rahuPlanet, ketuPlanet, house4]);

  const nativeLagnaIndex = RASI_ORDER.indexOf(lagnaRasi as VedicRasiName);
  const comparedIndex = RASI_ORDER.indexOf(comparedRasi as VedicRasiName);
  const relativeDistance =
    nativeLagnaIndex >= 0 && comparedIndex >= 0
      ? ((comparedIndex - nativeLagnaIndex + 12) % 12) + 1
      : 1;

  const synastryDetails = useMemo(() => {
    const nativeEl = RASI_ELEMENTS[lagnaRasi] || 'Fire';
    const compEl = RASI_ELEMENTS[comparedRasi] || 'Earth';

    let score = 75;
    let dispositionName = '';
    let reading = '';
    let recommendation = '';

    if (relativeDistance === 1) {
      score = 88;
      dispositionName = '1-1 (Eka Rasi - Identical Horizon)';
      reading = 'Instinctual empathy and shared life priorities.';
      recommendation = 'Maintain healthy individuality during high-stress periods.';
    } else if (relativeDistance === 7) {
      score = 92;
      dispositionName = '1-7 (Sama-Saptaka - Magnetic Complementarity)';
      reading = 'Classical polarity of mutual attraction and balance.';
      recommendation = 'Ideal for marriage and partnership; appreciate complementary strengths.';
    } else if (relativeDistance === 5 || relativeDistance === 9) {
      score = 95;
      dispositionName = `${relativeDistance}-${14 - relativeDistance} (Nava-Panchama - Trinal Grace)`;
      reading = 'Innate goodwill, generosity, and mutual pride.';
      recommendation = 'Nurture joint creative, educational, or charitable initiatives.';
    } else if (relativeDistance === 3 || relativeDistance === 11) {
      score = 85;
      dispositionName = `${relativeDistance}-${14 - relativeDistance} (Labha & Sahaya - Growth)`;
      reading = 'Dynamic alliance built on communication and shared enterprise.';
      recommendation = 'Collaborate on household or commercial planning.';
    } else if (relativeDistance === 4 || relativeDistance === 10) {
      score = 78;
      dispositionName = `${relativeDistance}-${14 - relativeDistance} (Kendra - Duty & Structure)`;
      reading = 'Structured around shared responsibility and public standing.';
      recommendation = 'Balance practical duties with warmth and appreciation.';
    } else if (relativeDistance === 6 || relativeDistance === 8) {
      score = 55;
      dispositionName = '6-8 (Shadashtaka - Karmic Transformation)';
      reading = 'Different temperaments requiring patient communication.';
      recommendation = 'Keep financial expectations transparent and practice forgiveness.';
    } else {
      score = 62;
      dispositionName = '2-12 (Dvi-Dvadasha - Expenditure & Preservation)';
      reading = 'Asymmetric give-and-take dynamic across shared responsibilities.';
      recommendation = 'Establish clear boundaries and recognize mutual contributions.';
    }

    return { score, dispositionName, reading, recommendation, nativeEl, compEl };
  }, [lagnaRasi, comparedRasi, relativeDistance]);

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 sm:p-5 space-y-6 text-stone-800">
      {/* Minimal Header with Profile Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <h1 className="font-vedic font-bold text-[18px] text-stone-950">
            Family Members &amp; Lineage Predictions
          </h1>
          <p className="text-[13px] text-stone-600 mt-0.5">
            Bhavat Bhavam predictions for {currentExaminedProfile.name} (Lagna: {activeLagna} / {house1.rasiName}, DOB: {currentExaminedProfile.birthDate}).
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="family-profile-dropdown" className="text-[12.5px] font-medium text-stone-700">
            Profile:
          </label>
          <select
            id="family-profile-dropdown"
            value={currentExaminedProfile.id}
            onChange={(e) => setSelectedProfileId(e.target.value)}
            className="bg-white text-stone-900 border border-stone-300 rounded-md px-2.5 py-1.5 text-[13px] font-medium cursor-pointer"
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} {p.label ? `(${p.label})` : p.relationship ? `(${p.relationship})` : ''} — {p.birthDate}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Lineage House Summary Strip Table */}
      <div className="overflow-x-auto border border-stone-200 rounded-lg">
        <table className="w-full text-left text-[13px] border-collapse">
          <thead>
            <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
              <th className="py-2 px-3">Paternal (9th)</th>
              <th className="py-2 px-3">Maternal (4th)</th>
              <th className="py-2 px-3">Siblings (3rd/11th)</th>
              <th className="py-2 px-3">Spouse (7th)</th>
              <th className="py-2 px-3">Progeny (5th)</th>
              <th className="py-2 px-3">Pitru Axis</th>
            </tr>
          </thead>
          <tbody className="bg-white">
            <tr>
              <td className="py-2 px-3 whitespace-nowrap">{house9.rasiName} ({house9.signLord})</td>
              <td className="py-2 px-3 whitespace-nowrap">{house4.rasiName} ({house4.signLord})</td>
              <td className="py-2 px-3 whitespace-nowrap">{house3.rasiName} &amp; {house11.rasiName}</td>
              <td className="py-2 px-3 whitespace-nowrap">{house7.rasiName} ({house7.signLord})</td>
              <td className="py-2 px-3 whitespace-nowrap">{house5.rasiName} ({house5.signLord})</td>
              <td className="py-2 px-3 whitespace-nowrap">Rahu H{rahuPlanet?.house || 1} • Ketu H{ketuPlanet?.house || 7}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Folder-Style Member Navigation Tabs */}
      <div className="flex items-end gap-1.5 border-b border-stone-300 overflow-x-auto scrollbar-none">
        {[
          { id: 'six-pillars-overview', label: '6 Pillars Matrix' },
          { id: 'father', label: 'Father (9th)' },
          { id: 'mother', label: 'Mother (4th)' },
          { id: 'siblings', label: 'Siblings (3rd/11th)' },
          { id: 'spouse', label: 'Spouse (7th)' },
          { id: 'children', label: 'Children (5th)' },
          { id: 'inlaws', label: 'In-Laws & Kin' },
          { id: 'ancestral', label: 'Ancestors & Pitru' },
          { id: 'combinations', label: 'Lineage Yogas' },
          { id: 'synastry', label: 'Kinship Synastry' },
        ].map((item) => {
          const isSelected = selectedFamilyMember === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedFamilyMember(item.id as any)}
              className={`px-3 py-1.5 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px whitespace-nowrap cursor-pointer transition-colors shrink-0 ${
                isSelected
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* 1. 6 PILLARS MATRIX */}
      {selectedFamilyMember === 'six-pillars-overview' && (
        <section className="space-y-3">
          <div>
            <h2 className="font-vedic font-bold text-[16px] text-stone-950">
              6 Life Pillars Family Matrix — {currentExaminedProfile.name}
            </h2>
            <p className="text-[13px] text-stone-600">
              Click any row to open that family member&apos;s full analysis.
            </p>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Family Member</th>
                  <th className="py-2 px-3">Radical House</th>
                  <th className="py-2 px-3">Wealth</th>
                  <th className="py-2 px-3">Education</th>
                  <th className="py-2 px-3">Marriage</th>
                  <th className="py-2 px-3">Property</th>
                  <th className="py-2 px-3">Mental Condition</th>
                  <th className="py-2 px-3">Life Expectancy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {[
                  { key: 'father', name: 'Father (Pitru)', data: fatherPillars },
                  { key: 'mother', name: 'Mother (Matru)', data: motherPillars },
                  { key: 'spouse', name: 'Spouse (Kalatra)', data: spousePillars },
                  { key: 'children', name: 'Children (Putra)', data: childrenPillars },
                  { key: 'siblings', name: 'Siblings (Sahodara)', data: siblingsPillars },
                  { key: 'inlaws', name: 'In-Laws (Sambandhi)', data: inlawsPillars },
                ].map((row) => {
                  const d = row.data;
                  return (
                    <tr
                      key={row.key}
                      onClick={() => setSelectedFamilyMember(row.key as any)}
                      className="hover:bg-[#FFF5F3] cursor-pointer transition-colors"
                    >
                      <td className="py-2.5 px-3 font-semibold text-stone-950 whitespace-nowrap">{row.name}</td>
                      <td className="py-2.5 px-3 font-mono text-stone-600 whitespace-nowrap">
                        H{d.rootHouseNum} ({d.rootHouse.rasiName})
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-medium text-stone-900 block">{d.wealth.rating}</span>
                        <span className="text-[11.5px] text-stone-500">H{d.wealth.derivedHouse} • {d.wealth.score}/100</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-medium text-stone-900 block">{d.education.rating}</span>
                        <span className="text-[11.5px] text-stone-500">H{d.education.derivedHouse} • {d.education.score}/100</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-medium text-stone-900 block">{d.marriage.rating}</span>
                        <span className="text-[11.5px] text-stone-500">H{d.marriage.derivedHouse} • {d.marriage.score}/100</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-medium text-stone-900 block">{d.property.rating}</span>
                        <span className="text-[11.5px] text-stone-500">H{d.property.derivedHouse} • {d.property.score}/100</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-medium text-stone-900 block">{d.mentalCondition.rating}</span>
                        <span className="text-[11.5px] text-stone-500">H{d.mentalCondition.derivedHouse} • {d.mentalCondition.score}/100</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-semibold text-stone-900 block">
                          {d.lifeExpectancy.classification.split('(')[0].trim()}
                        </span>
                        <span className="text-[11.5px] text-stone-500">H{d.lifeExpectancy.derivedHouse} • {d.lifeExpectancy.score}/100</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 2. FATHER */}
      {selectedFamilyMember === 'father' && (
        <section className="space-y-5">
          <div>
            <h2 className="font-vedic font-bold text-[16px] text-stone-950">
              {currentExaminedProfile.name}&apos;s Father &amp; Paternal Lineage (9th &amp; 10th Houses)
            </h2>
            <p className="text-[13px] text-stone-600 mt-0.5">
              Governed by 9th house (Dharma &amp; Father), 10th house (status), and Surya (Pitru Karaka).
            </p>
          </div>

          <MemberSixPillarsGrid pillars={fatherPillars} memberName={`${currentExaminedProfile.name}'s Father`} />

          <ul className="list-disc pl-5 space-y-1.5 text-[13.5px] text-stone-700 leading-relaxed">
            <li>
              <strong>9th Bhava ({house9.rasiName}, Lord {house9.signLord}):</strong>{' '}
              {['Mesha', 'Simha', 'Dhanu'].includes(house9.rasiName)
                ? 'Fiery sign indicates a spirited, principled, leadership-oriented father.'
                : ['Vrishabha', 'Kanya', 'Makara'].includes(house9.rasiName)
                ? 'Earthy sign indicates an industrious, practical, financially prudent father.'
                : ['Mithuna', 'Tula', 'Kumbha'].includes(house9.rasiName)
                ? 'Airy sign points to an intellectual, communicative, and socially networked father.'
                : 'Water sign signifies an empathetic, intuitive father with spiritual leanings.'}
            </li>
            <li>
              <strong>Surya (Father Karaka):</strong>{' '}
              {sunPlanet ? `${sunPlanet.name} in ${sunPlanet.rasiName} (H${sunPlanet.house})` : 'Sun in Chart'} —{' '}
              {sunPlanet?.house === 1 || sunPlanet?.house === 9 || sunPlanet?.house === 10
                ? 'Strong solar dignity reflecting respect, standing, and firm principles.'
                : 'Steadfast paternal guidance instilling endurance and discipline.'}
            </li>
            <li><strong>Paternal Grandfather (Pitamaah):</strong> 5th House ({house5.rasiName}, 9th from 9th).</li>
            <li><strong>Paternal Uncle (Chacha/Tau):</strong> 11th House ({house11.rasiName}, 3rd from 9th).</li>
            <li><strong>Father&apos;s Wealth &amp; Assets:</strong> 10th House ({house10.rasiName}, 2nd from 9th).</li>
            <li>
              <strong>Remedy (Surya &amp; Pitru Shanti):</strong> Offer water to the rising Sun with Gayatri Mantra and honor elders on Sundays.
            </li>
          </ul>
        </section>
      )}

      {/* 3. MOTHER */}
      {selectedFamilyMember === 'mother' && (
        <section className="space-y-5">
          <div>
            <h2 className="font-vedic font-bold text-[16px] text-stone-950">
              {currentExaminedProfile.name}&apos;s Mother &amp; Maternal Lineage (4th House &amp; Chandra)
            </h2>
            <p className="text-[13px] text-stone-600 mt-0.5">
              Governed by 4th house (maternal bond, domestic peace, property) and Chandra (Matru Karaka).
            </p>
          </div>

          <MemberSixPillarsGrid pillars={motherPillars} memberName={`${currentExaminedProfile.name}'s Mother`} />

          <ul className="list-disc pl-5 space-y-1.5 text-[13.5px] text-stone-700 leading-relaxed">
            <li>
              <strong>4th Bhava ({house4.rasiName}, Lord {house4.signLord}):</strong>{' '}
              {['Karka', 'Vrischika', 'Meena'].includes(house4.rasiName)
                ? 'Water sign reflects a deeply caring, emotionally attuned mother.'
                : ['Vrishabha', 'Kanya', 'Makara'].includes(house4.rasiName)
                ? 'Earth sign indicates a disciplined, resilient mother providing domestic order.'
                : 'Fosters intellectual companionship, education, and cultural grounding.'}
            </li>
            <li>
              <strong>Chandra (Mother Karaka):</strong>{' '}
              {moonPlanet ? `${moonPlanet.name} in ${moonPlanet.rasiName} (H${moonPlanet.house})` : 'Moon in Chart'} — Governs emotional sanctuary and intuitive maternal alignment.
            </li>
            <li><strong>Maternal Grandmother (Nani):</strong> 7th House ({house7.rasiName}, 4th from 4th).</li>
            <li><strong>Maternal Grandfather (Nana):</strong> 12th House ({house12.rasiName}, 9th from 4th).</li>
            <li><strong>Maternal Uncle (Mama):</strong> 6th House ({house6.rasiName}, 3rd from 4th &amp; Budha).</li>
            <li>
              <strong>Remedy (Chandra &amp; Gauri Shanti):</strong> Offer silver or white milk/rice to mother on Mondays and chant &quot;Om Som Somaya Namah&quot;.
            </li>
          </ul>
        </section>
      )}

      {/* 4. SIBLINGS */}
      {selectedFamilyMember === 'siblings' && (
        <section className="space-y-5">
          <div>
            <h2 className="font-vedic font-bold text-[16px] text-stone-950">
              {currentExaminedProfile.name}&apos;s Siblings &amp; Co-borns (3rd &amp; 11th Houses)
            </h2>
            <p className="text-[13px] text-stone-600 mt-0.5">
              3rd house governs younger siblings; 11th house governs elder siblings; Mangal is Bhratru Karaka.
            </p>
          </div>

          <MemberSixPillarsGrid pillars={siblingsPillars} memberName={`${currentExaminedProfile.name}'s Siblings`} />

          <ul className="list-disc pl-5 space-y-1.5 text-[13.5px] text-stone-700 leading-relaxed">
            <li><strong>Younger Siblings (3rd House):</strong> {house3.rasiName} (Lord: {house3.signLord}) — cooperative mentorship and shared enterprise.</li>
            <li><strong>Elder Siblings (11th House):</strong> {house11.rasiName} (Lord: {house11.signLord}) — key career introductions and support.</li>
            <li>
              <strong>Mangal (Sibling Karaka):</strong>{' '}
              {marsPlanet ? `${marsPlanet.name} in ${marsPlanet.rasiName} (H${marsPlanet.house})` : 'Mars in Chart'} —{' '}
              {marsPlanet && [3, 6, 11].includes(marsPlanet.house)
                ? 'Strong sibling solidarity and defensive backing.'
                : 'Steady warmth and shared unity during challenges.'}
            </li>
            <li><strong>Younger Sibling&apos;s Progeny:</strong> 7th House ({house7.rasiName}, 5th from 3rd).</li>
            <li><strong>Elder Sibling&apos;s Children:</strong> 3rd House ({house3.rasiName}, 5th from 11th).</li>
            <li>
              <strong>Remedy:</strong> Offer sweet jaggery or feed birds on Tuesdays to maintain harmonious sibling camaraderie.
            </li>
          </ul>
        </section>
      )}

      {/* 5. SPOUSE */}
      {selectedFamilyMember === 'spouse' && (
        <section className="space-y-5">
          <div>
            <h2 className="font-vedic font-bold text-[16px] text-stone-950">
              {currentExaminedProfile.name}&apos;s Spouse &amp; Marital Destiny (7th House &amp; Shukra)
            </h2>
            <p className="text-[13px] text-stone-600 mt-0.5">
              Governed by 7th house (Kalatra Bhava), Navamsha (D9), Shukra, and Guru.
            </p>
          </div>

          <MemberSixPillarsGrid pillars={spousePillars} memberName={`${currentExaminedProfile.name}'s Spouse`} />

          <ul className="list-disc pl-5 space-y-1.5 text-[13.5px] text-stone-700 leading-relaxed">
            <li><strong>7th Bhava ({house7.rasiName}, Lord {house7.signLord}):</strong> Shapes spouse&apos;s demeanor, values, and partnership balance.</li>
            <li>
              <strong>Shukra (Kalatra Karaka):</strong>{' '}
              {venusPlanet ? `${venusPlanet.name} in ${venusPlanet.rasiName} (H${venusPlanet.house})` : 'Venus in Chart'} — Signifies affection, aesthetic harmony, and marital durability.
            </li>
            <li><strong>Spouse&apos;s Profession (10th from 7th):</strong> 4th House ({house4.rasiName}) — management, teaching, commerce, or creative pursuits.</li>
            <li><strong>Spouse&apos;s Wealth (2nd from 7th):</strong> 8th House ({house8.rasiName}) — shared savings and joint matrimonial finances.</li>
            <li><strong>Spouse&apos;s Values (9th from 7th):</strong> 3rd House ({house3.rasiName}) — higher dharma and family rituals.</li>
            <li>
              <strong>Remedy:</strong> Light a pure ghee lamp in the North-East and offer prayers to Shiva and Parvati on Fridays.
            </li>
          </ul>
        </section>
      )}

      {/* 6. CHILDREN */}
      {selectedFamilyMember === 'children' && (
        <section className="space-y-5">
          <div>
            <h2 className="font-vedic font-bold text-[16px] text-stone-950">
              {currentExaminedProfile.name}&apos;s Children &amp; Progeny Lineage (5th House &amp; Guru)
            </h2>
            <p className="text-[13px] text-stone-600 mt-0.5">
              Governed by 5th house (Putra Bhava), Saptamsha (D7), and Guru (Santan Karaka).
            </p>
          </div>

          <MemberSixPillarsGrid pillars={childrenPillars} memberName={`${currentExaminedProfile.name}'s Children`} />

          <ul className="list-disc pl-5 space-y-1.5 text-[13.5px] text-stone-700 leading-relaxed">
            <li><strong>5th Bhava ({house5.rasiName}, Lord {house5.signLord}):</strong> Reflects intelligent, creative descendants carrying the family reputation.</li>
            <li>
              <strong>Guru (Santan Karaka):</strong>{' '}
              {jupiterPlanet ? `${jupiterPlanet.name} in ${jupiterPlanet.rasiName} (H${jupiterPlanet.house})` : 'Jupiter in Chart'} — Encourages moral uprightness and respectful filial bonds.
            </li>
            <li><strong>First Child:</strong> 5th House ({house5.rasiName}) • <strong>Second Child:</strong> 7th House ({house7.rasiName}, 3rd from 5th).</li>
            <li><strong>Third Child / Grandchildren:</strong> 9th House ({house9.rasiName}, 3rd from 7th &amp; 5th from 5th).</li>
            <li>
              <strong>Remedy (Santan Gopal):</strong> Chant Santan Gopal Mantra and donate yellow fruits or turmeric on Thursdays.
            </li>
          </ul>
        </section>
      )}

      {/* 7. IN-LAWS */}
      {selectedFamilyMember === 'inlaws' && (
        <section className="space-y-5">
          <div>
            <h2 className="font-vedic font-bold text-[16px] text-stone-950">
              {currentExaminedProfile.name}&apos;s In-Laws &amp; Extended Kin (Bhavat Bhavam from 7th)
            </h2>
            <p className="text-[13px] text-stone-600 mt-0.5">
              Derived from the 7th house: 8th house (spouse&apos;s family), 10th house (mother-in-law), 3rd house (father-in-law).
            </p>
          </div>

          <MemberSixPillarsGrid pillars={inlawsPillars} memberName={`${currentExaminedProfile.name}'s In-Laws`} />

          <ul className="list-disc pl-5 space-y-1.5 text-[13.5px] text-stone-700 leading-relaxed">
            <li><strong>Spouse&apos;s Family &amp; Wealth (2nd from 7th):</strong> 8th House ({house8.rasiName}, Lord {house8.signLord}) — joint assets and cultural tone.</li>
            <li><strong>Mother-in-Law (4th from 7th):</strong> 10th House ({house10.rasiName}, Lord {house10.signLord}) — authority and domestic expectations.</li>
            <li><strong>Father-in-Law (9th from 7th):</strong> 3rd House ({house3.rasiName}, Lord {house3.signLord}) — guidance and encouragement.</li>
            <li><strong>Spouse&apos;s Siblings:</strong> Younger via 9th House ({house9.rasiName}) • Elder via 5th House ({house5.rasiName}).</li>
            <li>
              <strong>Remedy:</strong> Offer respectful greetings and festive garment gifts to elders to dissolve misunderstandings.
            </li>
          </ul>
        </section>
      )}

      {/* 8. ANCESTORS & PITRU */}
      {selectedFamilyMember === 'ancestral' && (
        <section className="space-y-4">
          <div>
            <h2 className="font-vedic font-bold text-[16px] text-stone-950">
              Ancestral Lineage &amp; Pitru Karma (Rahu-Ketu, 8th &amp; 9th Bhavas)
            </h2>
            <p className="text-[13px] text-stone-600 mt-0.5">
              Ancestral merit, generational aspirations, and cleansing indicators.
            </p>
          </div>

          <ul className="list-disc pl-5 space-y-2 text-[13.5px] text-stone-700 leading-relaxed">
            <li>
              <strong>Ketu (Ancestral Spiritual Merit — {ketuPlanet ? `House ${ketuPlanet.house} in ${ketuPlanet.rasiName}` : 'Ketu'}):</strong>{' '}
              Reflects ancestral tapasya, spiritual disciplines, and intuitive wisdom passed down the lineage.
            </li>
            <li>
              <strong>Rahu (Lineage Aspiration — {rahuPlanet ? `House ${rahuPlanet.house} in ${rahuPlanet.rasiName}` : 'Rahu'}):</strong>{' '}
              Highlights unfulfilled worldly ambitions that the native is karmically oriented to explore and balance.
            </li>
            <li>
              <strong>Positive Lineage Indicators (Purva Punya):</strong> Timely rescues during financial or career pinches, respect for heritage, and peaceful rest.
            </li>
            <li>
              <strong>Pitru Rina Cleansing Practices:</strong> Perform water and black sesame Tarpanam on Amavasya, feed cows with jaggery on Saturdays, or plant a Peepal tree.
            </li>
            <li>
              <strong>Classical Pitru Gayatri Remedy:</strong> Chant &quot;Om Pitru Ganaya Vidmahe Jagat Dharine Dheemahi Tanno Pitro Prachodayat&quot; 11 times during midday sandhya.
            </li>
          </ul>
        </section>
      )}

      {/* 9. LINEAGE YOGAS & BHAVAT BHAVAM TABLE */}
      {selectedFamilyMember === 'combinations' && (
        <section className="space-y-5">
          <div>
            <h2 className="font-vedic font-bold text-[16px] text-stone-950">
              Lineage Yogas &amp; Universal Bhavat Bhavam Kinship Mapping
            </h2>
            <p className="text-[13px] text-stone-600 mt-0.5">
              Algorithmic evaluation of classical dynastic yogas and house-from-house derivations.
            </p>
          </div>

          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <th className="py-2 px-3">Yoga</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3">Description &amp; Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 bg-white">
                {lineageYogas.map((yoga, idx) => (
                  <tr key={idx} className="hover:bg-stone-50/70">
                    <td className="py-2.5 px-3 font-semibold text-stone-950 whitespace-nowrap">
                      {yoga.name}
                      <span className="block text-[11.5px] font-normal text-stone-500">{yoga.title}</span>
                    </td>
                    <td className={`py-2.5 px-3 font-semibold whitespace-nowrap ${yoga.isActive ? 'text-emerald-800' : 'text-[#9E2A33]'}`}>
                      {yoga.status}
                    </td>
                    <td className="py-2.5 px-3 text-stone-700 leading-relaxed min-w-[260px]">
                      {yoga.description} <strong>Impact:</strong> {yoga.impact}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-2">
            <h3 className="font-vedic font-bold text-[15px] text-stone-950">
              Universal Bhavat Bhavam Kinship Mapping
            </h3>
            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                    <th className="py-2 px-3">Kinship Relation</th>
                    <th className="py-2 px-3">Bhavat Bhavam Derivation</th>
                    <th className="py-2 px-3">Target Natal Bhava</th>
                    <th className="py-2 px-3">Natal Sign</th>
                    <th className="py-2 px-3">Governing Lord</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 bg-white">
                  {[
                    ['Paternal Grandfather (Dada)', '9th from 9th Bhava', '5th Bhava', house5],
                    ['Maternal Grandmother (Nani)', '4th from 4th Bhava', '7th Bhava', house7],
                    ['Maternal Grandfather (Nana)', '9th from 4th Bhava', '12th Bhava', house12],
                    ['Maternal Uncle (Mama)', '3rd from 4th Bhava', '6th Bhava', house6],
                    ['In-Laws Family & Wealth', '2nd from 7th Bhava', '8th Bhava', house8],
                    ['Mother-in-Law (Saas)', '4th from 7th Bhava', '10th Bhava', house10],
                    ['Father-in-Law (Sasur)', '9th from 7th Bhava', '3rd Bhava', house3],
                    ['Second Child', '3rd from 5th Bhava', '7th Bhava', house7],
                    ['Grandchildren (Pautra)', '5th from 5th Bhava', '9th Bhava', house9],
                  ].map(([rel, deriv, target, h]: any) => (
                    <tr key={rel} className="hover:bg-stone-50/70">
                      <td className="py-2 px-3 font-semibold text-stone-900">{rel}</td>
                      <td className="py-2 px-3 text-stone-700">{deriv}</td>
                      <td className="py-2 px-3 font-semibold text-[#9E2A33]">{target}</td>
                      <td className="py-2 px-3 text-stone-800">{h.rasiName}</td>
                      <td className="py-2 px-3 text-stone-700">{h.signLord}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* 10. KINSHIP SYNASTRY */}
      {selectedFamilyMember === 'synastry' && (
        <section className="space-y-4">
          <div>
            <h2 className="font-vedic font-bold text-[16px] text-stone-950">
              Kinship Synastry &amp; Family Compatibility
            </h2>
            <p className="text-[13px] text-stone-600 mt-0.5">
              Compare your natal Lagna ({lagnaRasi}) with a relative&apos;s Moon sign or Ascendant.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl">
            <div>
              <label className="text-[12px] font-semibold text-stone-700 block mb-1">Kinship Role</label>
              <select
                value={synastryRelation}
                onChange={(e) => setSynastryRelation(e.target.value as any)}
                className="w-full bg-white border border-stone-300 rounded-md px-3 py-1.5 text-[13px] text-stone-900 cursor-pointer"
              >
                <option value="Spouse">Spouse / Life Partner</option>
                <option value="Father">Father / Paternal Elder</option>
                <option value="Mother">Mother / Maternal Elder</option>
                <option value="Sibling">Sibling / Brother / Sister</option>
                <option value="Child">Child / Son / Daughter</option>
                <option value="In-Law">In-Law / Extended Kin</option>
              </select>
            </div>

            <div>
              <label className="text-[12px] font-semibold text-stone-700 block mb-1">
                Relative&apos;s Lagna or Moon Sign
              </label>
              <select
                value={comparedRasi}
                onChange={(e) => setComparedRasi(e.target.value)}
                className="w-full bg-white border border-stone-300 rounded-md px-3 py-1.5 text-[13px] text-stone-900 cursor-pointer"
              >
                {RASI_ORDER.map((rasi) => (
                  <option key={rasi} value={rasi}>
                    {rasi} ({RASI_ELEMENTS[rasi]} Element)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {profiles.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
              <span className="font-semibold text-stone-700">Saved Profiles:</span>
              {profiles
                .filter((p) => p.id !== activeProfile.id)
                .map((prof) => (
                  <button
                    key={prof.id}
                    type="button"
                    onClick={() => {
                      setSelectedSavedProfileId(prof.id);
                      setComparedRasi(house7.rasiName);
                    }}
                    className={`px-2.5 py-1 rounded border text-[12px] font-medium cursor-pointer ${
                      selectedSavedProfileId === prof.id
                        ? 'bg-[#FFE6E0] text-[#7A1C24] border-[#DF8A7E] font-bold'
                        : 'bg-white hover:bg-[#FFF5F3] text-stone-800 border-stone-300'
                    }`}
                  >
                    {prof.label || `Saved Chart (${prof.place.split(',')[0]})`}
                  </button>
                ))}
            </div>
          )}

          <div className="space-y-2 text-[13.5px] text-stone-700 leading-relaxed pt-2">
            <p className="font-semibold text-stone-950">
              {lagnaRasi} vs {synastryRelation}&apos;s {comparedRasi} — {synastryDetails.dispositionName} ({synastryDetails.score}% Harmony)
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Elemental Interplay:</strong> Your {synastryDetails.nativeEl} element with their {synastryDetails.compEl} element is{' '}
                {synastryDetails.nativeEl === synastryDetails.compEl
                  ? 'harmoniously synchronized with shared reflexes.'
                  : (synastryDetails.nativeEl === 'Fire' && synastryDetails.compEl === 'Air') ||
                    (synastryDetails.nativeEl === 'Air' && synastryDetails.compEl === 'Fire')
                  ? 'mutually invigorating; ideas spark enthusiasm and action.'
                  : (synastryDetails.nativeEl === 'Earth' && synastryDetails.compEl === 'Water') ||
                    (synastryDetails.nativeEl === 'Water' && synastryDetails.compEl === 'Earth')
                  ? 'grounding and fertile; stability and trust grow naturally.'
                  : 'complementary, rewarding conscious communication.'}
              </li>
              <li><strong>Astrological Interpretation:</strong> {synastryDetails.reading}</li>
              <li><strong>Vedic Guidance:</strong> {synastryDetails.recommendation}</li>
            </ul>
          </div>
        </section>
      )}

      <p className="pt-3 border-t border-stone-200 text-[12.5px] text-stone-600 leading-relaxed">
        <strong>Researcher Note:</strong> Family predictions apply holographic synchronization across the 2nd, 3rd, 4th, 5th, 7th, 8th, 9th, and 11th bhavas of the native&apos;s chart.
      </p>
    </div>
  );
}

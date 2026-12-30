import React, { useMemo } from 'react';
import { PlanetPosition, UserProfile } from '../types';
import { calculatePlanetaryPositions, normalizeDegrees } from '../vedicMath';
import { VEDIC_RASIS } from '../data';

interface MoonPhasesImpactProps {
  activeProfile?: UserProfile;
  natalPlanets?: PlanetPosition[];
  natalLagnaRasi?: number;
}

export function MoonPhasesImpact({
  activeProfile,
  natalPlanets = [],
  natalLagnaRasi = 1,
}: MoonPhasesImpactProps) {
  const currentDate = new Date();

  // 1. Calculate Current Moon & Sun for Phase
  const transitCalc = useMemo(() => {
    return calculatePlanetaryPositions(currentDate, activeProfile?.latitude || 28.6, activeProfile?.longitude || 77.2);
  }, [activeProfile, currentDate]);

  const currentMoon = transitCalc.planets.find((p) => p.name === 'Chandra');
  const currentSun = transitCalc.planets.find((p) => p.name === 'Surya');

  // 2. Determine Moon Phase (Tithi)
  const moonPhaseData = useMemo(() => {
    if (!currentMoon || !currentSun) return null;
    
    const diff = normalizeDegrees(currentMoon.totalDeg! - currentSun.totalDeg!);
    const tithiNum = Math.floor(diff / 12) + 1; // 1 to 30
    const isShukla = tithiNum <= 15;
    
    // Percent illumination (approximate)
    let illumination = 0;
    if (diff <= 180) illumination = (diff / 180) * 100;
    else illumination = ((360 - diff) / 180) * 100;

    const phases = [
      { name: 'New Moon (Amavasya)', range: [354, 6] },
      { name: 'Waxing Crescent', range: [6, 84] },
      { name: 'First Quarter', range: [84, 96] },
      { name: 'Waxing Gibbous', range: [96, 174] },
      { name: 'Full Moon (Purnima)', range: [174, 186] },
      { name: 'Waning Gibbous', range: [186, 264] },
      { name: 'Third Quarter', range: [264, 276] },
      { name: 'Waning Crescent', range: [276, 354] },
    ];

    const phase = phases.find(p => {
      const [min, max] = p.range;
      if (min > max) return diff >= min || diff < max;
      return diff >= min && diff < max;
    }) || phases[0];

    return {
      tithi: tithiNum,
      isShukla,
      illumination: Math.round(illumination),
      phaseName: phase.name,
      diff,
    };
  }, [currentMoon, currentSun]);

  // 3. Astrological Impact on Natal Chart
  const impactData = useMemo(() => {
    if (!currentMoon || !natalLagnaRasi) return null;

    // Transiting House relative to Natal Lagna
    const transitHouse = ((currentMoon.rasiNumber - natalLagnaRasi + 12) % 12) + 1;
    
    // Chandra-Bala (Moon's strength for the day relative to Natal Moon Rasi)
    const natalMoon = natalPlanets.find(p => p.name === 'Chandra');
    const chandraBalaHouse = natalMoon 
      ? ((currentMoon.rasiNumber - natalMoon.rasiNumber + 12) % 12) + 1
      : 1;

    const chandraBalaVerdicts: Record<number, { quality: 'Auspicious' | 'Moderate' | 'Sensitive', text: string }> = {
      1: { quality: 'Auspicious', text: 'Excellent for health, vitality, and personal new beginnings.' },
      2: { quality: 'Moderate', text: 'Good for financial planning and family discussions.' },
      3: { quality: 'Auspicious', text: 'Highly energetic; great for communication and short journeys.' },
      4: { quality: 'Sensitive', text: 'Focus on domestic peace; avoid emotional confrontations.' },
      5: { quality: 'Moderate', text: 'Creative inspiration is high; good for intellectual pursuits.' },
      6: { quality: 'Auspicious', text: 'Success in overcoming obstacles; discipline pays off today.' },
      7: { quality: 'Auspicious', text: 'Harmony in partnerships and social interactions.' },
      8: { quality: 'Sensitive', text: 'Karmic pressure; avoid major risks or surgery today.' },
      9: { quality: 'Moderate', text: 'Dharmic expansion; good for spiritual study or long travel.' },
      10: { quality: 'Auspicious', text: 'Professional peak; recognition and career growth likely.' },
      11: { quality: 'Auspicious', text: 'Gains from friends and social networks; ambitions fulfilled.' },
      12: { quality: 'Sensitive', text: 'Internal reflection required; watch your expenses.' },
    };

    const houseImpacts: Record<number, string> = {
      1: 'Focus on self-identity and physical appearance.',
      2: 'Activity in wealth and speech sectors.',
      3: 'Strong communicative drive and sibling interactions.',
      4: 'Emotional roots and home life are highlighted.',
      5: 'Children, romance, and creative intelligence take center stage.',
      6: 'Daily routine, health, and service tasks.',
      7: 'Significant focus on one-on-one relationships.',
      8: 'Deep transformation and shared resources.',
      9: 'Higher learning, belief systems, and long-range goals.',
      10: 'Public reputation and professional status.',
      11: 'Social associations and larger community goals.',
      12: 'Seclusion, spiritual healing, and subconscious work.',
    };

    return {
      transitHouse,
      chandraBala: chandraBalaVerdicts[chandraBalaHouse],
      houseVerdict: houseImpacts[transitHouse],
      chandraBalaHouse,
    };
  }, [currentMoon, natalLagnaRasi, natalPlanets]);

  if (!moonPhaseData || !impactData || !currentMoon) return null;

  return (
    <section className="space-y-2.5 pt-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-vedic font-bold text-stone-950 text-[15px]">
          Daily Moon Phase &amp; Birth Chart Impact
        </h2>
        <span className="text-[12.5px] text-stone-600">
          {moonPhaseData.isShukla ? 'Shukla' : 'Krishna'} Paksha · Tithi {moonPhaseData.tithi} · {moonPhaseData.illumination}% Illuminated ({moonPhaseData.phaseName})
        </span>
      </div>

      <div className="overflow-x-auto border border-stone-200 rounded-lg">
        <table className="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
              <th className="py-2 px-3">Current Moon Position</th>
              <th className="py-2 px-3">Transit House</th>
              <th className="py-2 px-3">Chandra Bala ({impactData.chandraBala.quality})</th>
              <th className="py-2 px-3">Daily Rhythm</th>
            </tr>
          </thead>
          <tbody>
            <tr className="align-top text-stone-700">
              <td className="py-2 px-3 font-medium text-stone-900">
                {currentMoon.rasiName} ({currentMoon.degree}°) · {currentMoon.nakshatra}
              </td>
              <td className="py-2 px-3">
                House {impactData.transitHouse} — {impactData.houseVerdict}
              </td>
              <td className="py-2 px-3">
                {impactData.chandraBala.text}
              </td>
              <td className="py-2 px-3 whitespace-nowrap">
                {moonPhaseData.isShukla ? 'Waxing / Rising' : 'Waning / Introspective'} ·{' '}
                {moonPhaseData.illumination > 50 ? 'High Energy' : 'Steady'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

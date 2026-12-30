import React, { useState, useEffect } from 'react';
import { VEDIC_RASIS, NAKSHATRAS } from '../data';
import { UserProfile } from '../types';
import { calculatePlanetaryPositions } from '../vedicMath';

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

    const getVarna = (rIdx: number) => {
      const el = VEDIC_RASIS[rIdx]?.element;
      if (el?.includes('Water')) return 4;
      if (el?.includes('Fire')) return 3;
      if (el?.includes('Earth')) return 2;
      return 1;
    };
    const varnaPoints = getVarna(rasi1Idx) >= getVarna(rasi2Idx) ? 1 : 0;
    const vashyaPoints = rasi1Idx === rasi2Idx || Math.abs(rasi1Idx - rasi2Idx) === 4 ? 2 : 1;
    const diffTara = ((nak2Idx - nak1Idx + 27) % 9) + 1;
    const taraPoints = [3, 5, 7].includes(diffTara) ? 1.5 : 3;
    const yoniPoints = 3;

    const lord1 = VEDIC_RASIS[rasi1Idx]?.lord;
    const lord2 = VEDIC_RASIS[rasi2Idx]?.lord;
    const maitriPoints = lord1 === lord2 ? 5 : [1, 5, 9].includes(((rasi2Idx - rasi1Idx + 12) % 12) + 1) ? 4 : 3;

    const gana1 = nak1Idx % 3 === 0 ? 'Deva' : nak1Idx % 3 === 1 ? 'Manushya' : 'Rakshasa';
    const gana2 = nak2Idx % 3 === 0 ? 'Deva' : nak2Idx % 3 === 1 ? 'Manushya' : 'Rakshasa';
    const ganaPoints = gana1 === gana2 ? 6 : gana1 === 'Rakshasa' && gana2 !== 'Rakshasa' ? 1 : 5;

    const dist = ((rasi2Idx - rasi1Idx + 12) % 12) + 1;
    const isBhakootDosha = [2, 12, 6, 8].includes(dist);
    const bhakootPoints = isBhakootDosha ? 0 : 7;

    const nadi1 = nak1Idx % 3;
    const nadi2 = nak2Idx % 3;
    const isNadiDosha = nadi1 === nadi2;
    const nadiPoints = isNadiDosha ? 0 : 8;

    const total =
      varnaPoints + vashyaPoints + taraPoints + yoniPoints + maitriPoints + ganaPoints + bhakootPoints + nadiPoints;

    return {
      total: Math.round(total * 10) / 10,
      max: 36,
      verdict:
        total >= 28
          ? 'Uttama (Excellent Match)'
          : total >= 18
          ? 'Madhyama (Auspicious & Acceptable)'
          : 'Adhama (Vulnerable — Remedies Advised)',
      isManglikMatch: person1.isManglik === person2.isManglik,
      isBhakootDosha,
      isNadiDosha,
      koots: [
        { name: 'Varna', points: varnaPoints, max: 1, description: 'Spiritual ego and work-ethic alignment.' },
        { name: 'Vashya', points: vashyaPoints, max: 2, description: 'Mutual attraction and emotional influence.' },
        { name: 'Tara', points: taraPoints, max: 3, description: 'Birth-star health and destiny resonance.' },
        { name: 'Yoni', points: yoniPoints, max: 4, description: 'Biological and intimate compatibility.' },
        { name: 'Graha Maitri', points: maitriPoints, max: 5, description: 'Intellectual friendship via Moon sign lords.' },
        { name: 'Gana', points: ganaPoints, max: 6, description: 'Deva, Manushya, and Rakshasa temperament harmony.' },
        { name: 'Bhakoot', points: bhakootPoints, max: 7, description: 'Long-term emotional bond and family prosperity.' },
        { name: 'Nadi', points: nadiPoints, max: 8, description: 'Genetic health and progeny vitality.' },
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
                <th className="py-2 px-3">Koot</th>
                <th className="py-2 px-3">Obtained</th>
                <th className="py-2 px-3">Max</th>
                <th className="py-2 px-3">Significance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 bg-white">
              {results.koots.map((koot) => (
                <tr key={koot.name} className="hover:bg-stone-50/70">
                  <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">{koot.name}</td>
                  <td
                    className={`py-2 px-3 font-mono font-bold whitespace-nowrap ${
                      koot.points === koot.max
                        ? 'text-emerald-800'
                        : koot.points > 0
                        ? 'text-[#9E2A33]'
                        : 'text-rose-800'
                    }`}
                  >
                    {koot.points}
                  </td>
                  <td className="py-2 px-3 font-mono text-stone-600 whitespace-nowrap">{koot.max}</td>
                  <td className="py-2 px-3 text-stone-700">{koot.description}</td>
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

import React, { useMemo } from 'react';
import { PlanetPosition, HouseInfo, UserProfile } from '../types';
import { calculateVimshottariDasha, calculateAntardashas } from '../vedicMath';

interface CurrentVimshottariEventTimingViewProps {
  activeProfile?: UserProfile;
  natalPlanets?: PlanetPosition[];
  natalHouses?: HouseInfo[];
  lagnaRasi?: number;
  onNavigateToFullDasha?: () => void;
  onNavigateToMonthWise?: () => void;
}

export function CurrentVimshottariEventTimingView({
  activeProfile,
  natalPlanets = [],
  lagnaRasi = 1,
  onNavigateToFullDasha,
}: CurrentVimshottariEventTimingViewProps) {
  const birthDate = activeProfile?.birthDate || '1990-05-18';
  const seekerName = activeProfile?.name || 'Seeker';

  const natalMoon = useMemo(() => {
    return (
      natalPlanets.find((p) => p.name === 'Chandra') || {
        name: 'Chandra',
        englishName: 'Moon',
        symbol: 'Mo',
        rasiNumber: 4,
        rasiName: 'Karka',
        degree: 12,
        minute: 30,
        house: 1,
        nakshatra: 'Pushya',
        pada: 2,
      }
    );
  }, [natalPlanets]);

  const natalMoonTotalDeg = (natalMoon.rasiNumber - 1) * 30 + natalMoon.degree;

  const vimshottari = useMemo(() => {
    return calculateVimshottariDasha(natalMoonTotalDeg, birthDate, natalPlanets, lagnaRasi);
  }, [natalMoonTotalDeg, birthDate, natalPlanets, lagnaRasi]);

  const currentMahadasha = useMemo(() => {
    return vimshottari.cycle.find((c) => c.planet === vimshottari.currentLord) || vimshottari.cycle[0];
  }, [vimshottari]);

  const currentAntardashasList = useMemo(() => {
    return calculateAntardashas(
      currentMahadasha.planet,
      currentMahadasha.durationYears,
      currentMahadasha.startAge,
      birthDate,
      natalPlanets,
      lagnaRasi
    );
  }, [currentMahadasha, birthDate, natalPlanets, lagnaRasi]);

  const currentAntardasha = useMemo(() => {
    return currentAntardashasList.find((a) => a.isCurrent) || currentAntardashasList[0];
  }, [currentAntardashasList]);

  const currentPratyantardasha = useMemo(() => {
    if (!currentAntardasha?.pratyantardashas) return null;
    return currentAntardasha.pratyantardashas.find((p) => p.isCurrent) || currentAntardasha.pratyantardashas[0];
  }, [currentAntardasha]);

  const upcomingAntardashas = useMemo(() => {
    const currentIndex = currentAntardashasList.findIndex((a) => a.isCurrent);
    if (currentIndex === -1) return currentAntardashasList.slice(1, 4);
    return currentAntardashasList.slice(currentIndex + 1, currentIndex + 4);
  }, [currentAntardashasList]);

  const mahaPlanetObj = natalPlanets.find((p) => p.name === currentMahadasha.planet);
  const antarPlanetObj = natalPlanets.find((p) => p.name === currentAntardasha.planet);
  const mahaHouse = mahaPlanetObj?.house || 1;
  const antarHouse = antarPlanetObj?.house || 1;
  const houseDistance = ((antarHouse - mahaHouse + 12) % 12) + 1;

  const eventTimingMatrix = useMemo(() => {
    const mahaLord = currentMahadasha.planet;
    const antarLord = currentAntardasha.planet;

    const isCareerFavorable = [1, 9, 10, 11].includes(mahaHouse) || [1, 9, 10, 11].includes(antarHouse);
    const careerWindow = isCareerFavorable
      ? `Strong professional acceleration during active ${mahaLord}–${antarLord} period (${currentAntardasha.startMonthYear} – ${currentAntardasha.endMonthYear}). High probability of promotion, executive elevation, or lucrative new appointments.`
      : `Stable operational tenure; focus on deepening expertise and building senior alliances before executing lateral job switches.`;

    const isPoliticsRiskElevated = [6, 8, 12].includes(antarHouse) || houseDistance === 6 || houseDistance === 8;
    const difficultiesWindow = isPoliticsRiskElevated
      ? `Heightened exposure to office politics, unmerited scrutiny, or structural reorganizations under ${antarLord} sub-period. Maintain strict written documentation, avoid partisan workplace camps, and recite Aditya Hridaya.`
      : `High immunity against workplace rivalry. Institutional shielding from mentors and senior boards dissolves corporate controversies smoothly.`;

    const isBusinessStartFavorable =
      [7, 3, 10, 11, 2].includes(antarHouse) || ['Budha', 'Surya', 'Guru', 'Mangal'].includes(antarLord);
    const businessStartWindow = isBusinessStartFavorable
      ? `Auspicious window for Nutan Vyapar Arambha (launching a business or proprietary trade). Commercial acumen and risk-taking capacity are cosmically supported. Optimal launch on Shukla Paksha Wednesdays/Thursdays.`
      : `Phased startup incubation recommended. Validate customer demand, build working capital runway, and avoid unhedged debt obligations.`;

    const isWealthFavorable = [2, 5, 9, 11].includes(mahaHouse) || [2, 5, 9, 11].includes(antarHouse);
    const wealthWindow = isWealthFavorable
      ? `Auspicious Dhana & Labha activation. Liquid capital accumulation, bonus dividends, and revenue growth culminate during this sub-period.`
      : `Disciplined wealth retention phase. Emphasize systematic savings and avoid speculative intraday investments.`;

    const isPropertyFavorable = [4, 9, 10].includes(mahaHouse) || [4, 9, 10].includes(antarHouse);
    const propertyWindow = isPropertyFavorable
      ? `High support for freehold property registration, land investment, home renovations, or acquisition of luxury conveyances (Vahana Yoga).`
      : `Moderate property activity; inspect land titles and municipal permits thoroughly before signing deeds.`;

    const isLoveLifeFavorable = [1, 5, 7, 9, 11].includes(mahaHouse) || [1, 5, 7, 9, 11].includes(antarHouse);
    const loveLifeWindow = isLoveLifeFavorable
      ? `Active Prema & Vivaha window. Magnetic romantic attraction, soul-level connections, and matrimonial manifestation during this active ${antarLord} sub-period.`
      : `Emotional grounding phase; nurture mutual intellectual respect and authentic companionship over volatile expectations.`;

    const isAffairRiskSensitive =
      (antarLord === 'Rahu' || antarLord === 'Shukra') &&
      ([7, 8, 12, 5].includes(antarHouse) || houseDistance === 6 || houseDistance === 8);
    const extraMaritalCautionWindow = isAffairRiskSensitive
      ? `Sensory attraction and external romantic distractions can surge during ${mahaLord}–${antarLord} sub-period. Maintain transparent boundaries with colleagues and invoke Jupiter's moral grace to safeguard marriage.`
      : `High fidelity and matrimonial peace anchored. Strong ethical discernment protects personal vows and family honor.`;

    const isHealthSensitive = [6, 8, 12].includes(antarHouse) || houseDistance === 6 || houseDistance === 8;
    const healthAdvice = isHealthSensitive
      ? `Sub-period activates transformative or Upachaya houses. Maintain consistent sleep hygiene, digestive moderation, and annual preventive health checkups.`
      : `Robust constitutional stamina (Prana Shakti). Physical vitality supports busy schedules effectively.`;

    return {
      rows: [
        {
          area: 'Job Change & Promotion',
          status: isCareerFavorable ? 'High Timing Support' : 'Consolidation Phase',
          guidance: careerWindow,
        },
        {
          area: 'Workplace Politics Risk',
          status: isPoliticsRiskElevated ? 'Vigilance Advised' : 'Protected / Immune',
          guidance: difficultiesWindow,
        },
        {
          area: 'Business Launch Timing',
          status: isBusinessStartFavorable ? 'Favorable Window' : 'Planning Phase',
          guidance: businessStartWindow,
        },
        {
          area: 'Wealth & Liquid Inflows',
          status: isWealthFavorable ? 'Compounding Inflow' : 'Steady Retention',
          guidance: wealthWindow,
        },
        {
          area: 'Property & Conveyances',
          status: isPropertyFavorable ? 'Favorable Window' : 'Normal',
          guidance: propertyWindow,
        },
        {
          area: 'Love & Courtship',
          status: isLoveLifeFavorable ? 'High Resonance' : 'Stable',
          guidance: loveLifeWindow,
        },
        {
          area: 'Marital Sanctity',
          status: isAffairRiskSensitive ? 'Caution Period' : 'Safeguarded',
          guidance: extraMaritalCautionWindow,
        },
        {
          area: 'Health & Vitality',
          status: isHealthSensitive ? 'Preventive Care' : 'Strong Vitality',
          guidance: healthAdvice,
        },
      ],
    };
  }, [currentMahadasha, currentAntardasha, mahaHouse, antarHouse, houseDistance]);

  return (
    <div className="space-y-5">
      {/* Section 1: Active Dasha Trio Table */}
      <section className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-vedic font-bold text-stone-900 text-[14.5px]">
              Active Major &amp; Sub-Periods ({seekerName})
            </h2>
            <p className="text-[12.5px] text-stone-600">
              Current Sequence: <strong className="text-stone-900">{currentMahadasha.planet} → {currentAntardasha.planet} → {currentPratyantardasha?.planet || currentAntardasha.planet}</strong>
            </p>
          </div>
          {onNavigateToFullDasha && (
            <button
              type="button"
              onClick={onNavigateToFullDasha}
              className="text-[12.5px] font-semibold text-[#9E2A33] hover:text-[#7A1C24] underline cursor-pointer"
            >
              Open Full 120-Year Explorer →
            </button>
          )}
        </div>

        <div className="overflow-x-auto border border-stone-200 rounded-lg">
          <table className="w-full text-left text-[12.5px] border-collapse">
            <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
              <tr>
                <th className="py-2 px-3">Level</th>
                <th className="py-2 px-3">Lord &amp; Placement</th>
                <th className="py-2 px-3">Period</th>
                <th className="py-2 px-3">Strength</th>
                <th className="py-2 px-3">Core Theme</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              <tr className="bg-[#FFF5F3]">
                <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">Mahadasha</td>
                <td className="py-2 px-3 whitespace-nowrap text-stone-800">
                  <strong>{currentMahadasha.planet}</strong> · H{mahaHouse} ({mahaPlanetObj?.rasiName})
                </td>
                <td className="py-2 px-3 font-mono whitespace-nowrap text-stone-700">
                  {currentMahadasha.startMonthYear} – {currentMahadasha.endMonthYear} ({Math.round(currentMahadasha.progressPercent)}%)
                </td>
                <td className="py-2 px-3 whitespace-nowrap text-stone-800">
                  {currentMahadasha.strengthInfo?.rating || 'Moderate'} ({currentMahadasha.strengthInfo?.score || 5.5}/10)
                </td>
                <td className="py-2 px-3 text-stone-700">{currentMahadasha.lifeTheme}</td>
              </tr>

              <tr className="bg-[#FFEBE7]/75">
                <td className="py-2 px-3 font-semibold text-[#7A1C24] whitespace-nowrap">Antardasha (Active)</td>
                <td className="py-2 px-3 whitespace-nowrap text-stone-900">
                  <strong>{currentAntardasha.planet}</strong> · H{antarHouse} ({antarPlanetObj?.rasiName}) · {houseDistance}th from Maha
                </td>
                <td className="py-2 px-3 font-mono whitespace-nowrap text-stone-800">
                  {currentAntardasha.startMonthYear} – {currentAntardasha.endMonthYear} ({currentAntardasha.durationYearsStr})
                </td>
                <td className="py-2 px-3 whitespace-nowrap font-semibold text-emerald-800">
                  {currentAntardasha.strengthInfo.rating}
                </td>
                <td className="py-2 px-3 text-stone-800">{currentAntardasha.theme}</td>
              </tr>

              {currentPratyantardasha && (
                <tr>
                  <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">Pratyantardasha</td>
                  <td className="py-2 px-3 whitespace-nowrap text-stone-800">
                    <strong>{currentPratyantardasha.planet}</strong> · Tactical Weekly Pulse
                  </td>
                  <td className="py-2 px-3 font-mono whitespace-nowrap text-stone-700">
                    {currentPratyantardasha.startMonthYear} – {currentPratyantardasha.endMonthYear} ({currentPratyantardasha.durationDays}d)
                  </td>
                  <td className="py-2 px-3 whitespace-nowrap text-stone-800">
                    {currentPratyantardasha.strengthInfo?.rating || 'Moderate'}
                  </td>
                  <td className="py-2 px-3 text-stone-700">{currentPratyantardasha.theme}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 2: Event Timing Matrix */}
      <section className="space-y-2">
        <div>
          <h2 className="font-vedic font-bold text-stone-900 text-[14.5px]">
            Life Event Timing Under Active Dasha
          </h2>
          <p className="text-[12.5px] text-stone-600">
            The Mahadasha sets the overall climate while the Antardasha releases concrete timing events.
          </p>
        </div>

        <div className="overflow-x-auto border border-stone-200 rounded-lg">
          <table className="w-full text-left text-[12.5px] border-collapse">
            <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
              <tr>
                <th className="py-2 px-3 w-48">Life Area</th>
                <th className="py-2 px-3 w-40">Timing Status</th>
                <th className="py-2 px-3">Guidance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {eventTimingMatrix.rows.map((row) => (
                <tr key={row.area} className="hover:bg-stone-50/70">
                  <td className="py-2 px-3 font-semibold text-stone-900 align-top whitespace-nowrap">
                    {row.area}
                  </td>
                  <td className="py-2 px-3 font-medium text-stone-800 align-top whitespace-nowrap">
                    {row.status}
                  </td>
                  <td className="py-2 px-3 text-stone-700 leading-relaxed">{row.guidance}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section 3: Upcoming Antardashas */}
      {upcomingAntardashas.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-vedic font-bold text-stone-900 text-[14.5px]">
            Upcoming Sub-Periods in {currentMahadasha.planet} Mahadasha
          </h2>
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left text-[12.5px] border-collapse">
              <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <tr>
                  <th className="py-2 px-3 w-44">Sub-Period</th>
                  <th className="py-2 px-3 w-48">Dates &amp; Duration</th>
                  <th className="py-2 px-3">Primary Theme</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {upcomingAntardashas.map((nextAntar) => (
                  <tr key={nextAntar.planet} className="hover:bg-stone-50/70">
                    <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">
                      {nextAntar.planet} Antardasha
                    </td>
                    <td className="py-2 px-3 font-mono text-stone-700 whitespace-nowrap">
                      {nextAntar.startMonthYear} – {nextAntar.endMonthYear} ({nextAntar.durationYearsStr})
                    </td>
                    <td className="py-2 px-3 text-stone-700">{nextAntar.theme}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

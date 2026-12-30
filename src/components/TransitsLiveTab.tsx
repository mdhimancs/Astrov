import React, { useState, useEffect, useMemo } from 'react';
import {
  Orbit,
  Clock,
  Sparkles,
  Compass,
  Play,
  Pause,
  RotateCcw,
  Calendar,
  FastForward,
  Rewind,
  Zap,
  ShieldCheck,
  Flame,
  Layers,
  Bell,
} from 'lucide-react';
import { NorthIndianChart } from './NorthIndianChart';
import { SouthIndianChart } from './SouthIndianChart';
import { CelestialSkyMapWheel } from './CelestialSkyMapWheel';
import { MoonPhasesImpact } from './MoonPhasesImpact';
import { DailyMoonTransitGuidance } from './DailyMoonTransitGuidance';
import { TransitNatalInteractionChart } from './TransitNatalInteractionChart';
import { calculatePlanetaryPositions, buildHouseStructure, AyanamshaSystem } from '../vedicMath';
import { HouseInfo, PlanetPosition, UserProfile } from '../types';
import { VEDIC_RASIS } from '../data';
import { PlaceOfBirthInput, PlaceValue } from './PlaceOfBirthInput';
import {
  getSavedLocation,
  saveLocation,
  getPersistedSetting,
  setPersistedSetting,
} from '../utils/profileStorage';

interface TransitsLiveTabProps {
  activeProfile?: UserProfile;
  natalPlanets?: PlanetPosition[];
  natalLagnaRasi?: number;
}

export function TransitsLiveTab({
  activeProfile,
  natalPlanets = [],
  natalLagnaRasi = 1,
}: TransitsLiveTabProps) {
  const [selectedCity, setSelectedCity] = useState<PlaceValue>(() => {
    return getSavedLocation('transits', {
      name: activeProfile?.place || 'New Delhi, India',
      lat: activeProfile?.latitude || 28.6139,
      lng: activeProfile?.longitude || 77.209,
      tz: activeProfile?.timezone || 5.5,
    });
  });

  const handleCityChange = (newCity: PlaceValue) => {
    setSelectedCity(newCity);
    saveLocation('transits', newCity);
  };

  const [liveDate, setLiveDate] = useState(new Date());
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1); // days per step
  const [dayOffset, setDayOffset] = useState<number>(0);
  const [chartLayout, setChartLayoutState] = useState<'north' | 'south' | 'wheel'>(() =>
    getPersistedSetting<'north' | 'south' | 'wheel'>('transits_chart_layout', 'north')
  );
  const setChartLayout = (layout: 'north' | 'south' | 'wheel') => {
    setChartLayoutState(layout);
    setPersistedSetting('transits_chart_layout', layout);
  };

  const [ayanamshaSystem, setAyanamshaSystemState] = useState<AyanamshaSystem>(() =>
    getPersistedSetting<AyanamshaSystem>('transits_ayanamsha', 'Lahiri')
  );
  const setAyanamshaSystem = (sys: AyanamshaSystem) => {
    setAyanamshaSystemState(sys);
    setPersistedSetting('transits_ayanamsha', sys);
  };

  const [showNatalOverlay, setShowNatalOverlay] = useState<boolean>(true);

  // Computed Date based on offset from today
  const currentDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    return d;
  }, [dayOffset]);

  // Planetary Calculation for Current Scrubber Date
  const transitCalc = useMemo(() => {
    return calculatePlanetaryPositions(currentDate, selectedCity.lat, selectedCity.lng, ayanamshaSystem);
  }, [currentDate, selectedCity, ayanamshaSystem]);

  const transitPlanets = transitCalc.planets;
  const transitHouses = useMemo(() => {
    return buildHouseStructure(transitCalc.lagnaRasi, transitPlanets);
  }, [transitCalc, transitPlanets]);

  // Overlay Houses (Natal Houses with Transit Planets inside)
  const overlayHouses = useMemo(() => {
    return buildHouseStructure(natalLagnaRasi, natalPlanets, transitPlanets);
  }, [natalLagnaRasi, natalPlanets, transitPlanets]);

  // Automated Transit Animation
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setDayOffset((prev) => prev + playbackSpeed);
    }, 600);
    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed]);

  // Identify Major Transit Hits / Conjunctions with Natal Chart
  const transitHits = useMemo(() => {
    if (!natalPlanets || natalPlanets.length === 0) return [];
    const hits: {
      transitPlanet: string;
      natalPlanet: string;
      sign: string;
      type: 'Exact Conjunction' | 'Same Sign (Yuti)' | 'Mutual Aspect (Drishti)';
      orb: string;
      interpretation: string;
    }[] = [];

    transitPlanets.forEach((tp) => {
      if (tp.name === 'Lagna') return;
      natalPlanets.forEach((np) => {
        if (np.name === 'Lagna') return;
        if (tp.rasiNumber === np.rasiNumber) {
          const degDiff = Math.abs((tp.degree + tp.minute / 60) - (np.degree + np.minute / 60));
          if (degDiff <= 3.5) {
            hits.push({
              transitPlanet: tp.name,
              natalPlanet: np.name,
              sign: tp.rasiName,
              type: 'Exact Conjunction',
              orb: `${degDiff.toFixed(1)}°`,
              interpretation: `Transiting ${tp.name} exactly triggers natal ${np.name} in ${tp.rasiName}. Highly active karmic timing.`,
            });
          } else {
            hits.push({
              transitPlanet: tp.name,
              natalPlanet: np.name,
              sign: tp.rasiName,
              type: 'Same Sign (Yuti)',
              orb: `${degDiff.toFixed(1)}°`,
              interpretation: `Transiting ${tp.name} transits through the same sign (${tp.rasiName}) as natal ${np.name}.`,
            });
          }
        }
      });
    });

    return hits.slice(0, 6);
  }, [transitPlanets, natalPlanets]);

  // Specialized Natal Moon Conjunction Alerts (Chandra Gochar Yoga)
  const natalMoonConjunctionAlerts = useMemo(() => {
    if (!natalPlanets || natalPlanets.length === 0) return [];
    const natalMoon = natalPlanets.find((p) => p.name === 'Chandra');
    if (!natalMoon) return [];

    const alerts: {
      transitPlanet: string;
      rasiName: string;
      orb: number;
      isExact: boolean;
      significance: string;
      remedy: string;
      mood: 'auspicious' | 'intense' | 'transformative' | 'caution';
    }[] = [];

    transitPlanets.forEach((tp) => {
      if (tp.name === 'Lagna') return;
      if (tp.rasiNumber === natalMoon.rasiNumber) {
        const degDiff = Math.abs((tp.degree + tp.minute / 60) - (natalMoon.degree + natalMoon.minute / 60));
        const isExact = degDiff <= 3.5;

        let significance = '';
        let remedy = '';
        let mood: 'auspicious' | 'intense' | 'transformative' | 'caution' = 'intense';

        switch (tp.name) {
          case 'Surya':
            significance = isExact
              ? 'Exact Solar Conjunction with Natal Moon (Amavasya Yoga / Sun-Moon union). Deep inner reflection, ego vs emotion tug-of-war, vitality renewal.'
              : `Sun transiting natal Moon in ${tp.rasiName}. Heightened focus on career, authority, and emotional identity.`;
            remedy = 'Practice Surya Namaskar, chant Gayatri Mantra, and offer water to the rising sun.';
            mood = 'transformative';
            break;
          case 'Guru':
            significance = isExact
              ? '✨ EXTREMELY AUSPICIOUS: Jupiter conjunct Natal Moon (Gaja Kesari Yoga resonance). Wisdom, optimism, financial protection, and emotional peace.'
              : `Jupiter transiting natal Moon in ${tp.rasiName}. Expansion of emotional intelligence, blessings from mentors and gurus.`;
            remedy = 'Honor teachers, wear yellow on Thursdays, and practice gratitude.';
            mood = 'auspicious';
            break;
          case 'Shani':
            significance = isExact
              ? '⚠️ Heavy Karmic Transit: Saturn conjunct Natal Moon (Sade Sati or Ashtama Shani peak resonance). Emotional testing, endurance required, professional discipline.'
              : `Saturn transiting natal Moon in ${tp.rasiName}. Patience, solitude, and structured work are favored.`;
            remedy = 'Chant Hanuman Chalisa, donate mustard oil on Saturdays, and practice disciplined self-care.';
            mood = 'caution';
            break;
          case 'Mangal':
            significance = isExact
              ? '🔥 High Emotional Intensity: Mars conjunct Natal Moon. Impatience, passion, impulsivity, or high energy drive.'
              : `Mars transiting natal Moon in ${tp.rasiName}. Physical vitality combined with potential mental restlessness or reactivity.`;
            remedy = 'Practice deep breathing, engage in physical exercise, and avoid needless arguments.';
            mood = 'intense';
            break;
          case 'Budha':
            significance = isExact
              ? '💡 Mental Agility: Mercury conjunct Natal Moon. High intellectual curiosity, lively communication, and analytical emotional processing.'
              : `Mercury transiting natal Moon in ${tp.rasiName}. Excellent for writing, planning, and meaningful conversations.`;
            remedy = 'Practice mindfulness, journal thoughts, and connect with friends.';
            mood = 'auspicious';
            break;
          case 'Shukra':
            significance = isExact
              ? '💖 Harmony & Joy: Venus conjunct Natal Moon. Heightened romance, artistic inspiration, social warmth, and inner contentment.'
              : `Venus transiting natal Moon in ${tp.rasiName}. Enjoyment of comforts, pleasant gatherings, and creative pursuits.`;
            remedy = 'Appreciate beauty, spend time in nature, and practice kindness.';
            mood = 'auspicious';
            break;
          case 'Rahu':
            significance = isExact
              ? '🌀 Psychic Sensitivity: Rahu conjunct Natal Moon (Grahan Yoga resonance). Unconventional thoughts, vivid imagination, sudden anxieties or out-of-the-box ambitions.'
              : `Rahu transiting natal Moon in ${tp.rasiName}. Amplified desires, fascination with foreign or unusual ideas.`;
            remedy = 'Ground yourself in daily routines, practice meditation, and avoid addictive habits.';
            mood = 'caution';
            break;
          case 'Ketu':
            significance = isExact
              ? '🧘 Spiritual Detachment: Ketu conjunct Natal Moon. Introspection, occasional emotional detachment, heightened intuition, or past-life memory prompts.'
              : `Ketu transiting natal Moon in ${tp.rasiName}. Desire for solitude, spiritual inquiry, and letting go of emotional baggage.`;
            remedy = 'Engage in meditation, yoga, and quiet contemplation.';
            mood = 'transformative';
            break;
          default:
            significance = `Transiting ${tp.name} is conjunct your natal Moon in ${tp.rasiName}, influencing your daily emotional rhythms.`;
            remedy = 'Maintain mental balance through yoga and meditation.';
            mood = 'intense';
        }

        alerts.push({
          transitPlanet: tp.name,
          rasiName: tp.rasiName,
          orb: Number(degDiff.toFixed(1)),
          isExact,
          significance,
          remedy,
          mood,
        });
      }
    });

    return alerts;
  }, [transitPlanets, natalPlanets]);

  return (
    <div className="bg-white rounded-xl border border-stone-200 p-4 space-y-4">
      {/* Minimal Header & Controls */}
      <div className="flex flex-wrap items-end justify-between gap-2 border-b border-stone-300">
        <div className="pb-2">
          <h1 className="font-vedic font-bold text-stone-900">
            Live Gochar (Transits)
          </h1>
          <p className="text-[12px] text-stone-600">
            {currentDate.toLocaleDateString('en-US', {
              weekday: 'short',
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })} ({dayOffset === 0 ? 'Today' : dayOffset > 0 ? `+${dayOffset}d` : `${dayOffset}d`}) · {selectedCity.name}
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <select
            value={ayanamshaSystem}
            onChange={(e) => setAyanamshaSystem(e.target.value as AyanamshaSystem)}
            className="mb-1.5 bg-white border border-stone-300 rounded-md px-2 py-1 text-[12px] font-medium text-stone-900 cursor-pointer"
          >
            <option value="Lahiri">NC Lahiri</option>
            <option value="KP">KP</option>
            <option value="Raman">BV Raman</option>
            <option value="TrueChitra">True Chitra</option>
          </select>

          <div className="flex items-end gap-1">
            {([
              { id: 'north', label: 'North' },
              { id: 'south', label: 'South' },
              { id: 'wheel', label: '360° Wheel' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setChartLayout(tab.id)}
                className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none -mb-px cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                  chartLayout === tab.id
                    ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                    : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Compact Time Machine & Location Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center pb-3 border-b border-stone-200">
        <div className="lg:col-span-7 space-y-1.5">
          <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
            <button
              type="button"
              onClick={() => setDayOffset((prev) => prev - 30)}
              title="-30 Days"
              className="p-1 rounded bg-white border border-stone-300 hover:bg-stone-50 text-stone-700 cursor-pointer"
            >
              <Rewind className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying(!isPlaying)}
              className={`px-2.5 py-1 rounded font-semibold flex items-center gap-1 cursor-pointer border ${
                isPlaying
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24]'
                  : 'bg-white border-stone-300 text-stone-800 hover:bg-[#FFF5F3]'
              }`}
            >
              {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={() => setDayOffset((prev) => prev + 30)}
              title="+30 Days"
              className="p-1 rounded bg-white border border-stone-300 hover:bg-stone-50 text-stone-700 cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setDayOffset(0);
                setIsPlaying(false);
              }}
              className="px-2 py-1 rounded bg-white border border-stone-300 hover:bg-stone-50 text-stone-700 cursor-pointer flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Today</span>
            </button>
            <div className="flex rounded border border-stone-300 bg-white overflow-hidden">
              {[
                { label: '1D', val: 1 },
                { label: '7D', val: 7 },
                { label: '30D', val: 30 },
              ].map((s) => (
                <button
                  key={s.val}
                  type="button"
                  onClick={() => setPlaybackSpeed(s.val)}
                  className={`px-2 py-1 cursor-pointer ${
                    playbackSpeed === s.val ? 'bg-[#FFE6E0] text-[#7A1C24] font-bold' : 'text-stone-600 hover:bg-[#FFF5F3]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-1.5 ml-2 text-stone-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showNatalOverlay}
                onChange={(e) => setShowNatalOverlay(e.target.checked)}
                className="accent-[#C4554D]"
              />
              <span>Overlay on Natal</span>
            </label>
          </div>
          <input
            type="range"
            min={-365}
            max={730}
            step={1}
            value={dayOffset}
            onChange={(e) => {
              setDayOffset(Number(e.target.value));
              setIsPlaying(false);
            }}
            className="w-full accent-[#C4554D] cursor-pointer h-1.5 bg-stone-200 rounded-lg appearance-none"
          />
        </div>

        <div className="lg:col-span-5">
          <PlaceOfBirthInput
            id="transit-observation-point"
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
            <div className="flex justify-end mt-1">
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
                className="text-[11px] font-semibold text-[#9E2A33] hover:text-[#7A1C24] underline cursor-pointer"
              >
                Use Profile Location ({activeProfile.place})
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Chart + Ephemeris Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className={chartLayout === 'wheel' ? 'lg:col-span-12' : 'lg:col-span-5'}>
          {chartLayout === 'north' ? (
            <NorthIndianChart
              houses={showNatalOverlay ? overlayHouses : transitHouses}
              title={showNatalOverlay ? 'Gochar on Natal Chart' : 'Live Gochar Sky'}
              subtitle={`${currentDate.toLocaleDateString()} • ${selectedCity.name}`}
              isTransit={true}
              showTransitsTogether={showNatalOverlay}
            />
          ) : chartLayout === 'south' ? (
            <SouthIndianChart
              houses={showNatalOverlay ? overlayHouses : transitHouses}
              title={showNatalOverlay ? 'Gochar on Natal Chart' : 'Live Gochar Sky'}
              subtitle={`${currentDate.toLocaleDateString()} • ${selectedCity.name}`}
              isTransit={true}
              showTransitsTogether={showNatalOverlay}
            />
          ) : (
            <div className="w-full flex justify-center py-1">
              <CelestialSkyMapWheel
                livePlanets={transitPlanets}
                natalPlanets={natalPlanets}
                lagnaRasi={natalLagnaRasi}
                seekerName=""
                locationName={selectedCity.name}
              />
            </div>
          )}
        </div>

        <div className={`${chartLayout === 'wheel' ? 'lg:col-span-12' : 'lg:col-span-7'} space-y-4`}>
          {/* Ephemeris Table with KP Sub-Lord */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <h2 className="font-vedic font-bold text-stone-900 text-[13.5px]">
                Ephemeris &amp; KP Sub-Lords ({currentDate.toLocaleDateString()})
              </h2>
              <span className="text-[11.5px] text-stone-500 font-mono">{ayanamshaSystem} Sidereal</span>
            </div>
            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left text-[12px] border-collapse">
                <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <tr>
                    <th className="py-2 px-2.5">Graha</th>
                    <th className="py-2 px-2.5">Sign</th>
                    <th className="py-2 px-2.5">Deg</th>
                    <th className="py-2 px-2.5">Nakshatra</th>
                    <th className="py-2 px-2.5">Star Lord</th>
                    <th className="py-2 px-2.5">KP Sub</th>
                    <th className="py-2 px-2.5">Motion</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {transitPlanets.map((p) => (
                    <tr key={p.name} className="hover:bg-stone-50">
                      <td className="py-1.5 px-2.5 font-semibold text-stone-900 whitespace-nowrap">
                        {p.symbol} {p.name}
                      </td>
                      <td className="py-1.5 px-2.5 text-stone-800 whitespace-nowrap">{p.rasiName}</td>
                      <td className="py-1.5 px-2.5 font-mono text-stone-800 whitespace-nowrap">
                        {p.degree}° {p.minute}&apos;
                      </td>
                      <td className="py-1.5 px-2.5 text-stone-700 whitespace-nowrap">
                        {p.nakshatra} (P{p.pada})
                      </td>
                      <td className="py-1.5 px-2.5 text-stone-700">{p.nakshatraLord || '—'}</td>
                      <td className="py-1.5 px-2.5 font-semibold text-[#9E2A33]">{p.subLord || '—'}</td>
                      <td className="py-1.5 px-2.5 whitespace-nowrap">
                        {p.isRetrograde ? (
                          <span className="text-red-700 font-semibold">Vakri (R)</span>
                        ) : (
                          <span className="text-emerald-700">Marga</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Major Slow Planet Summary */}
          <p className="text-[12.5px] text-stone-700 leading-relaxed">
            <strong>Saturn:</strong> {transitPlanets.find((p) => p.name === 'Shani')?.rasiName} (consolidation &amp; discipline) ·{' '}
            <strong>Jupiter:</strong> {transitPlanets.find((p) => p.name === 'Guru')?.rasiName} (wisdom &amp; growth) ·{' '}
            <strong>Rahu/Ketu:</strong> nodal axis driving breakthroughs &amp; detachment.
          </p>
        </div>
      </div>

      {/* Natal Moon Conjunction Alerts Table */}
      {showNatalOverlay && (
        <div className="space-y-1.5">
          <h2 className="font-vedic font-bold text-stone-900 text-[13.5px]">
            Natal Moon Conjunction Alerts ({natalMoonConjunctionAlerts.length})
          </h2>
          {natalMoonConjunctionAlerts.length > 0 ? (
            <div className="overflow-x-auto border border-stone-200 rounded-lg">
              <table className="w-full text-left border-collapse text-[12.5px]">
                <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                  <tr>
                    <th className="py-2 px-3">Transit ☌ Natal Moon</th>
                    <th className="py-2 px-3">Orb</th>
                    <th className="py-2 px-3">Effect</th>
                    <th className="py-2 px-3">Guidance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {natalMoonConjunctionAlerts.map((alert, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">
                        {alert.transitPlanet} in {alert.rasiName}
                      </td>
                      <td className="py-2 px-3 font-mono whitespace-nowrap">
                        {alert.isExact ? <strong>Exact ({alert.orb}°)</strong> : `${alert.orb}°`}
                      </td>
                      <td className="py-2 px-3 text-stone-700">{alert.significance}</td>
                      <td className="py-2 px-3 text-stone-700">{alert.remedy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-[12.5px] text-stone-500">
              No transiting planets are currently conjunct your Natal Moon on this date.
            </p>
          )}
        </div>
      )}

      {/* Transit Trigger Points Table */}
      {showNatalOverlay && transitHits.length > 0 && (
        <div className="space-y-1.5">
          <h2 className="font-vedic font-bold text-stone-900 text-[13.5px]">
            Transit Trigger Points ({transitHits.length})
          </h2>
          <div className="overflow-x-auto border border-stone-200 rounded-lg">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead className="bg-[#FAF8F5] border-b border-stone-200 text-stone-700 font-semibold">
                <tr>
                  <th className="py-2 px-3">Alignment</th>
                  <th className="py-2 px-3">Sign &amp; Orb</th>
                  <th className="py-2 px-3">Meaning</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {transitHits.map((hit, idx) => (
                  <tr key={idx}>
                    <td className="py-2 px-3 font-semibold text-stone-900 whitespace-nowrap">
                      {hit.transitPlanet} (T) ☌ {hit.natalPlanet} (N)
                    </td>
                    <td className="py-2 px-3 font-mono whitespace-nowrap text-stone-700">
                      {hit.sign} · {hit.orb}
                    </td>
                    <td className="py-2 px-3 text-stone-700">{hit.interpretation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Existing Lunar & D3 Transit Components */}
      <DailyMoonTransitGuidance
        activeProfile={activeProfile}
        natalPlanets={natalPlanets}
        natalLagnaRasi={natalLagnaRasi}
      />

      <MoonPhasesImpact
        activeProfile={activeProfile}
        natalPlanets={natalPlanets}
        natalLagnaRasi={natalLagnaRasi}
      />

      {showNatalOverlay && (
        <div className="pt-1">
          <TransitNatalInteractionChart transitPlanets={transitPlanets} natalPlanets={natalPlanets} />
        </div>
      )}
    </div>
  );
}

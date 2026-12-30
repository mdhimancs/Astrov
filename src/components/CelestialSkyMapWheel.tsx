import React, { useState, useMemo } from 'react';
import {
  Globe,
  Compass,
  Layers,
  Maximize2,
  Minimize2,
  Activity,
} from 'lucide-react';
import { PlanetPosition, GrahaName } from '../types';
import { VEDIC_RASIS, NAKSHATRAS } from '../data';
import { getFixedStarForNakshatra } from '../utils/ephemerisHelper';
import { getPlanetDirectionInfo, getRasiDirection } from '../utils/planetDirection';

interface CelestialSkyMapWheelProps {
  livePlanets: PlanetPosition[];
  natalPlanets?: PlanetPosition[];
  lagnaRasi?: number;
  seekerName?: string;
  locationName?: string;
}

// Element styling definitions for 12 Rasis
const RASI_ELEMENT_STYLES: Record<string, { bg: string; border: string; text: string; lightBg: string; glyphColor: string }> = {
  'Agni (Fire)': { bg: '#FEF2F2', border: '#F87171', text: '#991B1B', lightBg: '#FFF5F5', glyphColor: '#DC2626' },
  'Prithvi (Earth)': { bg: '#FEFCE8', border: '#FACC15', text: '#854D0E', lightBg: '#FFFDF0', glyphColor: '#CA8A04' },
  'Vayu (Air)': { bg: '#F0FDF4', border: '#4ADE80', text: '#166534', lightBg: '#F6FEF8', glyphColor: '#16A34A' },
  'Jala (Water)': { bg: '#EFF6FF', border: '#60A5FA', text: '#1E40AF', lightBg: '#F4F9FF', glyphColor: '#2563EB' },
};

export function CelestialSkyMapWheel({
  livePlanets,
  natalPlanets = [],
  lagnaRasi = 1,
  locationName = 'Observation Location',
}: CelestialSkyMapWheelProps) {
  const [wheelMode, setWheelMode] = useState<'live' | 'natal' | 'dual'>('live');
  const [selectedGraha, setSelectedGraha] = useState<GrahaName | 'Lagna' | null>(null);
  const [hoveredNakshatra, setHoveredNakshatra] = useState<number | null>(null); // 1-27
  const [hoveredRasi, setHoveredRasi] = useState<number | null>(null); // 1-12
  const [hoveredPlanet, setHoveredPlanet] = useState<string | null>(null);

  // Visibility Toggles for Layers
  const [showAspectLines, setShowAspectLines] = useState<boolean>(true);
  const [showMotionPaths, setShowMotionPaths] = useState<boolean>(true);
  const [showHouseBhavas, setShowHouseBhavas] = useState<boolean>(true);
  const [showDegreeTicks, setShowDegreeTicks] = useState<boolean>(true);
  const [showNakshatras, setShowNakshatras] = useState<boolean>(true);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  // SVG Center & Proportional Geometry for High-Resolution ViewBox
  const size = 760;
  const center = size / 2;

  // Concentric Radial Bands
  const rOuterRim = 368;
  const rDegreeTicksOuter = 366;
  const rDegreeTicksInner = 352;
  const rNakshatraOuter = 350;
  const rNakshatraInner = 286;
  const rRasiOuter = 284;
  const rRasiInner = 216;
  const rHouseInner = 216;
  const rPlanetBase = 168;
  const rPlanetInnerLimit = 95;
  const rCenterHub = 62;

  // Converts 0-360 degrees (0° = Mesha 0° at 12 o'clock / top) to SVG polar coordinates
  const degToXY = (deg: number, radius: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    const x = center + radius * Math.cos(rad);
    const y = center + radius * Math.sin(rad);
    return { x, y };
  };

  // Helper to construct circular sector arc path
  const describeArc = (startAngle: number, endAngle: number, innerR: number, outerR: number) => {
    const startOuter = degToXY(startAngle, outerR);
    const endOuter = degToXY(endAngle, outerR);
    const startInner = degToXY(startAngle, innerR);
    const endInner = degToXY(endAngle, innerR);

    const largeArc = endAngle - startAngle <= 180 ? 0 : 1;

    return [
      `M ${startOuter.x} ${startOuter.y}`,
      `A ${outerR} ${outerR} 0 ${largeArc} 1 ${endOuter.x} ${endOuter.y}`,
      `L ${endInner.x} ${endInner.y}`,
      `A ${innerR} ${innerR} 0 ${largeArc} 0 ${startInner.x} ${startInner.y}`,
      'Z',
    ].join(' ');
  };

  // Currently displayed primary planets array
  const activePlanetsList = useMemo(() => {
    if (wheelMode === 'natal' && natalPlanets.length > 0) return natalPlanets;
    return livePlanets;
  }, [wheelMode, natalPlanets, livePlanets]);

  // Active highlighted detail planet
  const activeDetailPlanet = useMemo(() => {
    const target = selectedGraha || hoveredPlanet;
    if (target) {
      const found = activePlanetsList.find((p) => p.name === target);
      if (found) return found;
      if (wheelMode === 'dual') {
        const foundLive = livePlanets.find((p) => p.name === target);
        if (foundLive) return foundLive;
      }
    }
    return activePlanetsList[0] || livePlanets[0] || null;
  }, [selectedGraha, hoveredPlanet, activePlanetsList, livePlanets, wheelMode]);

  const activeFixedStar = activeDetailPlanet
    ? getFixedStarForNakshatra(activeDetailPlanet.nakshatra)
    : null;

  // Non-overlapping angular + radial solver for planets (preserves true totalDeg for leader lines)
  const resolveNonOverlappingNodes = (
    planets: PlanetPosition[],
    baseRadius: number,
    radialTiers: number[],
    minAngularGapDeg: number
  ) => {
    if (planets.length === 0) return [];

    // Helper: circular angular distance in degrees [0, 180]
    const circDist = (a: number, b: number) => {
      const d = Math.abs((((a - b) % 360) + 360) % 360);
      return d > 180 ? 360 - d : d;
    };

    const sorted = [...planets]
      .map((p) => ({
        ...p,
        trueDeg: (((p.totalDeg || 0) % 360) + 360) % 360,
        displayDeg: (((p.totalDeg || 0) % 360) + 360) % 360,
        displayRadius: baseRadius,
        clusterSize: 1,
        clusterRank: 0,
      }))
      .sort((a, b) => a.trueDeg - b.trueDeg);

    // Group adjacent planets within 16° into clusters for radial tiering
    const clusters: (typeof sorted)[] = [];
    let currentCluster: typeof sorted = [];
    sorted.forEach((p, idx) => {
      if (idx === 0) {
        currentCluster.push(p);
      } else if (circDist(p.trueDeg, sorted[idx - 1].trueDeg) < 16) {
        currentCluster.push(p);
      } else {
        clusters.push(currentCluster);
        currentCluster = [p];
      }
    });
    if (currentCluster.length > 0) clusters.push(currentCluster);
    if (clusters.length > 1) {
      const first = clusters[0][0];
      const last = clusters[clusters.length - 1][clusters[clusters.length - 1].length - 1];
      if (circDist(first.trueDeg, last.trueDeg) < 16) {
        const lastCluster = clusters.pop()!;
        clusters[0] = [...lastCluster, ...clusters[0]];
      }
    }

    clusters.forEach((cluster) => {
      const n = cluster.length;
      cluster.forEach((p, rank) => {
        p.clusterSize = n;
        p.clusterRank = rank;
        p.displayRadius = n === 1 ? baseRadius : radialTiers[rank % radialTiers.length];
      });
    });

    // Multi-pass Euclidean + angular repulsion so circles & degree tags never collide
    const minPxDist = 46;
    for (let iter = 0; iter < 18; iter++) {
      let moved = false;
      for (let i = 0; i < sorted.length; i++) {
        for (let j = i + 1; j < sorted.length; j++) {
          const a = sorted[i];
          const b = sorted[j];
          const pa = degToXY(a.displayDeg, a.displayRadius);
          const pb = degToXY(b.displayDeg, b.displayRadius);
          const dx = pa.x - pb.x;
          const dy = pa.y - pb.y;
          const dist = Math.hypot(dx, dy);

          if (dist < minPxDist || (a.displayRadius === b.displayRadius && circDist(a.displayDeg, b.displayDeg) < minAngularGapDeg)) {
            const diff = (((b.displayDeg - a.displayDeg) % 360) + 360) % 360;
            const push = diff > 180 ? -2.2 : 2.2;
            a.displayDeg = (((a.displayDeg - push) % 360) + 360) % 360;
            b.displayDeg = (((b.displayDeg + push) % 360) + 360) % 360;
            moved = true;
          }
        }
      }
      if (!moved) break;
    }

    return sorted;
  };

  const positionedPlanets = useMemo(() => {
    if (wheelMode === 'dual') {
      // Inner dedicated track (stays clear of center hub 62 and outer transit track)
      return resolveNonOverlappingNodes(activePlanetsList, 122, [104, 134, 118], 20);
    }
    // Single track: clear of H1-H12 ring (204) and center hub (62)
    return resolveNonOverlappingNodes(activePlanetsList, 154, [172, 136, 108, 160], 18);
  }, [activePlanetsList, wheelMode]);

  // Positioned live transit planets for dual overlay (dedicated outer track with collision avoidance)
  const positionedDualTransits = useMemo(() => {
    if (wheelMode !== 'dual') return [];
    return resolveNonOverlappingNodes(livePlanets, 174, [178, 158], 16);
  }, [wheelMode, livePlanets]);

  // Planet color palette
  const getGrahaColor = (name: string) => {
    switch (name) {
      case 'Surya': return { bg: '#F59E0B', text: '#451A03', line: '#D97706', ring: '#B45309' }; // Gold Sun
      case 'Chandra': return { bg: '#0284C7', text: '#FFFFFF', line: '#0284C7', ring: '#0369A1' }; // Sky Moon
      case 'Mangal': return { bg: '#DC2626', text: '#FFFFFF', line: '#DC2626', ring: '#991B1B' }; // Red Mars
      case 'Budha': return { bg: '#059669', text: '#FFFFFF', line: '#059669', ring: '#047857' }; // Emerald Mercury
      case 'Guru': return { bg: '#D97706', text: '#FFFFFF', line: '#D97706', ring: '#B45309' }; // Amber Jupiter
      case 'Shukra': return { bg: '#DB2777', text: '#FFFFFF', line: '#DB2777', ring: '#BE185D' }; // Pink Venus
      case 'Shani': return { bg: '#4F46E5', text: '#FFFFFF', line: '#4F46E5', ring: '#3730A3' }; // Indigo Saturn
      case 'Rahu': return { bg: '#7C3AED', text: '#FFFFFF', line: '#7C3AED', ring: '#6D28D9' }; // Purple Rahu
      case 'Ketu': return { bg: '#475569', text: '#FFFFFF', line: '#475569', ring: '#334155' }; // Slate Ketu
      case 'Lagna': return { bg: '#EA580C', text: '#FFFFFF', line: '#EA580C', ring: '#C2410C' }; // Orange Lagna
      default: return { bg: '#B45309', text: '#FFFFFF', line: '#B45309', ring: '#92400E' };
    }
  };

  // Helper to format degree & minute
  const formatDegMin = (deg?: number, min?: number) => {
    return `${deg || 0}°${String(min || 0).padStart(2, '0')}'`;
  };

  // Selected planet aspects list for inspector
  const planetAspects = useMemo(() => {
    if (!activeDetailPlanet) return [];
    const deg1 = activeDetailPlanet.totalDeg || 0;
    const list: Array<{ targetName: string; type: string; angle: number; color: string; exactDiff: number }> = [];

    activePlanetsList.forEach((p2) => {
      if (p2.name === activeDetailPlanet.name) return;
      const deg2 = p2.totalDeg || 0;
      const diff = Math.abs(deg1 - deg2) % 360;
      const angleDiff = diff > 180 ? 360 - diff : diff;

      if (Math.abs(angleDiff - 180) <= 6) {
        list.push({ targetName: p2.name, type: 'Opposition (180°)', angle: 180, color: '#DC2626', exactDiff: Math.round(angleDiff * 10) / 10 });
      } else if (Math.abs(angleDiff - 120) <= 6) {
        list.push({ targetName: p2.name, type: 'Trine (120°)', angle: 120, color: '#059669', exactDiff: Math.round(angleDiff * 10) / 10 });
      } else if (Math.abs(angleDiff - 90) <= 6) {
        list.push({ targetName: p2.name, type: 'Square (90°)', angle: 90, color: '#D97706', exactDiff: Math.round(angleDiff * 10) / 10 });
      } else if (Math.abs(angleDiff - 60) <= 5) {
        list.push({ targetName: p2.name, type: 'Sextile (60°)', angle: 60, color: '#2563EB', exactDiff: Math.round(angleDiff * 10) / 10 });
      } else if (angleDiff <= 8) {
        list.push({ targetName: p2.name, type: 'Conjunction (0°)', angle: 0, color: '#CA8A04', exactDiff: Math.round(angleDiff * 10) / 10 });
      }
    });

    return list;
  }, [activeDetailPlanet, activePlanetsList]);

  // Lagna degree for house cusps calculation (default 0 of lagnaRasi if exact degree not set)
  const lagnaDegree = useMemo(() => {
    const lagnaGraha = activePlanetsList.find((p) => p.name === 'Lagna');
    if (lagnaGraha?.totalDeg !== undefined) return lagnaGraha.totalDeg;
    return ((lagnaRasi - 1) * 30 + 15) % 360;
  }, [activePlanetsList, lagnaRasi]);

  return (
    <div className={`w-full bg-white rounded-2xl border border-stone-200 shadow-sm transition-all duration-300 overflow-hidden ${
      isExpanded ? 'fixed inset-2 z-50 overflow-y-auto p-4 bg-[#FFFEFC]' : 'p-3 sm:p-4 space-y-4'
    }`}>
      {/* Minimal Header Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 border-b border-stone-200 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-lg bg-[#FFE6E0] text-[#7A1C24] border border-[#EAB1A8]">
            <Globe className="w-5 h-5" />
          </div>
          <h3 className="font-vedic font-black text-stone-900 text-[18px] tracking-wide">
            360° Sidereal Celestial Wheel
          </h3>
        </div>

        {/* Toolbar Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Wheel Mode Switcher */}
          <div className="flex items-end gap-1">
            <button
              type="button"
              onClick={() => setWheelMode('live')}
              className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                wheelMode === 'live'
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                  : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
              }`}
            >
              Live Sky (Gochar)
            </button>
            {natalPlanets.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setWheelMode('natal')}
                  className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    wheelMode === 'natal'
                      ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                      : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                  }`}
                >
                  Birth Wheel (D1)
                </button>
                <button
                  type="button"
                  onClick={() => setWheelMode('dual')}
                  className={`px-2.5 py-1 text-[12.5px] border rounded-t-lg rounded-b-none cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                    wheelMode === 'dual'
                      ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24] font-bold'
                      : 'bg-white border-stone-300 text-stone-700 hover:bg-[#FFF5F3] hover:text-stone-900 font-medium'
                  }`}
                >
                  Dual Overlay
                </button>
              </>
            )}
          </div>

          {/* Layer Visibility Toggles */}
          <div
            className="flex items-center space-x-1"
            style={{ height: '17px' }}
          >
            <button
              type="button"
              onClick={() => setShowAspectLines(!showAspectLines)}
              className={`px-2 py-0.5 rounded border text-[10px] leading-none font-bold flex items-center space-x-1 transition-all cursor-pointer shadow-2xs h-full ${
                showAspectLines
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                  : 'bg-stone-50 border-stone-200 text-stone-500 hover:text-stone-700'
              }`}
              title="Toggle Drishti / Planetary Aspect Geometric Lines"
            >
              <Activity className="w-3 h-3 text-emerald-700" />
              <span className="hidden sm:inline">Drishti</span>
            </button>

            <button
              type="button"
              onClick={() => setShowMotionPaths(!showMotionPaths)}
              className={`px-2 py-0.5 rounded border text-[10px] leading-none font-bold flex items-center space-x-1 transition-all cursor-pointer shadow-2xs h-full ${
                showMotionPaths
                  ? 'bg-[#FFE6E0] border-[#DF8A7E] text-[#7A1C24]'
                  : 'bg-stone-50 border-stone-200 text-stone-500 hover:text-stone-700'
              }`}
              title="Toggle Transit Vectors & Direct/Retrograde Motion"
            >
              <Compass className="w-3 h-3 text-[#9E2A33]" />
              <span className="hidden sm:inline">Motion</span>
            </button>

            <button
              type="button"
              onClick={() => setShowHouseBhavas(!showHouseBhavas)}
              className={`px-2 py-0.5 rounded border text-[10px] leading-none font-bold flex items-center space-x-1 transition-all cursor-pointer shadow-2xs h-full ${
                showHouseBhavas
                  ? 'bg-purple-50 border-purple-400 text-purple-900'
                  : 'bg-stone-50 border-stone-200 text-stone-500 hover:text-stone-700'
              }`}
              title="Toggle 12 House Bhava Radial Cusps from Lagna"
            >
              <Layers className="w-3 h-3 text-purple-700" />
              <span className="hidden sm:inline">Houses</span>
            </button>

            <button
              type="button"
              onClick={() => setShowDegreeTicks(!showDegreeTicks)}
              className={`px-2 py-0.5 rounded border text-[10px] leading-none font-bold flex items-center space-x-1 transition-all cursor-pointer shadow-2xs h-full ${
                showDegreeTicks
                  ? 'bg-sky-50 border-sky-400 text-sky-900'
                  : 'bg-stone-50 border-stone-200 text-stone-500 hover:text-stone-700'
              }`}
              title="Toggle 360° Precision Degree Ticks"
            >
              <span className="font-mono text-[9.5px] font-black text-sky-800">360°</span>
            </button>

            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 rounded border border-stone-300 bg-white hover:bg-stone-100 text-stone-700 cursor-pointer shadow-2xs h-full flex items-center justify-center"
              title={isExpanded ? 'Exit Full Screen' : 'Expand Full Screen View'}
            >
              {isExpanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main Layout: 360° Wheel on Left + Selected Planet (Asc Lagna) Details on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Side: SVG Wheel */}
        <div className="lg:col-span-7 xl:col-span-8 w-full flex flex-col items-center lg:items-start justify-center lg:justify-start relative overflow-hidden py-1">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className={`w-full aspect-square select-none drop-shadow-md ${
              isExpanded ? 'max-w-[960px]' : 'max-w-[780px]'
            }`}
          >
            <defs>
              {/* Radial Gradients */}
              <radialGradient id="centerHubGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFDF5" />
                <stop offset="60%" stopColor="#F9F0DB" />
                <stop offset="100%" stopColor="#EBD7B2" />
              </radialGradient>
              <radialGradient id="innerWheelGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFC" />
                <stop offset="70%" stopColor="#FAF5E8" />
                <stop offset="100%" stopColor="#F3E9D5" />
              </radialGradient>
              <filter id="shadowFilter" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#78350F" floodOpacity="0.2" />
              </filter>
              <filter id="glowGold" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#D96B62" floodOpacity="0.65" />
              </filter>

              <style>{`
                @keyframes pulseAspectLine {
                  0% { opacity: 0.65; }
                  50% { opacity: 1; }
                  100% { opacity: 0.65; }
                }
                @keyframes orbitDashMotion {
                  0% { stroke-dashoffset: 40; }
                  100% { stroke-dashoffset: -40; }
                }
                .pulse-aspect {
                  animation: pulseAspectLine 3s ease-in-out infinite;
                }
                .orbit-dash-path {
                  animation: orbitDashMotion 5s linear infinite;
                }
              `}</style>
            </defs>

            {/* Base Background Circle */}
            <circle cx={center} cy={center} r={rOuterRim} fill="url(#innerWheelGrad)" stroke="#B45309" strokeWidth="2.5" />

            {/* 1. 360° PRECISION DEGREE TICKS RING */}
            {showDegreeTicks && (
              <g id="degreeTicksGroup" opacity="0.9">
                {Array.from({ length: 360 }).map((_, deg) => {
                  const isMajor30 = deg % 30 === 0;
                  const isMajor10 = deg % 10 === 0;
                  const isMajor5 = deg % 5 === 0;

                  const tickInnerR = isMajor30
                    ? rDegreeTicksInner - 6
                    : isMajor10
                    ? rDegreeTicksInner - 2
                    : isMajor5
                    ? rDegreeTicksInner + 2
                    : rDegreeTicksInner + 6;

                  const p1 = degToXY(deg, tickInnerR);
                  const p2 = degToXY(deg, rDegreeTicksOuter);

                  const strokeColor = isMajor30 ? '#B45309' : isMajor10 ? '#D97706' : '#E5C287';
                  const strokeW = isMajor30 ? 2 : isMajor10 ? 1.4 : 0.75;

                  return (
                    <g key={`tick-${deg}`}>
                      <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={strokeColor} strokeWidth={strokeW} />
                      {/* Degree Number Label every 30° */}
                      {isMajor30 && (
                        (() => {
                          const tickRotAngle = deg > 90 && deg < 270 ? deg + 180 : deg;
                          const numPos = degToXY(deg, rDegreeTicksOuter - 7);
                          return (
                            <text
                              x={numPos.x}
                              y={numPos.y}
                              transform={`rotate(${tickRotAngle}, ${numPos.x}, ${numPos.y})`}
                              fill="#92400E"
                              fontSize="10"
                              fontWeight="bold"
                              fontFamily="monospace"
                              textAnchor="middle"
                              dominantBaseline="central"
                            >
                              {deg}°
                            </text>
                          );
                        })()
                      )}
                    </g>
                  );
                })}
              </g>
            )}

            {/* 2. OUTER RING: 27 NAKSHATRAS (13°20' = 13.333° each) */}
            {showNakshatras && NAKSHATRAS.map((nak, idx) => {
              const startAngle = idx * 13.333333;
              const endAngle = (idx + 1) * 13.333333;
              const midAngle = startAngle + 6.666666;
              const isHovered = hoveredNakshatra === idx + 1;
              const nakNumber = idx + 1;

              const arcPath = describeArc(startAngle, endAngle, rNakshatraInner, rNakshatraOuter);
              const labelPos = degToXY(midAngle, (rNakshatraOuter + rNakshatraInner) / 2);
              const numPos = degToXY(startAngle + 3.2, rNakshatraOuter - 7);

              // Calculate tangential text rotation so labels remain upright & readable
              const rotAngle = midAngle > 90 && midAngle < 270 ? midAngle + 180 : midAngle;

              return (
                <g
                  key={nak.name}
                  onMouseEnter={() => setHoveredNakshatra(nakNumber)}
                  onMouseLeave={() => setHoveredNakshatra(null)}
                  className="cursor-pointer"
                >
                  <path
                    d={arcPath}
                    fill={isHovered ? '#FFE6E0' : idx % 2 === 0 ? '#FAF4E8' : '#F4ECE0'}
                    stroke="#D97706"
                    strokeWidth="0.8"
                    opacity={isHovered ? 1 : 0.95}
                    className="transition-colors"
                  />

                  {/* Nakshatra Sector Radial Boundary Line */}
                  {(() => {
                    const lStart = degToXY(startAngle, rNakshatraInner);
                    const lEnd = degToXY(startAngle, rNakshatraOuter);
                    return <line x1={lStart.x} y1={lStart.y} x2={lEnd.x} y2={lEnd.y} stroke="#B45309" strokeWidth="1" opacity="0.6" />;
                  })()}

                  {/* Nakshatra Number Badge */}
                  <circle cx={numPos.x} cy={numPos.y} r="7" fill="#FFF1EE" stroke="#D46B62" strokeWidth="0.9" />
                  <text
                    x={numPos.x}
                    y={numPos.y}
                    fill="#7A1C24"
                    fontSize="8.5"
                    fontWeight="bold"
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {nakNumber}
                  </text>

                  {/* Nakshatra Name Label */}
                  <text
                    x={labelPos.x}
                    y={labelPos.y}
                    fill={isHovered ? '#78350F' : '#451A03'}
                    fontSize="10.5"
                    fontWeight="bold"
                    textAnchor="middle"
                    dominantBaseline="central"
                    transform={`rotate(${rotAngle}, ${labelPos.x}, ${labelPos.y})`}
                    className="pointer-events-none select-none"
                  >
                    {nak.name.length > 11 ? `${nak.name.slice(0, 10)}.` : nak.name}
                  </text>
                </g>
              );
            })}

            {/* Concentric Boundary Circle: Nakshatra Inner / Rasi Outer */}
            <circle cx={center} cy={center} r={rNakshatraInner} fill="none" stroke="#B45309" strokeWidth="1.8" />

            {/* 3. MIDDLE RING: 12 SIDEREAL RASIS (30° each) */}
            {VEDIC_RASIS.map((rasi, idx) => {
              const startAngle = idx * 30;
              const endAngle = (idx + 1) * 30;
              const midAngle = startAngle + 15;
              const isLagna = lagnaRasi === rasi.number;
              const isHovered = hoveredRasi === rasi.number;

              const elemStyle = RASI_ELEMENT_STYLES[rasi.element] || RASI_ELEMENT_STYLES['Agni (Fire)'];
              const arcPath = describeArc(startAngle, endAngle, rRasiInner, rRasiOuter);

              // Calculate tangential text rotation so labels remain upright & readable, identical to Nakshatras
              const rotAngle = midAngle > 90 && midAngle < 270 ? midAngle + 180 : midAngle;
              const centerPos = degToXY(midAngle, (rRasiOuter + rRasiInner) / 2);
              const numPos = degToXY(startAngle + 3.8, rRasiOuter - 8);

              return (
                <g
                  key={rasi.number}
                  onMouseEnter={() => setHoveredRasi(rasi.number)}
                  onMouseLeave={() => setHoveredRasi(null)}
                  className="cursor-pointer"
                >
                  <path
                    d={arcPath}
                    fill={isLagna ? '#FFE6E0' : isHovered ? '#FFF1EE' : elemStyle.bg}
                    stroke={isLagna ? '#D46B62' : elemStyle.border}
                    strokeWidth={isLagna ? 2.5 : 1.2}
                    className="transition-colors"
                  />

                  {/* Rasi Boundary Line */}
                  {(() => {
                    const lStart = degToXY(startAngle, rRasiInner);
                    const lEnd = degToXY(startAngle, rRasiOuter);
                    return <line x1={lStart.x} y1={lStart.y} x2={lEnd.x} y2={lEnd.y} stroke="#B45309" strokeWidth="2" opacity="0.85" />;
                  })()}

                  {/* Rasi Number Badge (Matching Nakshatra Number Badge) */}
                  <circle cx={numPos.x} cy={numPos.y} r="7" fill="#FFF1EE" stroke="#D46B62" strokeWidth="0.9" />
                  <text
                    x={numPos.x}
                    y={numPos.y}
                    fill="#7A1C24"
                    fontSize="8.5"
                    fontWeight="bold"
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {rasi.number}
                  </text>

                  {/* Group with Tangential Rotation: Rasi Name & Degree Span */}
                  <g transform={`translate(${centerPos.x}, ${centerPos.y}) rotate(${rotAngle})`}>
                    {/* Lagna / Ascendant Banner Badge */}
                    {isLagna && (
                      <g transform="translate(0, -20)">
                        <rect x="-18" y="-6.5" width="36" height="13" rx="3" fill="#C4554D" stroke="#FFF1EE" strokeWidth="1" />
                        <text fill="#FFFFFF" fontSize="8.5" fontWeight="black" textAnchor="middle" dominantBaseline="central">
                          LAGNA
                        </text>
                      </g>
                    )}

                    {/* Vedic Rashi Sanskrit Name */}
                    <text
                      x={0}
                      y={isLagna ? -4 : -5}
                      fill={isLagna ? '#7A1C24' : elemStyle.text}
                      fontSize="14"
                      fontWeight="900"
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="pointer-events-none select-none tracking-wide"
                    >
                      {rasi.sanskritName}
                    </text>

                    {/* Degree Span Label (Moving with Rashi tangentially) */}
                    <text
                      x={0}
                      y={isLagna ? 11 : 10}
                      fill="#92400E"
                      fontSize="9.5"
                      fontFamily="monospace"
                      fontWeight="bold"
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="pointer-events-none select-none opacity-85"
                    >
                      {idx * 30}° - {(idx + 1) * 30}°
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Concentric Boundary Circle: Rasi Inner / House Cusps Outer */}
            <circle cx={center} cy={center} r={rRasiInner} fill="none" stroke="#B45309" strokeWidth="2.5" />

            {/* 4. 12 HOUSE / BHAVA RADIAL CUSPS & LABELS FROM LAGNA */}
            {showHouseBhavas && Array.from({ length: 12 }).map((_, hIdx) => {
              const houseNum = hIdx + 1;
              const houseAngle = (lagnaDegree + hIdx * 30) % 360;
              const midHouseAngle = (houseAngle + 15) % 360;

              const cuspStart = degToXY(houseAngle, rCenterHub + 4);
              const cuspEnd = degToXY(houseAngle, rRasiInner);

              const isKendra = [1, 4, 7, 10].includes(houseNum);
              const isTrikona = [5, 9].includes(houseNum);

              const labelPos = degToXY(midHouseAngle, 203);

              return (
                <g key={`house-${houseNum}`}>
                  {/* House Cusp Divider Line */}
                  <line
                    x1={cuspStart.x}
                    y1={cuspStart.y}
                    x2={cuspEnd.x}
                    y2={cuspEnd.y}
                    stroke={isKendra ? '#DC2626' : isTrikona ? '#059669' : '#D97706'}
                    strokeWidth={isKendra ? '1.8' : '1'}
                    strokeDasharray={isKendra ? 'none' : '4 3'}
                    opacity="0.55"
                  />

                  {/* Centered House Number Pill (dedicated outer ring clear of planets) */}
                  <g transform={`translate(${labelPos.x}, ${labelPos.y})`}>
                    <rect
                      x="-13"
                      y="-8.5"
                      width="26"
                      height="17"
                      rx="4"
                      fill="#FFFDF7"
                      stroke={isKendra ? '#FCA5A5' : isTrikona ? '#6EE7B7' : '#FCD34D'}
                      strokeWidth="1"
                    />
                    <text
                      fill={isKendra ? '#991B1B' : isTrikona ? '#065F46' : '#92400E'}
                      fontSize="10.5"
                      fontWeight="800"
                      textAnchor="middle"
                      dominantBaseline="central"
                      className="select-none"
                    >
                      H{houseNum}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* 5. PLANETARY DRISHTI / ASPECT GEOMETRIC CHORDS */}
            {showAspectLines && (
              <g id="aspectLinesGroup">
                <defs>
                  <marker id="arrowhead" markerWidth="6" markerHeight="4" refX="5" refY="2" orient="auto">
                    <polygon points="0 0, 6 2, 0 4" fill="currentColor" />
                  </marker>
                </defs>
                {activePlanetsList.map((p1, idx1) => {
                  return activePlanetsList.slice(idx1 + 1).map((p2) => {
                    const deg1 = p1.totalDeg || 0;
                    const deg2 = p2.totalDeg || 0;
                    const diff = Math.abs(deg1 - deg2) % 360;
                    const angleDiff = diff > 180 ? 360 - diff : diff;

                    let aspectColor = '';
                    // Based on Vedic principles for benefic/malefic/neutral
                    // Here simplified for demonstration as requested
                    if (Math.abs(angleDiff - 180) <= 6) {
                      aspectColor = '#ef4444'; // Bad (Red)
                    } else if (Math.abs(angleDiff - 120) <= 6) {
                      aspectColor = '#22c55e'; // Good (Green)
                    } else if (Math.abs(angleDiff - 90) <= 6) {
                      aspectColor = '#f59e0b'; // Neutral (Beige/Gold)
                    } else if (Math.abs(angleDiff - 60) <= 5) {
                      aspectColor = '#22c55e'; // Good (Green)
                    }

                    if (!aspectColor) return null;

                    const isHighlight =
                      selectedGraha === p1.name ||
                      selectedGraha === p2.name ||
                      hoveredPlanet === p1.name ||
                      hoveredPlanet === p2.name;

                    const lineOpacity = isHighlight ? 1 : selectedGraha ? 0.2 : 0.65;
                    const strokeWidth = isHighlight ? 2.5 : 1.3;

                    const pos1 = degToXY(deg1, rPlanetBase - 15);
                    const pos2 = degToXY(deg2, rPlanetBase - 15);

                    return (
                      <g key={`${p1.name}-${p2.name}-aspect`} color={aspectColor}>
                        <line
                          x1={pos1.x}
                          y1={pos1.y}
                          x2={pos2.x}
                          y2={pos2.y}
                          stroke={aspectColor}
                          strokeWidth={strokeWidth}
                          strokeDasharray={angleDiff === 180 ? 'none' : '4 4'}
                          opacity={lineOpacity}
                          markerEnd="url(#arrowhead)"
                          className={isHighlight ? 'pulse-aspect' : ''}
                        />
                      </g>
                    );
                  });
                })}
              </g>
            )}

            {/* 6. ANIMATED PLANETARY MOTION VECTORS (→ Direct or ← Retrograde) */}
            {showMotionPaths && positionedPlanets.map((p) => {
              const deg = p.displayDeg;
              const colors = getGrahaColor(p.name);
              const trailSpan = 16;
              const startDeg = p.isRetrograde ? deg : deg - trailSpan;
              const endDeg = p.isRetrograde ? deg + trailSpan : deg;
              const pathArc = describeArc(startDeg, endDeg, p.displayRadius - 10, p.displayRadius + 10);

              const aheadDeg = p.isRetrograde ? deg - 6 : deg + 6;
              const vectorPos = degToXY(aheadDeg, p.displayRadius);
              const isSelected = selectedGraha === p.name || hoveredPlanet === p.name;

              return (
                <g key={`motion-${p.name}`}>
                  <path
                    d={pathArc}
                    fill="none"
                    stroke={p.isRetrograde ? '#DC2626' : colors.line}
                    strokeWidth={isSelected ? '2.5' : '1.4'}
                    strokeDasharray="4 4"
                    opacity={isSelected ? 0.9 : 0.6}
                    className="orbit-dash-path pointer-events-none"
                  />
                  <circle
                    cx={vectorPos.x}
                    cy={vectorPos.y}
                    r={isSelected ? 4 : 2.8}
                    fill={p.isRetrograde ? '#DC2626' : colors.line}
                    stroke="#FFFBF0"
                    strokeWidth="1.2"
                    className="pointer-events-none"
                  />
                </g>
              );
            })}

            {/* 7. DUAL OVERLAY LIVE TRANSITS TRACK (OUTER RING) */}
            {wheelMode === 'dual' && positionedDualTransits.map((p) => {
              const trueDeg = p.trueDeg;
              const pos = degToXY(p.displayDeg, p.displayRadius);
              const colors = getGrahaColor(p.name);
              const isSelected = selectedGraha === p.name || hoveredPlanet === p.name;

              return (
                <g
                  key={`dual-live-${p.name}`}
                  onClick={() => setSelectedGraha(p.name as any)}
                  onMouseEnter={() => setHoveredPlanet(p.name)}
                  onMouseLeave={() => setHoveredPlanet(null)}
                  className="cursor-pointer"
                >
                  {/* Leader line from transit planet to its exact degree on rasi inner edge */}
                  {(() => {
                    const rimPos = degToXY(trueDeg, rRasiInner);
                    return <line x1={pos.x} y1={pos.y} x2={rimPos.x} y2={rimPos.y} stroke={colors.line} strokeWidth="1" strokeDasharray="2 2" opacity="0.6" />;
                  })()}

                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={isSelected ? 16 : 13.5}
                    fill="#FFFFFF"
                    stroke={colors.line}
                    strokeWidth={isSelected ? 3 : 2}
                    filter="url(#shadowFilter)"
                  />
                  <text
                    x={pos.x}
                    y={pos.y}
                    fill={colors.ring}
                    fontSize={isSelected ? '12.5' : '11'}
                    fontWeight="black"
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {p.symbol}
                  </text>
                  {/* Transit Pill Tag */}
                  <g transform={`translate(${pos.x + 11}, ${pos.y - 11})`}>
                    <rect x="-7" y="-6" width="14" height="12" rx="3" fill="#0284C7" stroke="#FFFFFF" strokeWidth="0.75" />
                    <text fill="#FFFFFF" fontSize="8" fontWeight="bold" textAnchor="middle" dominantBaseline="central">
                      G
                    </text>
                  </g>
                </g>
              );
            })}

            {/* 8. PRIMARY PLANETARY NODES WITH LEADER LINES & DEGREE LABELS */}
            {positionedPlanets.map((p) => {
              const trueDeg = p.trueDeg;
              const nodePos = degToXY(p.displayDeg, p.displayRadius);
              const pointerPos = degToXY(trueDeg, rRasiInner);
              const colors = getGrahaColor(p.name);
              const isSelected = selectedGraha === p.name || (!selectedGraha && p.name === 'Surya');
              const isHovered = hoveredPlanet === p.name;

              const nodeRadius = isSelected ? 17.5 : isHovered ? 16 : 14.5;

              return (
                <g
                  key={`primary-${p.name}`}
                  onClick={() => setSelectedGraha(p.name as any)}
                  onMouseEnter={() => setHoveredPlanet(p.name)}
                  onMouseLeave={() => setHoveredPlanet(null)}
                  className="cursor-pointer"
                >
                  {/* Leader line connecting planet circle to its exact degree on Rasi inner ring */}
                  <line
                    x1={nodePos.x}
                    y1={nodePos.y}
                    x2={pointerPos.x}
                    y2={pointerPos.y}
                    stroke={colors.line}
                    strokeWidth={isSelected ? 2.5 : 1.2}
                    strokeDasharray={p.clusterSize > 1 ? '3 2' : 'none'}
                    opacity={isSelected ? 1 : 0.75}
                  />

                  {/* Little exact point pip on the rim */}
                  <circle cx={pointerPos.x} cy={pointerPos.y} r={isSelected ? 3 : 2} fill={colors.line} />

                  {/* Planet Node Circle */}
                  <circle
                    cx={nodePos.x}
                    cy={nodePos.y}
                    r={nodeRadius}
                    fill={colors.bg}
                    stroke={isSelected ? '#7A1C24' : '#FFFFFF'}
                    strokeWidth={isSelected ? 3 : 2}
                    filter={isSelected ? 'url(#glowGold)' : 'url(#shadowFilter)'}
                    className="transition-all"
                  />

                  {/* Vedic Symbol */}
                  <text
                    x={nodePos.x}
                    y={nodePos.y}
                    fill={colors.text}
                    fontSize={isSelected ? '14.5' : '12.5'}
                    fontWeight="900"
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {p.symbol}
                  </text>

                  {/* Motion Direction Badge: → (Direct) or ← (Retrograde / Vakri) */}
                  <g transform={`translate(${nodePos.x + 13}, ${nodePos.y - 13})`}>
                    <circle
                      r="8.5"
                      fill={p.isRetrograde ? '#FEE2E2' : '#FFF1EE'}
                      stroke={p.isRetrograde ? '#DC2626' : '#D46B62'}
                      strokeWidth="1.2"
                    />
                    <text
                      fill={p.isRetrograde ? '#DC2626' : '#7A1C24'}
                      fontSize="10"
                      fontWeight="black"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {p.isRetrograde ? '←' : '→'}
                    </text>
                  </g>

                  {/* Planet Degree Tag underneath */}
                  <g transform={`translate(${nodePos.x}, ${nodePos.y + nodeRadius + 9})`}>
                    <rect
                      x="-21"
                      y="-7.5"
                      width="42"
                      height="15"
                      rx="3.5"
                      fill={isSelected ? '#C4554D' : '#FFFFFF'}
                      stroke={isSelected ? '#7A1C24' : '#E5D6BD'}
                      strokeWidth="1"
                    />
                    <text
                      fill={isSelected ? '#FFFFFF' : '#451A03'}
                      fontSize="9.5"
                      fontWeight="bold"
                      fontFamily="monospace"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {formatDegMin(p.degree, p.minute)}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* 9. CENTER MANDALA HUB */}
            <circle cx={center} cy={center} r={rCenterHub} fill="url(#centerHubGrad)" stroke="#B45309" strokeWidth="2.5" />
            <circle cx={center} cy={center} r={rCenterHub - 6} fill="none" stroke="#D97706" strokeWidth="1" strokeDasharray="3 2" />

            {/* Sacred Vedic Emblem in Hub */}
            <text x={center} y={center - 20} fill="#B45309" fontSize="19" fontWeight="bold" textAnchor="middle">
              ॐ
            </text>
            <text x={center} y={center - 2} fill="#78350F" fontSize="13.5" fontWeight="900" textAnchor="middle">
              ASTROV
            </text>
            <text x={center} y={center + 14} fill="#92400E" fontSize="10" fontWeight="black" textAnchor="middle">
              360° WHEEL
            </text>
            <text x={center} y={center + 28} fill="#B45309" fontSize="9.5" fontFamily="monospace" fontWeight="bold" textAnchor="middle">
              {wheelMode === 'natal' ? 'NATAL D1' : wheelMode === 'dual' ? 'DUAL SKY' : 'GOCHAR'}
            </text>
          </svg>

        </div>

        {/* Right Side: Selected Planet (Asc Lagna) & Aspects */}
        <div className="lg:col-span-5 xl:col-span-4 w-full space-y-3">
          {activeDetailPlanet ? (() => {
            const houseNum =
              activeDetailPlanet.house ||
              Math.floor((activeDetailPlanet.rasiNumber - lagnaRasi + 12) % 12) + 1;
            const dirInfo = getPlanetDirectionInfo(activeDetailPlanet.name);
            const rasiDir = getRasiDirection(activeDetailPlanet.rasiNumber);

            return (
              <div className="space-y-3">
                <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
                  <table className="w-full text-left text-[13px] border-collapse">
                    <thead>
                      <tr className="bg-stone-50 border-b border-stone-200">
                        <th colSpan={2} className="px-3.5 py-2.5 font-vedic font-black text-stone-900 text-[15px]">
                          {activeDetailPlanet.symbol} {activeDetailPlanet.name} ({activeDetailPlanet.englishName})
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 text-stone-800">
                      <tr>
                        <td className="px-3.5 py-2 font-semibold text-stone-500 w-2/5">Motion</td>
                        <td className="px-3.5 py-2 font-bold">
                          <span className={activeDetailPlanet.isRetrograde ? 'text-rose-700' : 'text-emerald-700'}>
                            {activeDetailPlanet.isRetrograde ? '← Retrograde (Vakri)' : '→ Direct'}
                          </span>
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2 font-semibold text-stone-500">Sign &amp; Degree</td>
                        <td className="px-3.5 py-2 font-bold">
                          {activeDetailPlanet.rasiName} — {activeDetailPlanet.degree}°{String(activeDetailPlanet.minute).padStart(2, '0')}&apos;
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2 font-semibold text-stone-500">360° Longitude</td>
                        <td className="px-3.5 py-2 font-mono font-semibold">
                          {Math.round((activeDetailPlanet.totalDeg || 0) * 100) / 100}°
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2 font-semibold text-stone-500">House (Bhava)</td>
                        <td className="px-3.5 py-2 font-bold">House {houseNum}</td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2 font-semibold text-stone-500">Dignity</td>
                        <td className="px-3.5 py-2 font-semibold">{activeDetailPlanet.dignity || '—'}</td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2 font-semibold text-stone-500">Nakshatra</td>
                        <td className="px-3.5 py-2 font-semibold">
                          {activeDetailPlanet.nakshatra} (Pada {activeDetailPlanet.pada})
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2 font-semibold text-stone-500">Star / Sub-Lord</td>
                        <td className="px-3.5 py-2">
                          {activeDetailPlanet.nakshatraLord || '—'} / {activeDetailPlanet.subLord || '—'}
                        </td>
                      </tr>
                      <tr>
                        <td className="px-3.5 py-2 font-semibold text-stone-500">Direction</td>
                        <td className="px-3.5 py-2">
                          {rasiDir.direction} (Digbala: H{dirInfo.digbalaHouse})
                        </td>
                      </tr>
                      {activeFixedStar && (
                        <tr>
                          <td className="px-3.5 py-2 font-semibold text-stone-500">Fixed Star</td>
                          <td className="px-3.5 py-2">
                            {activeFixedStar.fixedStar} ({activeFixedStar.constellation})
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {planetAspects.length > 0 && (
                  <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
                    <table className="w-full text-left text-[13px] border-collapse">
                      <thead>
                        <tr className="bg-stone-50 border-b border-stone-200 text-stone-700 font-bold">
                          <th className="px-3.5 py-2">Aspect Target</th>
                          <th className="px-3.5 py-2">Aspect</th>
                          <th className="px-3.5 py-2 text-right">Angle</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 text-stone-800">
                        {planetAspects.map((asp, idx) => (
                          <tr key={idx}>
                            <td className="px-3.5 py-2 font-bold">{asp.targetName}</td>
                            <td className="px-3.5 py-2 font-semibold" style={{ color: asp.color }}>
                              {asp.type}
                            </td>
                            <td className="px-3.5 py-2 text-right font-mono">{asp.exactDiff}°</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })() : (
            <div className="py-12 text-center text-stone-500 text-[13px] rounded-xl border border-stone-200 bg-stone-50/50">
              Select a planet on the wheel or table below.
            </div>
          )}
        </div>
      </div>

      {/* All Planets Positions Table */}
      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="w-full text-left text-[13px] border-collapse">
          <thead>
            <tr className="bg-stone-50 border-b border-stone-200 text-stone-700 font-bold">
              <th className="px-3.5 py-2.5">Planet</th>
              <th className="px-3.5 py-2.5">Sign</th>
              <th className="px-3.5 py-2.5">Degree</th>
              <th className="px-3.5 py-2.5">House</th>
              <th className="px-3.5 py-2.5">Nakshatra (Pada)</th>
              <th className="px-3.5 py-2.5">Dignity</th>
              <th className="px-3.5 py-2.5">Motion</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100 text-stone-800">
            {activePlanetsList.map((p) => {
              const isSelected = activeDetailPlanet?.name === p.name;
              const hNum = p.house || Math.floor((p.rasiNumber - lagnaRasi + 12) % 12) + 1;
              return (
                <tr
                  key={p.name}
                  onClick={() => setSelectedGraha(p.name as any)}
                  className={`cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#FFF1EE] font-semibold' : 'hover:bg-[#FFF8F6]'
                  }`}
                >
                  <td className="px-3.5 py-2 font-bold whitespace-nowrap">
                    {p.symbol} {p.name}
                  </td>
                  <td className="px-3.5 py-2">{p.rasiName}</td>
                  <td className="px-3.5 py-2 font-mono">{formatDegMin(p.degree, p.minute)}</td>
                  <td className="px-3.5 py-2">H{hNum}</td>
                  <td className="px-3.5 py-2">{p.nakshatra} (P{p.pada})</td>
                  <td className="px-3.5 py-2">{p.dignity || '—'}</td>
                  <td className={`px-3.5 py-2 font-semibold ${p.isRetrograde ? 'text-rose-700' : 'text-emerald-700'}`}>
                    {p.isRetrograde ? '← Retrograde' : '→ Direct'}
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

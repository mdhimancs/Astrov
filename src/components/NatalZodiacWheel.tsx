import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { PlanetPosition, HouseInfo, GrahaName } from '../types';
import { VEDIC_RASIS } from '../data';

interface NatalZodiacWheelProps {
  planets: PlanetPosition[];
  houses: HouseInfo[];
  lagnaRasi: number;
}

const PLANET_STYLES: Record<
  GrahaName,
  { bg: string; border: string; text: string }
> = {
  Lagna: { bg: '#854d0e', border: '#ca8a04', text: '#ffffff' },
  Surya: { bg: '#b45309', border: '#f59e0b', text: '#ffffff' },
  Chandra: { bg: '#0369a1', border: '#38bdf8', text: '#ffffff' },
  Mangal: { bg: '#b91c1c', border: '#f87171', text: '#ffffff' },
  Budha: { bg: '#047857', border: '#34d399', text: '#ffffff' },
  Guru: { bg: '#d97706', border: '#fbbf24', text: '#ffffff' },
  Shukra: { bg: '#db2777', border: '#f472b6', text: '#ffffff' },
  Shani: { bg: '#475569', border: '#94a3b8', text: '#ffffff' },
  Rahu: { bg: '#581c87', border: '#a855f7', text: '#ffffff' },
  Ketu: { bg: '#4c1d95', border: '#c084fc', text: '#ffffff' },
};

const ZODIAC_SYMBOLS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

export const NatalZodiacWheel: React.FC<NatalZodiacWheelProps> = ({
  planets,
  lagnaRasi,
}) => {
  const [selectedPlanetName, setSelectedPlanetName] = useState<string | null>(null);
  const [hoveredSignIndex, setHoveredSignIndex] = useState<number | null>(null);

  const size = 720;
  const center = size / 2;
  const outerRadius = 320;
  const signRingInner = 256;
  const houseRingInner = 202;
  const innerHubRadius = 74;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const getCoordinates = (totalDeg: number, r: number) => {
    const rad = toRad(totalDeg - 90);
    return {
      x: center + r * Math.cos(rad),
      y: center + r * Math.sin(rad),
    };
  };

  const planetsWithOffset = useMemo(() => {
    const signBuckets: Record<number, PlanetPosition[]> = {};
    planets.forEach((p) => {
      if (!signBuckets[p.rasiNumber]) signBuckets[p.rasiNumber] = [];
      signBuckets[p.rasiNumber].push(p);
    });

    return planets.map((p) => {
      const sameSignList = signBuckets[p.rasiNumber] || [p];
      const idx = sameSignList.findIndex((item) => item.name === p.name);
      const count = sameSignList.length;
      const minR = innerHubRadius + 26;
      const maxR = houseRingInner - 22;
      const displayRadius =
        count > 1 ? minR + ((maxR - minR) / (count + 1)) * (idx + 1) : (minR + maxR) / 2;
      const totalDeg =
        p.totalDeg !== undefined
          ? p.totalDeg
          : (p.rasiNumber - 1) * 30 + (p.degree || 0) + (p.minute || 0) / 60;

      return { ...p, totalDeg, displayRadius };
    });
  }, [planets]);

  const lagnaDegree = (lagnaRasi - 1) * 30;
  const lagnaInfo = VEDIC_RASIS[lagnaRasi - 1] || VEDIC_RASIS[0];

  return (
    <div className="w-full max-w-6xl bg-white rounded-xl border border-stone-200 p-4 space-y-4">
      {/* Minimal 1-Line Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
        <h2 className="font-vedic font-bold text-stone-900">
          Natal Zodiac Wheel
        </h2>
        <span className="text-stone-600 text-[12.5px]">
          Lagna: <strong className="text-[#9E2A33]">{lagnaInfo.sanskritName} ({lagnaInfo.englishName})</strong>
        </span>
      </div>

      {/* Wheel + Clean Planets Table */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-center">
        <div className="xl:col-span-7 flex justify-center overflow-x-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45 }}
            className="w-full max-w-[660px]"
          >
            <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-auto select-none">
              <defs>
                <radialGradient id="hubGradient" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFF1EE" />
                  <stop offset="100%" stopColor="#F1A79E" />
                </radialGradient>
              </defs>

              <circle cx={center} cy={center} r={outerRadius + 6} fill="#fafaf9" stroke="#e7e5e4" strokeWidth="1.5" />
              <circle cx={center} cy={center} r={outerRadius} fill="#ffffff" stroke="#d6d3d1" strokeWidth="2" />
              <circle cx={center} cy={center} r={signRingInner} fill="#faf8f5" stroke="#e7e5e4" strokeWidth="1.5" />
              <circle cx={center} cy={center} r={houseRingInner} fill="#ffffff" stroke="#e7e5e4" strokeWidth="1.5" />

              {[...Array(12)].map((_, i) => {
                const startAngle = i * 30;
                const endAngle = (i + 1) * 30;
                const midAngle = startAngle + 15;
                const p1 = getCoordinates(startAngle, outerRadius);
                const p2 = getCoordinates(endAngle, outerRadius);
                const p3 = getCoordinates(endAngle, signRingInner);
                const p4 = getCoordinates(startAngle, signRingInner);
                const arcPath = `M ${p1.x} ${p1.y} A ${outerRadius} ${outerRadius} 0 0 1 ${p2.x} ${p2.y} L ${p3.x} ${p3.y} A ${signRingInner} ${signRingInner} 0 0 0 ${p4.x} ${p4.y} Z`;
                const midPos = getCoordinates(midAngle, (outerRadius + signRingInner) / 2);
                const dividerEnd = getCoordinates(startAngle, innerHubRadius);
                const rasiData = VEDIC_RASIS[i];
                const isLagna = lagnaRasi === i + 1;
                const isHovered = hoveredSignIndex === i;

                return (
                  <g
                    key={i}
                    onMouseEnter={() => setHoveredSignIndex(i)}
                    onMouseLeave={() => setHoveredSignIndex(null)}
                  >
                    <path
                      d={arcPath}
                      fill={isLagna ? '#FFE6E0' : isHovered ? '#FFF1EE' : i % 2 === 0 ? '#fcfbf7' : '#f5f3ef'}
                      stroke="#e7e5e4"
                      strokeWidth="1"
                    />
                    <line
                      x1={p1.x}
                      y1={p1.y}
                      x2={dividerEnd.x}
                      y2={dividerEnd.y}
                      stroke="#d6d3d1"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                    <text x={midPos.x} y={midPos.y - 4} textAnchor="middle" dominantBaseline="central" fontSize="15" fontWeight="700" fill="#1c1917">
                      {ZODIAC_SYMBOLS[i]} {rasiData.sanskritName}
                    </text>
                    <text x={midPos.x} y={midPos.y + 13} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="600" fill="#57534e">
                      {rasiData.englishName.slice(0, 3)} · {i * 30}°
                    </text>
                  </g>
                );
              })}

              {[...Array(12)].map((_, i) => {
                const houseNumber = i + 1;
                const signNumber = ((lagnaRasi - 1 + i) % 12) + 1;
                const pos = getCoordinates((signNumber - 1) * 30 + 15, (signRingInner + houseRingInner) / 2);
                return (
                  <g key={`h-${i}`}>
                    <circle cx={pos.x} cy={pos.y} r="12" fill={houseNumber === 1 ? '#C4554D' : '#f1f5f9'} stroke={houseNumber === 1 ? '#9E2A33' : '#cbd5e1'} strokeWidth="1" />
                    <text x={pos.x} y={pos.y + 1} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="700" fill={houseNumber === 1 ? '#ffffff' : '#334155'}>
                      H{houseNumber}
                    </text>
                  </g>
                );
              })}

              {(() => {
                const c1 = getCoordinates(lagnaDegree, outerRadius + 6);
                const c2 = getCoordinates(lagnaDegree, innerHubRadius);
                return <line x1={c1.x} y1={c1.y} x2={c2.x} y2={c2.y} stroke="#C4554D" strokeWidth="2.5" />;
              })()}

              <circle cx={center} cy={center} r={innerHubRadius} fill="url(#hubGradient)" stroke="#C4554D" strokeWidth="2" />
              <text x={center} y={center - 6} textAnchor="middle" dominantBaseline="central" fontSize="28" fontWeight="700" fill="#7A1C24">
                ॐ
              </text>
              <text x={center} y={center + 18} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="700" fill="#7A1C24">
                Bhachakra
              </text>

              {planetsWithOffset.map((p) => {
                const style = PLANET_STYLES[p.name] || PLANET_STYLES.Lagna;
                const coords = getCoordinates(p.totalDeg, p.displayRadius);
                const rim = getCoordinates(p.totalDeg, houseRingInner);
                const isSelected = selectedPlanetName === p.name;

                return (
                  <g
                    key={p.name}
                    onClick={() => setSelectedPlanetName(isSelected ? null : p.name)}
                    className="cursor-pointer"
                  >
                    <line x1={coords.x} y1={coords.y} x2={rim.x} y2={rim.y} stroke={style.border} strokeWidth="1" strokeDasharray="2 2" opacity={isSelected ? 0.9 : 0.4} />
                    <circle
                      cx={coords.x}
                      cy={coords.y}
                      r={isSelected ? 17 : 14}
                      fill={style.bg}
                      stroke={isSelected ? '#1c1917' : style.border}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    <text x={coords.x} y={coords.y + 0.5} textAnchor="middle" dominantBaseline="central" fontSize={isSelected ? '11.5' : '10.5'} fontWeight="700" fill={style.text}>
                      {p.symbol || p.name.slice(0, 2)}
                    </text>
                    {p.isRetrograde && (
                      <g transform={`translate(${coords.x + 8}, ${coords.y - 11})`}>
                        <circle cx="3" cy="3" r="5" fill="#9333ea" stroke="#ffffff" strokeWidth="1" />
                        <text x="3" y="3.5" textAnchor="middle" dominantBaseline="central" fontSize="7" fontWeight="700" fill="#ffffff">
                          R
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </svg>
          </motion.div>
        </div>

        {/* Single Clean Clickable Planets Table */}
        <div className="xl:col-span-5 overflow-x-auto rounded-lg border border-stone-200">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#FAF8F5] border-b border-stone-200">
              <tr>
                <th className="px-3 py-2">Planet</th>
                <th className="px-3 py-2">Sign</th>
                <th className="px-3 py-2">House</th>
                <th className="px-3 py-2 text-right">Degree</th>
                <th className="px-3 py-2">Nakshatra</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {planets.map((p) => {
                const style = PLANET_STYLES[p.name] || PLANET_STYLES.Lagna;
                const isSelected = selectedPlanetName === p.name;
                return (
                  <tr
                    key={p.name}
                    onClick={() => setSelectedPlanetName(isSelected ? null : p.name)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-[#FFF1EE]' : 'hover:bg-[#FFF8F6]'
                    }`}
                  >
                    <td className="px-3 py-2.5 font-semibold text-stone-900 whitespace-nowrap">
                      <span className="inline-flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: style.bg }} />
                        <span>
                          {p.name}
                          {p.isRetrograde ? ' (R)' : ''}
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-stone-700 whitespace-nowrap">{p.rasiName}</td>
                    <td className="px-3 py-2.5 font-medium text-stone-800 whitespace-nowrap">H{p.house}</td>
                    <td className="px-3 py-2.5 text-right text-stone-700 whitespace-nowrap">
                      {p.degree}° {p.minute}&apos;
                    </td>
                    <td className="px-3 py-2.5 text-stone-700 whitespace-nowrap">
                      {p.nakshatra ? `${p.nakshatra} (P${p.pada})` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

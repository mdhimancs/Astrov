import React from 'react';
import { HouseInfo, PlanetPosition } from '../types';
import { VEDIC_RASIS } from '../data';

interface NorthIndianChartProps {
  houses: HouseInfo[];
  title?: string;
  subtitle?: string;
  isTransit?: boolean;
  showTransitsTogether?: boolean;
  onSelectHouse?: (house: HouseInfo) => void;
  selectedHouseNumber?: number;
}

export function NorthIndianChart({
  houses,
  title = 'Lagna Kundali (Birth Chart)',
  subtitle = 'North Indian Vedic Diamond Layout',
  isTransit = false,
  showTransitsTogether = false,
  onSelectHouse,
  selectedHouseNumber,
}: NorthIndianChartProps) {
  // SVG Dimensions
  const size = 500;
  const half = size / 2;
  const qtr = size / 4;
  const threeQtr = size * 0.75;

  // House polygon coordinates in standard North Indian Kundali:
  // House 1 (Top Center Diamond / Tanu Bhava)
  // House 2 (Top Left Triangle)
  // House 3 (Left Top Triangle)
  // House 4 (Left Center Diamond / Sukha Bhava)
  // House 5 (Left Bottom Triangle)
  // House 6 (Bottom Left Triangle)
  // House 7 (Bottom Center Diamond / Kalatra Bhava)
  // House 8 (Bottom Right Triangle)
  // House 9 (Right Bottom Triangle)
  // House 10 (Right Center Diamond / Karma Bhava)
  // House 11 (Right Top Triangle)
  // House 12 (Top Right Triangle)

  const housePaths: { [key: number]: string } = {
    1: `M ${half} 0 L ${threeQtr} ${qtr} L ${half} ${half} L ${qtr} ${qtr} Z`,
    2: `M ${half} 0 L 0 0 L ${qtr} ${qtr} Z`,
    3: `M 0 0 L 0 ${half} L ${qtr} ${qtr} Z`,
    4: `M 0 ${half} L ${qtr} ${qtr} L ${half} ${half} L ${qtr} ${threeQtr} Z`,
    5: `M 0 ${half} L 0 ${size} L ${qtr} ${threeQtr} Z`,
    6: `M 0 ${size} L ${half} ${size} L ${qtr} ${threeQtr} Z`,
    7: `M ${half} ${half} L ${qtr} ${threeQtr} L ${half} ${size} L ${threeQtr} ${threeQtr} Z`,
    8: `M ${half} ${size} L ${size} ${size} L ${threeQtr} ${threeQtr} Z`,
    9: `M ${threeQtr} ${threeQtr} L ${size} ${size} L ${size} ${half} Z`,
    10: `M ${half} ${half} L ${threeQtr} ${qtr} L ${size} ${half} L ${threeQtr} ${threeQtr} Z`,
    11: `M ${threeQtr} ${qtr} L ${size} ${half} L ${size} 0 Z`,
    12: `M ${half} 0 L ${threeQtr} ${qtr} L ${size} 0 Z`,
  };

  const houseNames: { [key: number]: string } = {
    1: 'H1 · Tanu (Self)',
    2: 'H2 · Dhana',
    3: 'H3 · Sahaja',
    4: 'H4 · Sukha (Home)',
    5: 'H5 · Putra',
    6: 'H6 · Ari',
    7: 'H7 · Kalatra (Spouse)',
    8: 'H8 · Ayur',
    9: 'H9 · Bhagya',
    10: 'H10 · Karma (Career)',
    11: 'H11 · Labha',
    12: 'H12 · Vyaya',
  };

  // Geometrically verified centroids & Rasi badge positions inside each house polygon
  // Rasi badges sit cleanly near the inner corner vertices (zero overlap with edges or planets).
  type HouseShape = 'diamond' | 'tri-h' | 'tri-v';
  const houseLayout: {
    [key: number]: { x: number; y: number; rasiX: number; rasiY: number; shape: HouseShape; maxW: number };
  } = {
    // 4 Central Diamonds (Kendra Bhavas)
    1: { x: 250, y: 112, rasiX: 250, rasiY: 220, shape: 'diamond', maxW: 156 },
    4: { x: 112, y: 250, rasiX: 220, rasiY: 250, shape: 'diamond', maxW: 132 },
    7: { x: 250, y: 388, rasiX: 250, rasiY: 280, shape: 'diamond', maxW: 156 },
    10: { x: 388, y: 250, rasiX: 280, rasiY: 250, shape: 'diamond', maxW: 132 },
    // 4 Horizontal Triangles (Top & Bottom)
    2: { x: 125, y: 41, rasiX: 125, rasiY: 99, shape: 'tri-h', maxW: 146 },
    6: { x: 125, y: 459, rasiX: 125, rasiY: 401, shape: 'tri-h', maxW: 146 },
    8: { x: 375, y: 459, rasiX: 375, rasiY: 401, shape: 'tri-h', maxW: 146 },
    12: { x: 375, y: 41, rasiX: 375, rasiY: 99, shape: 'tri-h', maxW: 146 },
    // 4 Vertical Triangles (Left & Right)
    3: { x: 43, y: 125, rasiX: 99, rasiY: 125, shape: 'tri-v', maxW: 78 },
    5: { x: 43, y: 375, rasiX: 99, rasiY: 375, shape: 'tri-v', maxW: 78 },
    9: { x: 457, y: 375, rasiX: 401, rasiY: 375, shape: 'tri-v', maxW: 78 },
    11: { x: 457, y: 125, rasiX: 401, rasiY: 125, shape: 'tri-v', maxW: 78 },
  };

  return (
    <div className="w-full flex flex-col items-center bg-gradient-to-b from-[#FDFBF7] to-white rounded-lg border border-[#E8DEC8] p-2 shadow-2xs">
      {title && (
        <div className="text-center mb-1">
          <h3 className="text-[14px] font-vedic font-bold text-stone-950 tracking-tight leading-snug">{title}</h3>
          <p className="text-[12px] text-stone-600 leading-snug">{subtitle}</p>
        </div>
      )}

      {/* SVG Container: Perfectly centered and proportioned */}
      <div className="relative w-full max-w-[432px] aspect-square select-none mx-auto">
        <svg
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full drop-shadow-xs transition-all"
        >
          {/* Background Outer Box */}
          <rect
            x="0"
            y="0"
            width={size}
            height={size}
            fill="#FDFBF7"
            stroke="#9A3412"
            strokeWidth="2.5"
            rx="4"
          />

          {/* Interactive House Polygons */}
          {houses.map((h) => {
            const isSelected = selectedHouseNumber === h.houseNumber;
            const pathData = housePaths[h.houseNumber];
            const isKendra = [1, 4, 7, 10].includes(h.houseNumber);
            const isTrikona = [5, 9].includes(h.houseNumber);

            const fillColor = isSelected
              ? '#FFE6E0'
              : isKendra
              ? '#FFFDF9'
              : isTrikona
              ? '#FAF6F4'
              : '#FFFFFF';

            return (
              <path
                key={h.houseNumber}
                d={pathData}
                fill={fillColor}
                stroke={isSelected ? '#D46B62' : '#C88D84'}
                strokeWidth={isSelected ? '2.5' : '1.25'}
                className="cursor-pointer transition-colors duration-150 hover:fill-[#FFF1EE]"
                onClick={() => onSelectHouse?.(h)}
              />
            );
          })}

          {/* House Inner Dividing Lines */}
          <line x1="0" y1="0" x2={size} y2={size} stroke="#A14316" strokeWidth="1.5" />
          <line x1={size} y1="0" x2="0" y2={size} stroke="#A14316" strokeWidth="1.5" />
          <polygon
            points={`${half},0 ${size},${half} ${half},${size} 0,${half}`}
            fill="none"
            stroke="#9A3412"
            strokeWidth="1.75"
          />

          {/* House Labels, Rasi numbers, and non-overlapping centered planets */}
          {houses.map((h) => {
            const pos = houseLayout[h.houseNumber];
            const rasi = VEDIC_RASIS[h.rasiNumber - 1];

            // Build single unified list so natal & transit planets never overlap
            type DisplayItem = {
              key: string;
              planet: PlanetPosition;
              isTransitItem: boolean;
            };
            const items: DisplayItem[] = [
              ...h.planets.map((p) => ({
                key: `n-${p.name}`,
                planet: p,
                isTransitItem: false,
              })),
              ...(showTransitsTogether && h.transitPlanets
                ? h.transitPlanets.map((tp) => ({
                    key: `t-${tp.name}`,
                    planet: tp,
                    isTransitItem: true,
                  }))
                : []),
            ];

            const count = items.length;
            let cols = 1;
            let rowH = 15;
            let colGap = 48;
            let fontSize = 11.5;
            let showDegree = true;

            if (pos.shape === 'diamond') {
              if (count <= 3) {
                cols = 1;
                rowH = 16;
                fontSize = 12;
                colGap = 62;
              } else if (count <= 6) {
                cols = 2;
                rowH = 15.5;
                fontSize = 11;
                colGap = 54;
              } else {
                cols = 3;
                rowH = 14.5;
                fontSize = 10;
                colGap = 42;
                showDegree = false;
              }
            } else if (pos.shape === 'tri-h') {
              if (count <= 2) {
                cols = count || 1;
                rowH = 14;
                fontSize = 11;
                colGap = 56;
              } else if (count <= 4) {
                cols = 2;
                rowH = 13.5;
                fontSize = 10.2;
                colGap = 52;
              } else {
                cols = 3;
                rowH = 12.5;
                fontSize = 9.5;
                colGap = 38;
                showDegree = false;
              }
            } else {
              // tri-v (tall narrow side triangles)
              if (count <= 3) {
                cols = 1;
                rowH = 15;
                fontSize = 10.5;
                colGap = 42;
              } else if (count <= 5) {
                cols = 1;
                rowH = 13;
                fontSize = 9.8;
                colGap = 38;
              } else {
                cols = 2;
                rowH = 12.5;
                fontSize = 9.2;
                colGap = 31;
                showDegree = false;
              }
            }

            // Compute exact centered vertical coordinates for label + planet grid
            const rows = Math.ceil(count / cols);
            const labelFontSize = pos.shape === 'diamond' ? 9.5 : 8.5;
            const labelToGridGap = count > 0 ? (pos.shape === 'tri-h' ? 11.5 : 13) : 0;
            const planetsBlockH = rows > 0 ? (rows - 1) * rowH : 0;
            const totalContentH = labelToGridGap + planetsBlockH;

            const labelY = count === 0 ? pos.y : pos.y - totalContentH / 2;
            const gridStartY = labelY + labelToGridGap;

            // Nudge top/bottom triangles gently toward the wider base when many rows exist
            const yClampOffset =
              pos.shape === 'tri-h' && rows >= 3
                ? h.houseNumber === 2 || h.houseNumber === 12
                  ? -4
                  : 4
                : 0;

            return (
              <g key={`content-${h.houseNumber}`} className="pointer-events-none">
                {/* Rasi Number Badge cleanly tucked in inner vertex */}
                <circle
                  cx={pos.rasiX}
                  cy={pos.rasiY}
                  r="10.5"
                  fill="#F5EDE0"
                  stroke="#C27837"
                  strokeWidth="0.9"
                />
                <text
                  x={pos.rasiX}
                  y={pos.rasiY}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="11.5"
                  fontWeight="700"
                  fill="#9A3412"
                  fontFamily="'Cinzel', Georgia, serif"
                >
                  {h.rasiNumber}
                </text>

                {/* Centered House Name Label */}
                <text
                  x={pos.x}
                  y={labelY + yClampOffset}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={labelFontSize}
                  fontWeight="700"
                  fill="#92400E"
                  opacity="0.9"
                  fontFamily="'Cinzel', Georgia, serif"
                >
                  {houseNames[h.houseNumber]}
                </text>

                {/* Unified Non-Overlapping Centered Planets Grid */}
                <g>
                  {items.map((item, idx) => {
                    const row = Math.floor(idx / cols);
                    const col = idx % cols;
                    const itemsInThisRow = Math.min(cols, count - row * cols);
                    const effectiveColGap =
                      pos.shape === 'tri-h' && rows >= 2
                        ? (h.houseNumber === 2 || h.houseNumber === 12
                            ? row === 0
                              ? colGap
                              : Math.max(30, colGap - 6)
                            : row === rows - 1
                            ? colGap
                            : Math.max(30, colGap - 6))
                        : colGap;

                    const itemX =
                      pos.x + (col - (itemsInThisRow - 1) / 2) * effectiveColGap;
                    const itemY = gridStartY + row * rowH + yClampOffset;
                    const p = item.planet;
                    const useCompactDeg = !showDegree || (item.isTransitItem && cols >= 2);

                    return (
                      <text
                        key={item.key}
                        x={itemX}
                        y={itemY}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize={fontSize}
                        fontWeight="700"
                        fill={item.isTransitItem ? '#9E2A33' : '#1C1917'}
                        fontFamily="sans-serif"
                      >
                        <title>
                          {item.isTransitItem ? 'Gochar Transit: ' : 'Natal: '}
                          {p.name} in {rasi?.sanskritName || ''} ({p.degree}°{String(p.minute || 0).padStart(2, '0')}&#39;)
                        </title>
                        {item.isTransitItem ? (
                          <>
                            <tspan fontSize={Math.max(8, fontSize - 1.5)} fill="#C4554D">[G]</tspan>
                            {p.symbol}
                          </>
                        ) : (
                          <>
                            {p.symbol}
                            {p.isRetrograde ? (
                              <tspan fill="#DC2626" fontWeight="bold">®</tspan>
                            ) : ''}
                            {!useCompactDeg && (
                              <tspan fontSize={Math.max(8.5, fontSize - 1.5)} fontWeight="500" fill="#78716C">
                                {' '}{p.degree}°
                              </tspan>
                            )}
                          </>
                        )}
                      </text>
                    );
                  })}
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend & Instructions */}
      <div className="w-full mt-1.5 flex flex-wrap items-center justify-between text-[12px] text-stone-500 border-t border-stone-200/80 pt-1 gap-1.5">
        <div className="flex items-center space-x-2.5">
          <span className="flex items-center space-x-1">
            <span className="w-4 h-4 rounded-full bg-[#F5EDE0] border border-[#C27837] inline-flex items-center justify-center text-[12px] font-bold text-[#9A3412]">
              1
            </span>
            <span>= Rasi / Zodiac No.</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="text-stone-800 font-bold">Su, Mo, Ju</span>
            <span>= Grahas</span>
          </span>
          {showTransitsTogether && (
            <span className="flex items-center space-x-1 text-[#9E2A33] font-semibold">
              <span>[G] = Gochar (Transit)</span>
            </span>
          )}
        </div>
        <span className="italic text-stone-400">Click any house for details</span>
      </div>
    </div>
  );
}

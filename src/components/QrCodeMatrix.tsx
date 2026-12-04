import React from 'react';

interface QrCodeMatrixProps {
  payload: string;
  size?: number;
}

const GRID_SIZE = 25;

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isFinderModule(r: number, c: number): boolean {
  const inTopLeft = r < 7 && c < 7;
  const inTopRight = r < 7 && c >= GRID_SIZE - 7;
  const inBottomLeft = r >= GRID_SIZE - 7 && c < 7;
  return inTopLeft || inTopRight || inBottomLeft;
}

function isFinderSeparator(r: number, c: number): boolean {
  const topLeftSep = (r === 7 && c <= 7) || (c === 7 && r <= 7);
  const topRightSep = (r === 7 && c >= GRID_SIZE - 8) || (c === GRID_SIZE - 8 && r <= 7);
  const bottomLeftSep = (r === GRID_SIZE - 8 && c <= 7) || (c === 7 && r >= GRID_SIZE - 8);
  return topLeftSep || topRightSep || bottomLeftSep;
}

function isCenterLogoZone(r: number, c: number): boolean {
  return r >= 9 && r <= 15 && c >= 9 && c <= 15;
}

export const QrCodeMatrix: React.FC<QrCodeMatrixProps> = ({ payload, size = 216 }) => {
  const seed = hashString(payload);
  const cellSize = 4;
  const padding = 4;
  const viewBoxDim = GRID_SIZE * cellSize + padding * 2;

  const dataCells: Array<{ r: number; c: number; accent: boolean }> = [];

  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (isFinderModule(r, c) || isFinderSeparator(r, c) || isCenterLogoZone(r, c)) {
        continue;
      }
      // Timing pattern
      if (r === 6 || c === 6) {
        if ((r + c) % 2 === 0) {
          dataCells.push({ r, c, accent: false });
        }
        continue;
      }

      const cellSeed = hashString(`${seed}-${r}-${c}-${payload.length}`);
      if (cellSeed % 100 < 52) {
        dataCells.push({ r, c, accent: cellSeed % 9 === 0 });
      }
    }
  }

  const renderFinder = (originX: number, originY: number) => (
    <g transform={`translate(${padding + originX * cellSize}, ${padding + originY * cellSize})`}>
      <rect width={7 * cellSize} height={7 * cellSize} rx={2.5} fill="#131b2e" />
      <rect x={cellSize} y={cellSize} width={5 * cellSize} height={5 * cellSize} rx={1.5} fill="#ffffff" />
      <rect x={cellSize * 2} y={cellSize * 2} width={3 * cellSize} height={3 * cellSize} rx={1} fill="#006948" />
    </g>
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxDim} ${viewBoxDim}`}
      role="img"
      aria-label={`Código QR dinámico para ${payload}`}
      className="block"
    >
      <rect width={viewBoxDim} height={viewBoxDim} rx={4} fill="#ffffff" />

      {renderFinder(0, 0)}
      {renderFinder(GRID_SIZE - 7, 0)}
      {renderFinder(0, GRID_SIZE - 7)}

      {dataCells.map(({ r, c, accent }) => (
        <rect
          key={`${r}-${c}`}
          x={padding + c * cellSize + 0.2}
          y={padding + r * cellSize + 0.2}
          width={cellSize - 0.4}
          height={cellSize - 0.4}
          rx={0.6}
          fill={accent ? '#006948' : '#131b2e'}
        />
      ))}

      {/* Center PayFácil Crest */}
      <g transform={`translate(${padding + 9 * cellSize}, ${padding + 9 * cellSize})`}>
        <rect width={7 * cellSize} height={7 * cellSize} rx={3.5} fill="#006948" />
        <rect x={2} y={2} width={7 * cellSize - 4} height={7 * cellSize - 4} rx={2.5} fill="#ffffff" />
        <text
          x={(7 * cellSize) / 2}
          y={(7 * cellSize) / 2 + 3.5}
          textAnchor="middle"
          fill="#006948"
          fontSize="10"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          PF
        </text>
      </g>
    </svg>
  );
};

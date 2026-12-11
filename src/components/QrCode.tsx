import { useMemo } from 'react';

// Deterministic pseudo-random matrix so the QR visual is stable per URL.
function buildMatrix(input: string, size: number): boolean[][] {
  let seed = 0;
  for (let i = 0; i < input.length; i++) {
    seed = (seed * 31 + input.charCodeAt(i)) >>> 0;
  }
  const rand = () => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    return (seed >>> 16) / 65536;
  };
  const matrix: boolean[][] = [];
  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      const inFinder =
        (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);
      const inFinderCore =
        (r >= 2 && r <= 4 && c >= 2 && c <= 4) ||
        (r >= 2 && r <= 4 && c >= size - 5 && c <= size - 3) ||
        (r >= size - 5 && r <= size - 3 && c >= 2 && c <= 4);
      if (inFinder) row.push(inFinderCore || !(r === 0 || r === 6 || c === 0 || c === 6 || (r >= 5 && c >= 5 && r < 7 && c < 7)));
      else row.push(rand() > 0.52);
    }
    matrix.push(row);
  }
  return matrix;
}

export default function QrCode({ value, size = 132 }: { value: string; size?: number }) {
  const grid = 21;
  const matrix = useMemo(() => buildMatrix(value, grid), [value]);
  const cell = size / grid;

  return (
    <div
      className="rounded-lg bg-white p-2 shadow-inner"
      style={{ width: size + 16, height: size + 16 }}
      role="img"
      aria-label={`QR code for ${value}`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <rect width={size} height={size} fill="white" />
        {matrix.flatMap((row, r) =>
          row.map((on, c) =>
            on ? (
              <rect
                key={`${r}-${c}`}
                x={c * cell}
                y={r * cell}
                width={cell}
                height={cell}
                fill="#0f172a"
              />
            ) : null
          )
        )}
      </svg>
    </div>
  );
}

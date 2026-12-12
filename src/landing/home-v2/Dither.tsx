// Pixel dither edge: dense at one side, thinning out with a torn, uneven line.
// Deterministic (seeded), so server and client render the same markup.

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Props = {
  className?: string;
  /** Number of pixel rows in the fade. */
  rows?: number;
  /** Pixel size in viewBox units. */
  cell?: number;
  width?: number;
  seed?: number;
  /** Solid at the top and fading down ("down"), or the reverse ("up"). */
  direction?: 'down' | 'up';
};

export default function Dither({ className, rows = 14, cell = 6, width = 1680, seed = 7, direction = 'down' }: Props) {
  const rand = rng(seed);
  const cols = Math.ceil(width / cell);
  // uneven tear: each column starts fading at a slightly different depth
  const tear: number[] = [];
  let drift = 0;
  for (let c = 0; c < cols; c++) {
    drift += (rand() - 0.5) * 1.6;
    drift *= 0.92;
    tear.push(drift + (rand() - 0.5) * 2.4);
  }

  const rects: string[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const depth = (r - tear[c] - rows * 0.15) / (rows * 0.85);
      const p = Math.min(1, Math.max(0, 1 - depth));
      if (rand() < p * p) {
        const y = direction === 'down' ? r : rows - 1 - r;
        rects.push(`M${c * cell} ${y * cell}h${cell}v${cell}h-${cell}z`);
      }
    }
  }

  return (
    <svg
      className={className}
      viewBox={`0 0 ${cols * cell} ${rows * cell}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <path d={rects.join('')} fill="currentColor" shapeRendering="crispEdges" />
    </svg>
  );
}

// The GenZie family. Defined once as an SVG sprite and drawn anywhere with <Mascot name="gz" />.
// Pupils read --px / --py from the nearest svg, so useEyes() can make every mascot look at the cursor.

export type MascotName = 'gz' | 'topper' | 'doodle' | 'spark';

export function MascotSprite() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <g id="m3-eyes">
          <ellipse cx="48" cy="62" rx="10" ry="12" fill="#fff" />
          <ellipse cx="72" cy="62" rx="10" ry="12" fill="#fff" />
          <circle className="m3-pupil" cx="50" cy="63" r="5" fill="#141414" />
          <circle className="m3-pupil" cx="74" cy="63" r="5" fill="#141414" />
          <path d="M70 82 q5 5 10 0" stroke="#141414" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
        <g id="m3-gz">
          <g fill="#2546f5">
            <circle cx="40" cy="62" r="25" />
            <circle cx="62" cy="44" r="29" />
            <circle cx="84" cy="62" r="23" />
            <circle cx="60" cy="74" r="28" />
          </g>
          <use href="#m3-eyes" />
        </g>
        <g id="m3-topper">
          <circle cx="60" cy="68" r="40" fill="#141414" />
          <path d="M28 30 l32 -14 l32 14 l-32 14z" fill="#141414" />
          <path d="M92 30 v16" stroke="#141414" strokeWidth="4" />
          <circle cx="92" cy="49" r="4" fill="#c6f432" />
          <use href="#m3-eyes" />
        </g>
        <g id="m3-doodle">
          <path d="M60 22 c30 0 44 24 44 50 c0 22 -18 32 -44 32 s-44 -10 -44 -32 c0 -26 14 -50 44 -50z" fill="#ff6b4a" />
          <path d="M24 42 q36 -16 72 0" stroke="#141414" strokeWidth="6" fill="none" strokeLinecap="round" />
          <use href="#m3-eyes" />
        </g>
        <g id="m3-spark">
          <rect x="18" y="26" width="84" height="80" rx="34" fill="#c6f432" />
          <path d="M56 6 l-8 22 h12 l-6 16 l18 -24 h-12 l6 -14z" fill="#141414" />
          <use href="#m3-eyes" />
        </g>
      </defs>
    </svg>
  );
}

export function Mascot({ name, size, className }: { name: MascotName; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} className={className} data-eyes="" aria-hidden="true">
      <use href={`#m3-${name}`} />
    </svg>
  );
}

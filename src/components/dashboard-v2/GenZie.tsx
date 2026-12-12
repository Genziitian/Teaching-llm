import s from './dashboard-v2.module.css';

export type GenZieMood = 'idle' | 'happy' | 'sleepy' | 'alert';

/**
 * GenZie, the Gen-Z IITian mascot. Same drawing as on the home page: a flat cobalt cloud with
 * round white eyes. Moods only change the eyes, so the character stays the same everywhere.
 */
export default function GenZie({ size = 72, mood = 'idle' }: { size?: number; mood?: GenZieMood }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={s.genzie}
      data-mood={mood}
      role="img"
      aria-label="GenZie"
    >
      <g fill="#2546f5">
        <circle cx="40" cy="62" r="25" />
        <circle cx="62" cy="44" r="29" />
        <circle cx="84" cy="62" r="23" />
        <circle cx="60" cy="74" r="28" />
      </g>

      <g className={s.genzieEyes}>
        {mood === 'happy' && (
          <g fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round">
            <path d="M40 64 q8 -10 16 0" />
            <path d="M64 64 q8 -10 16 0" />
          </g>
        )}
        {mood === 'sleepy' && (
          <g fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round">
            <path d="M40 63 h15" />
            <path d="M65 63 h15" />
          </g>
        )}
        {(mood === 'idle' || mood === 'alert') && (
          <g>
            <ellipse cx="48" cy="62" rx="10" ry={mood === 'alert' ? 14 : 12} fill="#fff" />
            <ellipse cx="72" cy="62" rx="10" ry={mood === 'alert' ? 14 : 12} fill="#fff" />
            <circle cx="50" cy="63" r={mood === 'alert' ? 6 : 5} fill="#141414" />
            <circle cx="74" cy="63" r={mood === 'alert' ? 6 : 5} fill="#141414" />
          </g>
        )}
      </g>
      <path d="M70 82 q5 5 10 0" stroke="#141414" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
}

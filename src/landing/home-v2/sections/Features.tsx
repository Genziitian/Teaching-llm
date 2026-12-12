import s from '../home-v2.module.css';
import { FEATURES } from '../content';

// Filled 16px glyphs, one per feature.
const GLYPHS: Record<(typeof FEATURES)[number]['icon'], string> = {
  live: 'M8 5.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3.05 3.05a.75.75 0 0 1 1.06 0 .75.75 0 0 1 0 1.06 5.5 5.5 0 0 0 0 7.78.75.75 0 1 1-1.06 1.06 7 7 0 0 1 0-9.9Zm9.9 0a7 7 0 0 1 0 9.9.75.75 0 1 1-1.06-1.06 5.5 5.5 0 0 0 0-7.78.75.75 0 0 1 1.06-1.06Z',
  play: 'M4.5 2.9c0-.8.87-1.3 1.56-.88l7.2 4.6a1.03 1.03 0 0 1 0 1.76l-7.2 4.6c-.69.43-1.56-.07-1.56-.88V2.9Z',
  stack: 'M7.55 1.6a1 1 0 0 1 .9 0l5.8 2.9a.6.6 0 0 1 0 1.07l-5.8 2.9a1 1 0 0 1-.9 0l-5.8-2.9a.6.6 0 0 1 0-1.07l5.8-2.9ZM2.4 7.9l5.15 2.58a1 1 0 0 0 .9 0L13.6 7.9l.65.33a.6.6 0 0 1 0 1.07l-5.8 2.9a1 1 0 0 1-.9 0l-5.8-2.9a.6.6 0 0 1 0-1.07l.65-.33Z',
  note: 'M3 2.5A1.5 1.5 0 0 1 4.5 1h4.88a1.5 1.5 0 0 1 1.06.44l2.12 2.12A1.5 1.5 0 0 1 13 4.62v8.88a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 3 13.5v-11Zm2.75 5a.75.75 0 0 0 0 1.5h4.5a.75.75 0 0 0 0-1.5h-4.5Zm0 2.75a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 0-1.5h-3Z',
  chat: 'M1.5 4A2.5 2.5 0 0 1 4 1.5h8A2.5 2.5 0 0 1 14.5 4v5A2.5 2.5 0 0 1 12 11.5H7.6l-2.98 2.38A.75.75 0 0 1 3.4 13.3v-1.8A2.5 2.5 0 0 1 1.5 9V4Z',
  user: 'M8 1.5a3 3 0 1 1 0 6 3 3 0 0 1 0-6ZM2.5 13.2c0-2.3 2.46-4.2 5.5-4.2s5.5 1.9 5.5 4.2c0 .72-.58 1.3-1.3 1.3H3.8c-.72 0-1.3-.58-1.3-1.3Z',
};

export default function Features() {
  return (
    <section className={s.section} id="features">
      <div className={s.wrap}>
        <div className={s.head}>
          <span className={s.label}>What you get</span>
          <h2 className={s.h2}>Everything a term needs, in one place.</h2>
          <p className={s.lede}>
            Free videos cover the concepts. Coaching apps cover the structure. We built the one place that
            has both, and the people to ask when you are stuck.
          </p>
        </div>

        <ul className={s.features}>
          {FEATURES.map((f) => (
            <li key={f.title}>
              <span className={s.featureIcon}>
                <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                  <path d={GLYPHS[f.icon]} fill="currentColor" />
                </svg>
              </span>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

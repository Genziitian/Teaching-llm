import s from './home-v2.module.css';

// Brand mark from public/favicon.svg, drawn in currentColor so it works on blue, white and dark.
export default function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <a href="/" className={`${s.logo} ${inverse ? s.logoInverse : ''}`} aria-label="Gen-Z IITian home">
      <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
        <rect width="32" height="32" rx="8" className={s.logoTile} />
        <g fill="none" className={s.logoStroke} strokeWidth="2.35" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9.4 20.2a7.05 7.05 0 1 1 1.1-9.4" />
          <path d="M15.4 19.4h6.3" />
          <path d="M20.2 17.2 24.6 13.4" />
        </g>
        <path d="M8.8 9.4 16 6.4l7.2 3-7.2 2.8z" className={s.logoFill} />
      </svg>
      <span>Gen-Z IITian</span>
    </a>
  );
}

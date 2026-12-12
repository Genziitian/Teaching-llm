'use client';

import s from './home-v3.module.css';
import { MascotSprite } from './Mascots';
import { Nav, SiteFooter, useEyes } from './HomeV3';

/**
 * The home page's sticky pill navbar, for every other website page. The wrapper uses
 * `display: contents`, so the navbar sticks against the whole page rather than this wrapper.
 */
export function SiteHeader() {
  useEyes();
  return (
    <div className={`${s.page} ${s.chrome}`}>
      <MascotSprite />
      <Nav />
    </div>
  );
}

/** The home page's footer with the dot wordmark. */
export function SiteFooterBar() {
  return (
    <div className={`${s.page} ${s.chromeFoot}`}>
      <SiteFooter />
    </div>
  );
}

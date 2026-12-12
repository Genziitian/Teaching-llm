'use client';

import { useState } from 'react';
import { ChevronRight, Menu, X } from 'lucide-react';
import s from '../home-v2.module.css';
import Logo from '../Logo';
import { NAV_LINKS } from '../content';

const loginHref = process.env.NODE_ENV === 'development' ? '/login?next=%2Fv2' : '/login';

export default function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header className={s.nav}>
      <div className={`${s.wrap} ${s.navInner}`}>
        <Logo inverse />

        <nav className={s.navLinks} aria-label="Primary">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href}>{l.label}</a>
          ))}
        </nav>

        <div className={s.navActions}>
          <a href={loginHref} className={s.navLogin}>Log in</a>
          <a href="/explore/courses" className={`${s.btn} ${s.btnWhite} ${s.btnSm}`}>
            Enrol <ChevronRight size={14} strokeWidth={2.5} />
          </a>
          <button
            type="button"
            className={s.navToggle}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div className={`${s.wrap} ${s.navSheet}`}>
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</a>
          ))}
          <a href={loginHref}>Log in</a>
        </div>
      )}
    </header>
  );
}

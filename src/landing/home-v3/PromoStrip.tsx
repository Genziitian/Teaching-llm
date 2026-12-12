'use client';

import { useState } from 'react';
import s from './promo-strip.module.css';

const CODE = 'GENZ5';

const ITEMS: { text: string; href?: string }[] = [
  { text: 'Explore IIT Madras BS courses', href: '/explore/courses' },
  { text: 'Daily live classes from week 0' },
  { text: 'Topic-wise PYQs from the last 5+ years' },
  { text: '1:1 program: a teacher only for you', href: '/one-to-one' },
  { text: 'Live doubt sessions, every evening' },
];

/**
 * Top promo strip for the home page: a moving row of grid cells on a cobalt graph-paper
 * background. The code cell copies GENZ5. Pauses on hover and stays still for reduced motion.
 */
export default function PromoStrip() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CODE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  // One run of cells. It is rendered twice so the loop has no seam.
  const run = (hidden: boolean) => (
    <div className={s.run} aria-hidden={hidden || undefined}>
      <div className={`${s.cell} ${s.offer}`}>
        <span className={s.badge}>5% off</span>
        <span>on any course with code</span>
        <button type="button" className={s.code} onClick={copy} tabIndex={hidden ? -1 : 0} title="Copy code">
          {copied ? 'Copied!' : CODE}
        </button>
      </div>
      {ITEMS.map((item) =>
        item.href ? (
          <a key={item.text} href={item.href} className={s.cell} tabIndex={hidden ? -1 : 0}>
            <i className={s.dot} />
            {item.text}
            <span className={s.arrow}>→</span>
          </a>
        ) : (
          <div key={item.text} className={s.cell}>
            <i className={s.dot} />
            {item.text}
          </div>
        ),
      )}
    </div>
  );

  return (
    <div className={s.strip} role="region" aria-label={`Offers. Get 5 percent off any course with code ${CODE}.`}>
      <div className={s.track}>
        {run(false)}
        {run(true)}
      </div>
    </div>
  );
}
